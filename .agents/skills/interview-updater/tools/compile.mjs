import fs from 'node:fs';
import path from 'node:path';
import { canonicalSource, readBatch, readRawSources } from './batch-format.mjs';
import { loadFigures } from './figures.mjs';
import { proposalContent } from './proposal.mjs';
import { checkDraft, checkDraftIntro, csdnSectionBody, renderBody, validateHtml } from './render.mjs';
import {
  chapterFile, check, columnPath, coursePath, escapeHtml, json, readChapters, readJson, skillDir, slug, updatesPath,
} from './io.mjs';

const manifestName = 'publish-manifest.json';
const seenPath = `${updatesPath}/seen-sources.json`;
const poolPath = `${updatesPath}/pending-csdn-pool.json`;
const coveragePath = `${coursePath}/source-coverage.json`;

function optionalJson(file, fallback) {
  return fs.existsSync(file) ? readJson(file) : fallback;
}

function sitePatch(repo, items, sourceUrls) {
  const chapters = readChapters(repo);
  const existing = new Map();
  for (const [chapter, lessons] of chapters) {
    check(lessons.mindmap.length === lessons.sections.length, `章节 ${chapter} 的 sections/mindmap 长度不一致`);
    for (const [index, section] of lessons.sections.entries()) {
      check(slug.test(section.id) && !existing.has(section.id), `章节 ${chapter} 有重复或非法 sectionId：${section.id}`);
      check(lessons.mindmap[index].target === section.id, `章节 ${chapter} 的 mindmap 顺序与 sections 不一致`);
      existing.set(section.id, { chapter, section });
    }
  }

  const topics = new Map([...existing].map(([id, value]) => [id, value.chapter]));
  for (const item of items) {
    if (item.action === 'new') {
      check(!topics.has(item.sectionId), `重复 sectionId：${item.sectionId}`);
      topics.set(item.sectionId, item.chapter);
    } else {
      check(existing.get(item.sectionId)?.chapter === item.chapter,
        `enrich 目标不存在：${item.chapter}/${item.sectionId}`);
    }
  }

  const patch = new Map();
  const compiled = items.map(item => {
    const { chapter, sectionId, action, title, summary } = item;
    try {
      const result = renderBody(item, topics);
      const lessons = chapters.get(chapter);
      let originalTitle = title;
      if (action === 'new') {
        lessons.sections.push({ id: sectionId, title, summary, bodyHtml: result.html });
        lessons.mindmap.push({ label: item.mindmapLabel, target: sectionId });
      } else {
        const section = existing.get(sectionId).section;
        originalTitle = section.title;
        const pattern = new RegExp(`\\sid="${sectionId}-supplement-(\\d+)"`, 'g');
        const highest = Math.max(0, ...Array.from(section.bodyHtml.matchAll(pattern), match => Number(match[1])));
        const heading = `<h5 id="${sectionId}-supplement-${highest + 1}" class="lesson-detail">${escapeHtml(item.supplementHeading)}</h5>`;
        section.bodyHtml += `\n${heading}\n${result.html}`;
      }
      const html = lessons.sections.find(section => section.id === sectionId).bodyHtml;
      // Extend existing topics without imposing the new figure template on historical markup.
      validateHtml(html, topics, sourceUrls, result.html);
      for (const url of sourceUrls) check(![title, summary, item.mindmapLabel].some(value => value.includes(url)), '标题或摘要泄漏原帖 URL');
      patch.set(chapterFile(chapter), lessons);
      return { ...item, originalTitle, markdown: result.markdown, chars: result.chars };
    } catch (error) {
      throw new Error(`${chapter}/${sectionId}：${error.message}`, { cause: error });
    }
  });
  return { patch, compiled };
}

function nextSeen(repo, sources, batchId, timestamp) {
  const seen = optionalJson(path.join(repo, seenPath), { updatedAt: null, sources: {} });
  const byCanonicalUrl = new Set(Object.keys(seen.sources).map(canonicalSource));
  for (const { url, platform, title, publishedAt, audience } of sources) {
    const key = canonicalSource(url);
    if (byCanonicalUrl.has(key)) continue;
    seen.sources[key] = { platform, title, publishedAt, audience, firstSeenBatch: batchId, status: 'processed' };
    byCanonicalUrl.add(key);
  }
  return { ...seen, updatedAt: timestamp };
}

function draftFilename(title) {
  // The language/framework track contains slashes in its display title.
  return title.replaceAll('/', '／') + '.md';
}

function articleTitle(config, track) {
  const numeral = config.naming.cnNumbers[track.nextSerial];
  check(numeral && /^[一二三四五六七八九十百]+$/.test(numeral),
    `${track.id} 缺少序号 ${track.nextSerial} 的中文标题配置`);
  const title = config.naming.prefix + track.topicName + config.naming.serialFormat.replace('{cnNum}', numeral);
  check(/^算法面试——[^\\\r\n]+（[一二三四五六七八九十百]+）$/.test(title), `CSDN 文章标题不合规范：${title}`);
  return title;
}

function draftMetadata(title, config, track, entries) {
  const tags = track.defaultTags ?? ['算法面试'];
  check(Array.isArray(tags) && tags.length <= 7 &&
    tags.every(tag => typeof tag === 'string' && tag.trim() && !/[\r\n]/.test(tag)),
    `CSDN 专题 ${track.id} 的 defaultTags 须为至多 7 个非空标签`);
  const chars = Array.from(entries.map(entry => entry.summary).join('；'));
  let summary = chars.join('');
  if (chars.length > 256) {
    const limit = chars.slice(0, 255).join('');
    const punctuation = Array.from(limit.matchAll(/[。；！？;!?]|\.(?=\s|$)/g)).at(-1);
    summary = (punctuation ? limit.slice(0, punctuation.index + punctuation[0].length) : limit).trimEnd() + '…';
  }
  return { title, column: config.column.name, tags, summary };
}

function draftMarkdown(entries, intro) {
  const sections = entries.map(entry => {
    const title = entry.action === 'new' ? entry.title : `${entry.title}（补充：${entry.question}）`;
    return `## ${title}\n\n${csdnSectionBody(entry.markdown)}`;
  });
  if (intro) sections.unshift(intro);
  return sections.join('\n\n') + '\n';
}

function pendingEntry(item, context, index) {
  return {
    batchId: context.batchId, dateRange: context.dateRange, index,
    topic: item.sectionId, action: item.action, chapter: item.chapter,
    title: item.originalTitle, summary: item.summary, question: item.question,
    markdown: item.markdown, chars: item.chars, figures: item.figures.map(figure => figure.asset),
  };
}

function unsavedTracks(repo, config) {
  const batches = path.join(repo, updatesPath, 'batches');
  const reserved = new Set();
  if (!fs.existsSync(batches)) return reserved;
  const tracks = new Map(config.tracks.map(track => [track.id, track]));
  for (const dir of fs.readdirSync(batches, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const manifest = optionalJson(path.join(batches, dir.name, manifestName), null);
    for (const draft of manifest?.csdnDrafts ?? []) {
      const track = tracks.get(draft.track);
      if (draft.status === 'pending' && track && draft.serial >= track.nextSerial) reserved.add(track.id);
    }
  }
  return reserved;
}

function compileDrafts(repo, context, config, compiled, sourceUrls, timestamp, forceArg) {
  const pool = optionalJson(path.join(repo, poolPath), { updatedAt: null, tracks: {} });
  const forced = new Set(forceArg?.split(',').map(id => id.trim()) ?? []);
  for (const id of forced) check(config.thresholds.allowForceCreate && config.tracks.some(track => track.id === id),
    `无效的 --force-csdn 专题：${id}`);
  const reserved = unsavedTracks(repo, config);
  checkDraftIntro(context.csdnIntro);
  const drafts = [];
  const articleByTrack = new Map();
  for (const track of config.tracks) {
    const current = compiled.flatMap((item, index) => item.csdnTrack === track.id ? [pendingEntry(item, context, index)] : []);
    if (!current.length && !forced.has(track.id)) continue;
    const entries = [...(pool.tracks[track.id] ?? []), ...current];
    check(entries.length, `CSDN 专题 ${track.id} 无可成篇考点`);
    const chars = entries.reduce((sum, entry) => sum + entry.chars, 0);
    const reached = entries.length >= config.thresholds.minTopicsPerArticle || chars >= config.thresholds.minCharsPerArticle;
    if (!forced.has(track.id) && (!reached || reserved.has(track.id))) {
      pool.tracks[track.id] = entries;
      continue;
    }
    check(!reserved.has(track.id), `专题 ${track.id} 有待保存的 CSDN 草稿。请先继续该批次的阶段 5B。`);
    const title = articleTitle(config, track);
    const file = draftFilename(title);
    check(!drafts.some(draft => draft.file === file), `CSDN 草稿标题重复：${title}`);
    const metadata = draftMetadata(title, config, track, entries);
    const markdown = draftMarkdown(entries, context.csdnIntro);
    checkDraft(markdown, sourceUrls);
    checkDraft(JSON.stringify(metadata), sourceUrls);
    drafts.push({
      track: track.id, serial: track.nextSerial, ...metadata, file, markdown, chars,
      topics: entries.map(entry => entry.topic),
      images: [...new Set(entries.flatMap(entry => entry.figures))].map(asset => ({
        asset, markdownPath: `./figures/${asset}`, sitePath: `${coursePath}/figures/${asset}`,
      })),
    });
    articleByTrack.set(track.id, title);
    delete pool.tracks[track.id];
  }
  return { drafts, articleByTrack, pool: { ...pool, updatedAt: timestamp } };
}

export function compilePlan(repo, batch, { forceCsdn, apply = false } = {}) {
  const localMap = path.join(repo, columnPath);
  const config = optionalJson(localMap, null) ?? readJson(path.join(skillDir, 'references/csdn-column-map.json'));
  const tracks = new Map(config.tracks.map(track => [track.id, track]));
  const context = readBatch(batch, tracks);
  const timestamp = apply ? new Date().toISOString() : context.createdAt;
  const coverage = readJson(path.join(repo, coveragePath));
  const previous = coverage.communityBatches ?? [];
  check(!previous.some(entry => entry.batchId === context.batchId), `批次已入库：${context.batchId}`);
  const raw = readRawSources(batch, context);
  const sources = new Map(raw.map(entry => [canonicalSource(entry.url), entry]));
  const sourceUrls = new Set(raw.flatMap(entry => [entry.url, canonicalSource(entry.url)]));
  for (const batch of previous) {
    for (const record of batch.entries) {
      for (const { url } of record.sources) sourceUrls.add(url);
    }
  }
  for (const item of context.items) {
    for (const entry of item.sources) {
      const canonical = canonicalSource(entry.url);
      sourceUrls.add(entry.url);
      sourceUrls.add(canonical);
      if (!sources.has(canonical)) sources.set(canonical, { ...entry, title: item.title });
    }
  }

  const figures = loadFigures(batch, context.items);
  const { patch, compiled } = sitePatch(repo, context.items, sourceUrls);
  const { drafts, articleByTrack, pool } = compileDrafts(repo, context, config, compiled, sourceUrls, timestamp, forceCsdn);
  const communityBatch = {
    batchId: context.batchId, dateRange: context.dateRange, appliedAt: timestamp, sourcesScanned: sources.size,
    entries: compiled.map(item => ({
      action: item.action, chapter: item.chapter, topic: item.sectionId, csdnTrack: item.csdnTrack,
      csdnArticleTitle: articleByTrack.get(item.csdnTrack) ?? null, frequency: item.frequency,
      audiences: item.audiences, sources: item.sources.map(({ platform, url, publishedAt }) => ({ platform, url, publishedAt })),
    })),
    figures: compiled.flatMap(item => item.figures.map(({ asset, originType, originUrl, width, height }) => ({
      topic: item.sectionId, asset, originType, originUrl, width, height,
    }))),
  };
  const files = new Map([...patch].map(([relative, lessons]) => [path.join(repo, relative), json(lessons)]));
  const checkedPaths = [...patch.keys()];
  for (const [asset, bytes] of figures) {
    const relative = `${coursePath}/figures/${asset}`;
    const target = path.join(repo, relative);
    const status = fs.lstatSync(target, { throwIfNoEntry: false });
    if (status) check(status.isFile() && bytes.equals(fs.readFileSync(target)), `本站存在同名但内容不同的配图：${asset}`);
    else files.set(target, bytes);
    checkedPaths.push(relative);
  }
  files.set(path.join(repo, coveragePath), json({ ...coverage, communityBatches: [...previous, communityBatch] }));
  files.set(path.join(repo, seenPath), json(nextSeen(repo, sources.values(), context.batchId, timestamp)));
  files.set(path.join(repo, poolPath), json(pool));
  checkedPaths.push(coveragePath, seenPath, poolPath);

  const counts = { new: compiled.filter(item => item.action === 'new').length };
  counts.enrich = compiled.length - counts.new;
  const csdnDrafts = drafts.map(({ track, serial, title, file, topics, images, chars }) => ({
    track, serial, title, draftPath: `csdn-drafts/${file}`, chars, topics, images: images.length, status: 'pending',
  }));
  const draftDir = path.join(batch, 'csdn-drafts');
  const imageMap = { drafts: drafts.map(({ title, file, column, tags, summary, images }) => ({
    title, file, column, tags, summary, images,
  })) };
  const imageMapPath = path.join(draftDir, 'image-upload-map.json');
  const draftFiles = new Map(drafts.map(draft => [path.join(draftDir, draft.file), draft.markdown]));
  // Remove only drafts previously generated by this batch, leaving other notes untouched.
  const oldDrafts = optionalJson(imageMapPath, { drafts: [] }).drafts;
  for (const { file } of oldDrafts) {
    check(path.basename(file) === file && file.startsWith('算法面试——') && file.endsWith('.md'),
      `无效的旧草稿文件名：${file}`);
    const target = path.join(draftDir, file);
    if (!draftFiles.has(target)) draftFiles.set(target, null);
  }
  draftFiles.set(imageMapPath, json(imageMap));

  return {
    context, counts, communityBatch, pool, patch, checkedPaths, files, draftFiles,
    manifest: { batchId: context.batchId, dateRange: context.dateRange, appliedAt: apply ? timestamp : null, counts, csdnDrafts },
  };
}

export function previewFiles(plan, repo, batch) {
  const compiled = path.join(batch, '.compiled');
  const files = new Map(plan.draftFiles);
  const current = new Set();
  for (const [relative, lessons] of plan.patch) {
    const basename = path.basename(relative);
    current.add(basename);
    files.set(path.join(compiled, basename), json(lessons));
  }
  if (fs.existsSync(compiled)) {
    for (const file of fs.readdirSync(compiled)) {
      if (/^\d{2}-lessons\.json$/.test(file) && !current.has(file)) files.set(path.join(compiled, file), null);
    }
  }
  const created = [...plan.files.keys(), ...plan.draftFiles.keys()].map(file => path.relative(repo, file));
  files.set(path.join(compiled, 'community-batch.json'), json(plan.communityBatch));
  files.set(path.join(compiled, 'pending-csdn-pool.json'), json(plan.pool));
  files.set(path.join(compiled, manifestName), json({ ...plan.manifest, files: created }));
  return files;
}

export function approvedBatch(batch, { rawRequired = false } = {}) {
  const proposal = path.join(batch, 'proposal.md');
  check(fs.lstatSync(proposal, { throwIfNoEntry: false })?.isFile() && proposalContent(fs.readFileSync(proposal, 'utf8')),
    '落盘需要已审阅的 proposal.md');
  if (rawRequired) check(fs.lstatSync(path.join(batch, 'raw-sources.json'), { throwIfNoEntry: false })?.isFile(),
    '发布批次缺少 raw-sources.json');
  check(!fs.existsSync(path.join(batch, manifestName)), '该批次已有正式发布清单，请按清单继续处理');
}

export function applicationFiles(plan, repo, batch, extra = new Map(), commitInputs = []) {
  const files = new Map([...plan.files, ...extra, ...plan.draftFiles]);
  const manifest = path.join(batch, manifestName);
  const paths = [...files.keys(), manifest, ...commitInputs].map(file => path.relative(repo, file));
  files.set(manifest, json({ ...plan.manifest, files: [...new Set(paths)].sort() }));
  return files;
}
