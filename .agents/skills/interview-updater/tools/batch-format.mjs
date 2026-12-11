import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { assetName, chapterIds, check, readJson, slug } from './io.mjs';

const groups = ['campus', 'experienced'];
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const figureOrigins = ['paper', 'github', 'community', 'generated'];

function object(value, label) {
  check(value && typeof value === 'object' && !Array.isArray(value), `${label} 必须是对象`);
  return value;
}

function list(value, label) {
  check(Array.isArray(value), `${label} 必须是数组`);
  return value;
}

function text(value, label) {
  check(typeof value === 'string' && value.trim() && !/[\r\n]/.test(value), `${label} 必须是非空单行文本`);
  return value.trim();
}

function strings(value, label) {
  const values = list(value, label).map(entry => text(entry, label));
  check(values.length && new Set(values).size === values.length, `${label} 必须非空且没有重复值`);
  return values;
}

function date(value, label) {
  const valid = typeof value === 'string' && datePattern.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value;
  check(valid, `${label} 必须是有效的 YYYY-MM-DD 日期`);
  return value;
}

function audiences(value, label) {
  const values = strings(value, label);
  check(values.every(entry => groups.includes(entry)), `${label} 仅支持 campus 或 experienced`);
  return values;
}

function integer(value, min, label) {
  check(Number.isSafeInteger(value) && value >= min, `${label} 必须是 ≥ ${min} 的整数`);
  return value;
}

function webUrl(value, label) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`${label} 必须是真实的 HTTP(S) URL`);
  }
  check(typeof value === 'string' && /^https?:\/\//i.test(value) && !/\s/.test(value) &&
    !parsed.username && !parsed.password && /https?:/.test(parsed.protocol), `${label} 必须是无凭据的 HTTP(S) URL`);
  return parsed;
}

export function canonicalSource(url) {
  const parsed = webUrl(url, '来源 URL');
  parsed.hash = '';
  for (const key of [...parsed.searchParams.keys()]) {
    if (/^(?:utm_.*|spm|fbclid|gclid)$/i.test(key)) parsed.searchParams.delete(key);
  }
  parsed.searchParams.sort();
  return parsed.href;
}

function source(value, context, label) {
  const entry = object(value, label);
  const publishedAt = date(entry.publishedAt, `${label}.publishedAt`);
  check(publishedAt >= context.dateRange.start && publishedAt <= context.dateRange.end,
    `${label}.publishedAt ${publishedAt} 不在批次时间窗内`);
  check(context.audiences.includes(entry.audience), `${label}.audience 超出批次人群范围`);
  webUrl(entry.url, `${label}.url`);
  return {
    platform: text(entry.platform, `${label}.platform`),
    url: entry.url,
    publishedAt,
    audience: entry.audience,
  };
}

function figure(value, sectionId) {
  const entry = object(value, `${sectionId}.figures`);
  const { asset, originType, originUrl } = entry;
  check(typeof asset === 'string' && assetName.test(asset), `非法图片文件名：${asset}`);
  check(figureOrigins.includes(originType), `${asset}.originType 无效`);
  if (originType !== 'generated' || originUrl) webUrl(originUrl, `${asset}.originUrl`);
  return {
    asset, caption: text(entry.caption, `${asset}.caption`), originType, originUrl: originUrl || '',
    licenseNote: text(entry.licenseNote, `${asset}.licenseNote`),
    width: integer(entry.width, 1, `${asset}.width`), height: integer(entry.height, 1, `${asset}.height`),
  };
}

function related(value, sectionId) {
  const entry = object(value, `${sectionId}.related`);
  check(chapterIds.includes(entry.chapter) && typeof entry.topic === 'string' && slug.test(entry.topic),
    `${sectionId} 的相关知识点链接无效：./${entry.chapter}.html#${entry.topic}`);
  return { chapter: entry.chapter, topic: entry.topic, label: text(entry.label, `${sectionId}.related.label`) };
}

function parseYaml(content, label) {
  return object(yaml.load(content, { schema: yaml.JSON_SCHEMA, filename: label }), label);
}

function parseMetadata(frontmatter) {
  const batch = parseYaml(frontmatter, 'batch.md frontmatter');
  const range = object(batch.dateRange, 'dateRange');
  const start = date(range.start, 'dateRange.start');
  const end = date(range.end, 'dateRange.end');
  check(start <= end, 'dateRange.start 必须早于或等于 dateRange.end');
  const batchId = text(batch.batchId, 'batchId');
  const baseId = `${date(batchId.slice(0, 10), 'batchId 日期')}_${start}_to_${end}`;
  const suffix = batchId.slice(baseId.length);
  check(batchId.startsWith(baseId) && (!suffix || /^-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(suffix)),
    'batchId 必须为 YYYY-MM-DD_<start>_to_<end>，可附加 -2 或 -llm 等小写后缀，且须与 dateRange 一致');
  const createdAt = text(batch.createdAt, 'createdAt');
  check(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(createdAt) &&
    Number.isFinite(Date.parse(createdAt)), 'createdAt 必须是含时区的 ISO 8601 时间');
  date(createdAt.slice(0, 10), 'createdAt 日期');
  const csdnIntro = batch.csdnIntro ?? '';
  check(typeof csdnIntro === 'string', 'csdnIntro 必须是 Markdown 文本');
  return {
    batchId, dateRange: { start, end }, createdAt, csdnIntro: csdnIntro.trim(),
    directions: strings(batch.directions, 'directions'), audiences: audiences(batch.audiences, 'audiences'),
  };
}

function parseItem(yamlText, body, context, tracks, index) {
  const entry = parseYaml(yamlText, `条目 ${index}`);
  const { action, chapter, sectionId, csdnTrack } = entry;
  check(['new', 'enrich'].includes(action), `条目 ${index}.action 必须为 new 或 enrich`);
  check(chapterIds.includes(chapter), `条目 ${index}.chapter 必须为带引号的 01–12`);
  check(typeof sectionId === 'string' && slug.test(sectionId), `非法 sectionId：${sectionId}`);
  const track = tracks.get(csdnTrack);
  check(track, `${sectionId}.csdnTrack 不存在：${csdnTrack}`);
  check(track.chapters.includes(chapter) || track.secondaryChapters?.includes(chapter),
    `${csdnTrack} 未配置章节 ${chapter}`);
  const itemAudiences = audiences(entry.audiences, `${sectionId}.audiences`);
  check(itemAudiences.every(audience => context.audiences.includes(audience)), `${sectionId}.audiences 超出批次范围`);

  const sources = list(entry.sources ?? [], `${sectionId}.sources`)
    .map(value => source(value, context, `${sectionId}.sources`));
  check(new Set(sources.map(({ url }) => canonicalSource(url))).size === sources.length,
    `${sectionId}.sources 包含重复来源`);
  check(sources.every(value => itemAudiences.includes(value.audience)), `${sectionId}.sources 人群超出条目范围`);
  const figures = list(entry.figures ?? [], `${sectionId}.figures`).map(value => figure(value, sectionId));
  check(new Set(figures.map(({ asset }) => asset)).size === figures.length, `${sectionId} 重复声明配图`);

  const supplement = action === 'enrich' ? text(entry.supplementHeading, `${sectionId}.supplementHeading`) : '';
  const question = supplement.replace(/^(?:面试)?追问\s*[·:：]\s*/, '').trim();
  if (action === 'enrich') check(question, `${sectionId}.supplementHeading 缺少追问主题`);

  return {
    action, chapter, sectionId, csdnTrack, body,
    title: text(entry.title, `${sectionId}.title`),
    summary: text(entry.summary, `${sectionId}.summary`),
    mindmapLabel: action === 'new' ? text(entry.mindmapLabel, `${sectionId}.mindmapLabel`) : '',
    supplementHeading: action === 'enrich' ? `面试追问 · ${question}` : '',
    question, frequency: integer(entry.frequency, sources.length, `${sectionId}.frequency`),
    audiences: itemAudiences, sources, figures,
    related: list(entry.related ?? [], `${sectionId}.related`).map(value => related(value, sectionId)),
  };
}

export function readBatch(batchDir, tracks) {
  const markdown = fs.readFileSync(path.join(batchDir, 'batch.md'), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const header = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(markdown);
  check(header, 'batch.md 缺少全局 YAML Frontmatter');
  const context = parseMetadata(header[1]);
  const items = [];
  const itemPattern = /^=== ITEM ===[ \t]*\n\s*```yaml[ \t]*\n([\s\S]+?)\n```[ \t]*\n\s*<!-- BODY_START -->[ \t]*\n([\s\S]*?)^<!-- BODY_END -->[ \t]*(?=\n\s*=== ITEM ===[ \t]*(?:\n|$)|\s*$)/m;
  let remaining = markdown.slice(header[0].length).trim();
  while (remaining) {
    const item = itemPattern.exec(remaining);
    check(item?.index === 0, `条目 ${items.length + 1} 格式错误：需要 === ITEM ===、YAML 围栏及 BODY_START/BODY_END`);
    items.push(parseItem(item[1], item[2].trim(), context, tracks, items.length + 1));
    remaining = remaining.slice(item[0].length).trim();
  }
  check(items.length, 'batch.md 至少需要一个增量条目');
  return { ...context, items };
}

export function readRawSources(batchDir, context) {
  const file = path.join(batchDir, 'raw-sources.json');
  if (!fs.existsSync(file)) return [];
  const input = readJson(file);
  const entries = new Map();
  for (const entry of list(Array.isArray(input) ? input : input?.sources, 'raw-sources.json.sources')) {
    const record = source(entry, context, 'raw-sources.json');
    entries.set(canonicalSource(record.url), { ...record, title: text(entry.title, 'raw-sources.json.title') });
  }
  return [...entries.values()];
}
