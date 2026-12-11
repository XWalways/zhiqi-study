import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { assertUnstaged, commitPaths, git } from '../tools/git.mjs';
import {
  assetName, batchRoot, check, cli, columnPath, json, options, readJson, repoRoot, updatesPath,
  withLock, writeTransaction,
} from '../tools/io.mjs';

function httpsUrl(value, domain, label) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${label} 必须是有效的 HTTPS URL`);
  }
  check(url.protocol === 'https:' && !url.username && !url.password && !url.port &&
    (url.hostname === domain || url.hostname.endsWith('.' + domain)), `${label} 必须使用 ${domain} 的 HTTPS URL`);
  return url.href;
}

function findDraft(manifest, trackId) {
  const drafts = manifest.csdnDrafts.filter(draft => draft.track === trackId);
  check(drafts.length === 1, `发布清单未唯一匹配 CSDN 专题：${trackId}`);
  const draft = drafts[0];
  check(['pending', 'draft'].includes(draft.status) &&
    Number.isSafeInteger(draft.serial) && draft.serial > 0, `草稿状态或序号无效：${trackId}`);
  check(/^csdn-drafts\/算法面试——[^/\\\r\n]+\.md$/.test(draft.draftPath), '草稿文件路径无效');
  return draft;
}

function imageUploads(batch, draft, requested, destination) {
  const mapPath = path.join(batch, 'csdn-drafts', 'image-upload-map.json');
  const entry = readJson(mapPath).drafts.find(entry => entry.file === path.basename(draft.draftPath));
  check(entry && Array.isArray(entry.images) && entry.images.length === draft.images, '草稿配图清单与发布清单不一致');
  const assets = entry.images.map(({ asset }) => asset).sort();
  check(new Set(assets).size === assets.length &&
    assets.every(asset => typeof asset === 'string' && assetName.test(asset)), '草稿配图清单包含重复或无效文件名');

  const source = requested ?? (fs.existsSync(destination) ? destination : undefined);
  check(!assets.length || source, '请用 --image-map 提供全部已上传图片的地址');
  const mapping = source ? readJson(source) : {};
  check(mapping && typeof mapping === 'object' && !Array.isArray(mapping) &&
    isDeepStrictEqual(Object.keys(mapping).sort(), assets), '上传记录必须为 {图片文件名: URL}，且覆盖草稿的全部图片');
  return Object.fromEntries(assets.map(asset => [asset, httpsUrl(mapping[asset], 'csdnimg.cn', asset)]));
}

function recordDraft(config, manifest, receipt) {
  const { trackId, batchPath, url, evidence, savedAt, images, imagePath } = receipt;
  const draft = findDraft(manifest, trackId);
  const track = config.tracks.find(track => track.id === trackId);
  check(track && Number.isSafeInteger(track.nextSerial) && track.nextSerial > 0, `CSDN 专题不存在或序号无效：${trackId}`);

  const matching = track.articles.filter(article => article.serial === draft.serial);
  const existing = matching[0];
  const draftPath = path.posix.join(batchPath, draft.draftPath);
  check(matching.length <= 1, `CSDN 专题含重复序号：${trackId}/${draft.serial}`);
  if (existing) {
    check(existing.status === 'draft' && existing.title === draft.title &&
      [draftPath, draft.draftPath].includes(existing.draftPath),
      `CSDN 专题序号已被其他文章占用：${trackId}/${draft.serial}`);
  } else {
    check(track.nextSerial === draft.serial, `CSDN 草稿序号与台账不一致：${trackId}/${draft.serial}`);
  }
  for (const knownUrl of [draft.draftUrl, existing?.draftUrl]) {
    check(!knownUrl || !url || knownUrl === url, `CSDN 草稿已有不同的登记地址：${trackId}/${draft.serial}`);
  }

  const date = draft.savedAt ?? existing?.createdAt ?? savedAt;
  const article = { ...existing, serial: draft.serial, title: draft.title, draftPath, status: 'draft', createdAt: date };
  const updated = { ...draft, status: 'draft', savedAt: date, column: config.column.name, columnChecked: true, imagesUploaded: images };
  if (url) {
    article.draftUrl = url;
    updated.draftUrl = url;
  }
  if (evidence) updated.evidence ??= evidence;
  if (imagePath) updated.imageMapPath = imagePath;

  const articles = existing ? track.articles.map(entry => entry === existing ? article : entry) : [...track.articles, article];
  const tracks = config.tracks.map(entry => entry === track
    ? { ...entry, nextSerial: Math.max(entry.nextSerial, draft.serial + 1), articles }
    : entry);
  const csdnDrafts = manifest.csdnDrafts.map(entry => entry === draft ? updated : entry);
  const recorded = [columnPath, path.posix.join(batchPath, 'publish-manifest.json')];
  if (imagePath) recorded.push(path.posix.join(batchPath, imagePath));
  const files = [...new Set([...(manifest.files ?? []), ...recorded])].sort();
  return { config: { ...config, tracks }, manifest: { ...manifest, csdnDrafts, files } };
}

cli(() => {
  const args = options({
    batch: { type: 'string' },
    track: { type: 'string' },
    url: { type: 'string' },
    evidence: { type: 'string' },
    'image-map': { type: 'string' },
    commit: { type: 'boolean' },
  });
  check(args.track, '缺少 --track <trackId>');
  const repo = repoRoot(args.repo);
  const batch = batchRoot(args.batch);
  withLock(repo, () => {
    const manifestPath = path.join(batch, 'publish-manifest.json');
    const manifest = readJson(manifestPath);
    check(manifest.appliedAt && path.dirname(batch) === path.join(repo, updatesPath, 'batches') &&
      manifest.batchId === path.basename(batch), '需要仓库内已入库的正式批次');
    const draft = findDraft(manifest, args.track);
    check(fs.lstatSync(path.join(batch, draft.draftPath), { throwIfNoEntry: false })?.isFile(), 'CSDN 草稿 Markdown 不存在');
    const configPath = path.join(repo, columnPath);
    const config = readJson(configPath);
    const batchPath = path.relative(repo, batch);
    const relativeImagePath = draft.draftPath.replace(/\.md$/, '.image-map.json');
    const imagePath = path.join(batch, relativeImagePath);
    const uploads = imageUploads(batch, draft, args['image-map'], imagePath);
    const imageCount = Object.keys(uploads).length;
    if (draft.status === 'draft' && draft.imageMapPath && fs.existsSync(imagePath)) {
      check(isDeepStrictEqual(readJson(imagePath), uploads), '该草稿已有不同的图片上传记录');
    }
    const urlInput = args.url ?? draft.draftUrl;
    const url = urlInput && httpsUrl(urlInput, 'csdn.net', '草稿地址');
    const evidence = args.evidence?.trim() || draft.evidence;
    check(url || evidence || draft.status === 'draft', '请提供 --url 或 --evidence 作为已保存草稿的凭据');
    const receipt = {
      trackId: args.track, batchPath, url, evidence, savedAt: draft.savedAt ?? new Date().toISOString(),
      images: imageCount, imagePath: imageCount ? relativeImagePath : undefined,
    };
    const updated = recordDraft(config, manifest, receipt);
    const files = new Map([[configPath, json(updated.config)], [manifestPath, json(updated.manifest)]]);
    if (imageCount) files.set(imagePath, json(uploads));
    const paths = [...files.keys()].map(file => path.relative(repo, file));

    let head;
    if (args.commit) {
      check(fs.realpathSync(git(repo, 'rev-parse', '--show-toplevel')) === repo, '请从目标 Git 仓库根目录登记');
      assertUnstaged(repo, paths);
      head = git(repo, 'rev-parse', 'HEAD');
      const committed = relative => JSON.parse(git(repo, 'show', `${head}:${relative}`));
      const expected = recordDraft(committed(columnPath), committed(path.relative(repo, manifestPath)), receipt);
      check(isDeepStrictEqual(expected, updated), '草稿台账或发布清单含其他未提交改动，请先处理这些改动');
    }
    let committed = false;
    writeTransaction(files, () => {
      if (!head) return;
      check(git(repo, 'rev-parse', 'HEAD') === head, '登记期间 HEAD 发生变化，暂停提交');
      committed = commitPaths(repo, paths,
        `content(interview): record CSDN draft ${args.track} #${draft.serial}`, { allowEmpty: true });
    });
    if (committed) console.log(`已本地提交 ${git(repo, 'rev-parse', 'HEAD')}`);
    console.log(`已登记 CSDN 草稿：${draft.title}（${imageCount} 张图片）`);
  });
});
