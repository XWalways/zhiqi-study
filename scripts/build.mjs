import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildClassicsPages, readClassicsCatalog } from './classics.mjs';
import { attachExamples, readExamples } from './data-structures-examples.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const readJson = file => JSON.parse(read(file));
const writeOut = (relPath, content) => {
  const full = path.join(dist, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
};

// Map courseRoute/chapterId -> visuals
const visualsMap = {
  'economy/01': [{ type: 'ppf', sectionId: 'ppf' }],
  'economy/02': [
    { type: 'demand-move', sectionId: 'demand-shifts' },
    { type: 'supply-move', sectionId: 'supply-shifts' },
    { type: 'market', sectionId: 'equilibrium' },
    { type: 'price-controls', sectionId: 'price-controls' },
  ],
  'economy/03': [
    { type: 'elasticity', sectionId: 'elasticity-revenue' },
    { type: 'supply-elasticity', sectionId: 'supply-price' },
  ],
  'economy/04': [
    { type: 'tu-mu', sectionId: 'marginal-utility' },
    { type: 'consumer', sectionId: 'consumer-equilibrium' },
  ],
  'economy/05': [
    { type: 'production', sectionId: 'production-stages' },
    { type: 'isoquant', sectionId: 'producer-equilibrium' },
  ],
  'economy/06': [
    { type: 'cost', sectionId: 'cost-curves' },
    { type: 'lac-envelope', sectionId: 'long-run-cost' },
  ],
  'economy/07': [{ type: 'market-structure', sectionId: 'perfect-short' }],
  'economy/08': [{ type: 'prisoners-matrix', sectionId: 'prisoners-dilemma' }],
  'economy/09': [
    { type: 'labour-supply', sectionId: 'labour-supply' },
    { type: 'lorenz-gini', sectionId: 'lorenz-gini' },
  ],
  'economy/10': [{ type: 'externality', sectionId: 'externalities' }],
  'economy/11': [{ type: 'keynes-cross', sectionId: 'expenditure-equilibrium' }],
  'economy/12': [{ type: 'is-lm', sectionId: 'is-lm-equilibrium' }],
  'economy/13': [{ type: 'ad-as', sectionId: 'ad-as-equilibrium' }],
  'economy/14': [{ type: 'phillips', sectionId: 'phillips-curve' }],
  'economy/15': [{ type: 'lm-regions', sectionId: 'fiscal-effects' }],
  'economy/16': [{ type: 'trilemma', sectionId: 'trilemma' }],
  'economy/17': [{ type: 'solow', sectionId: 'solow-growth' }],
  'finance/01': [{ type: 'money-layers', sectionId: 'aggregates' }],
  'finance/02': [
    { type: 'financing-flow', sectionId: 'financing' },
    { type: 'bill-chain', sectionId: 'bills' },
  ],
  'finance/03': [{ type: 'bond', sectionId: 'bond-value' }],
  'finance/04': [{ type: 'bank-balance', sectionId: 'central-balance' }],
  'finance/05': [{ type: 'multiplier', sectionId: 'deposit-multiplier' }],
  'finance/06': [{ type: 'bop-structure', sectionId: 'bop-accounts' }],
  'finance/07': [{ type: 'basel-pillars', sectionId: 'basel-capital' }],
  'finance/08': [{ type: 'repression-gap', sectionId: 'repression-mechanism' }],
  'insurance/01': [{ type: 'risk-matrix', sectionId: 'risk-management' }],
  'insurance/02': [{ type: 'proximate-cause', sectionId: 'proximate-cause' }],
  'insurance/03': [{ type: 'contract-timeline', sectionId: 'contract-formation' }],
  'insurance/04': [{ type: 'pension-pyramid', sectionId: 'pension-pillars' }],
  'insurance/05': [
    { type: 'deductible', sectionId: 'property-compensation' },
    { type: 'liability-timeline', sectionId: 'liability-triggers' },
  ],
  'insurance/06': [{ type: 'life-interest', sectionId: 'interest' }],
  'computer/security/01': [{ type: 'sec-cia-layers', sectionId: 'cia-properties' }],
  'computer/security/02': [
    { type: 'sec-threat-evidence', sectionId: 'attack-taxonomy' },
    { type: 'sec-port-scan', sectionId: 'network-threats' },
  ],
  'computer/security/03': [
    { type: 'sec-block-modes', sectionId: 'symmetric-crypto' },
    { type: 'sec-hybrid-crypto', sectionId: 'asymmetric-crypto' },
    { type: 'sec-transmission-crypto', sectionId: 'transmission-crypto' },
    { type: 'sec-signature-pki', sectionId: 'digital-signature' },
    { type: 'sec-pki-arch', sectionId: 'pki-ca' },
  ],
  'computer/security/04': [{ type: 'sec-information-flow', sectionId: 'security-models' }],
  'computer/security/05': [{ type: 'sec-facility', sectionId: 'facility-redundancy' }],
  'computer/security/06': [{ type: 'sec-authentication', sectionId: 'auth-factors' }],
  'computer/security/07': [{ type: 'sec-authorization', sectionId: 'access-control' }],
  'computer/security/08': [
    { type: 'sec-packet-flow', sectionId: 'firewall-packet-flow' },
    { type: 'sec-dmz-policy', sectionId: 'dmz-architecture' },
  ],
  'computer/security/09': [{ type: 'sec-vpn-encapsulation', sectionId: 'ipsec-encapsulation' }],
  'computer/security/10': [{ type: 'sec-ids-signals', sectionId: 'intrusion-detection' }],
  'computer/security/11': [{ type: 'sec-isolation-boundary', sectionId: 'network-isolation' }],
  'computer/security/12': [{ type: 'sec-audit-chain', sectionId: 'audit-evidence' }],
  'computer/security/13': [{ type: 'sec-vulnerability-cycle', sectionId: 'vulnerability-management' }],
  'computer/security/14': [{ type: 'sec-malware-history', sectionId: 'malware-timeline' }],
  'computer/security/15': [{ type: 'sec-defense-topology', sectionId: 'active-defense' }],
  'computer/security/16': [{ type: 'sec-risk-analysis', sectionId: 'risk-assessment' }],
  'computer/security/17': [
    { type: 'sec-incident-response', sectionId: 'incident-response' },
    { type: 'sec-recovery-point', sectionId: 'disaster-recovery' },
  ],
  'computer/security/18': [{ type: 'sec-assessment', sectionId: 'security-assessment' }],
  'computer/security/19': [
    { type: 'sec-chmod-calc', sectionId: 'linux-security' },
    { type: 'sec-os-baseline', sectionId: 'os-security-baseline' },
  ],
  'computer/security/20': [{ type: 'sec-database-restore', sectionId: 'database-recovery' }],
  'computer/security/21': [{ type: 'sec-device-planes', sectionId: 'network-device-security' }],
  'computer/security/22': [{ type: 'sec-web-boundaries', sectionId: 'web-protection-design' }],
  'computer/security/23': [{ type: 'sec-cloud-responsibility', sectionId: 'cloud-security' }],
  'computer/security/24': [{ type: 'sec-industrial-zones', sectionId: 'industrial-segmentation' }],
  'computer/security/25': [{ type: 'sec-mobile-trust', sectionId: 'mobile-security' }],
  'computer/security/26': [{ type: 'sec-data-lifecycle', sectionId: 'data-security' }],
  'computer/database/01': [{ type: 'db-three-schema', sectionId: 'dbms-architecture' }],
  'computer/database/02': [
    { type: 'db-rel-algebra', sectionId: 'relational-algebra' },
    { type: 'db-normal-forms', sectionId: 'normalization' },
  ],
  'computer/database/03': [{ type: 'db-sql-pipeline', sectionId: 'sql-queries' }],
  'computer/database/04': [{ type: 'db-nosql-quadrant', sectionId: 'nosql-models' }],
  'computer/database/05': [{ type: 'db-er-mapping', sectionId: 'design-logical' }],
  'computer/database/06': [{ type: 'db-isolation-mvcc', sectionId: 'concurrency-control' }],
  'computer/database/07': [{ type: 'db-cloud-bigdata', sectionId: 'cloud-computing' }],
  'computer/database/08': [{ type: 'db-2pc-tidb', sectionId: 'distributed-database' }],
  'computer/database/09': [{ type: 'db-case-grain', sectionId: 'sql-case' }],
};

const templateHtml = read('src/template.html');
const networkLabs = readJson('courses/computer/network/configurations.json');
const escapeHtml = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function renderNetworkLabs(labs) {
  if (!labs?.length) return '';
  const renderLine = line => line.trimStart().startsWith('#')
    ? `<span class="code-comment">${escapeHtml(line)}</span>`
    : escapeHtml(line);
  const content = labs.map(({ title, context, blocks, checks, notes, references }) => {
    const commands = blocks.map(({ label, platform, lines }) =>
      `<h5>${escapeHtml(label)}</h5><pre><code class="language-${escapeHtml(platform)}">${lines.map(renderLine).join('\n')}</code></pre>`
    ).join('');
    const referencesHtml = references?.length
      ? `<p class="network-lab-references"><span>参考资料：</span>${references.map(({ label, url }) =>
          `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`).join(' · ')}</p>`
      : '';
    return `<details class="network-lab"><summary>${escapeHtml(title)}</summary><p>${escapeHtml(context)}</p>${commands}
      <h5>验证与排查</h5><ul>${[...checks, ...notes].map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>${referencesHtml}</details>`;
  }).join('');
  return `<div class="network-labs"><h4>配置实操</h4>${content}</div>`;
}

const diagramTemplates = {
  ppf: read('src/visuals/ppf.html'),
  market: read('src/visuals/market.html'),
};
const scriptBundles = {
  market: 'assets/visuals/market.js',
  micro: 'assets/visuals/micro-visuals.js',
  macroFin: 'assets/visuals/macro-fin-visuals.js',
  static: 'assets/visuals/static-visuals.js',
  extra: 'assets/visuals/extra-visuals.js',
  security: 'assets/visuals/security-visuals.js',
  database: 'assets/visuals/database-visuals.js',
};
const bundleMembership = {
  market: new Set(['market']),
  micro: new Set(['demand-move', 'supply-move', 'price-controls', 'elasticity', 'supply-elasticity', 'consumer', 'production', 'isoquant', 'cost', 'market-structure']),
  macroFin: new Set(['is-lm', 'ad-as', 'phillips', 'trilemma', 'bond', 'multiplier', 'deductible', 'liability-timeline']),
  static: new Set(['money-layers', 'financing-flow', 'bill-chain', 'bank-balance', 'basel-pillars', 'proximate-cause', 'contract-timeline', 'pension-pyramid', 'life-interest']),
  extra: new Set(['tu-mu', 'lac-envelope', 'prisoners-matrix', 'lorenz-gini', 'labour-supply', 'externality', 'keynes-cross', 'lm-regions', 'solow', 'bop-structure', 'repression-gap', 'risk-matrix']),
  security: new Set(Object.entries(visualsMap)
    .filter(([key]) => key.startsWith('computer/security/'))
    .flatMap(([, visuals]) => visuals.map(visual => visual.type))),
  database: new Set(Object.entries(visualsMap)
    .filter(([key]) => key.startsWith('computer/database/'))
    .flatMap(([, visuals]) => visuals.map(visual => visual.type))),
};

const siteConfig = readJson('courses/site.json');
const courses = [];
for (const domain of siteConfig.domains) {
  for (const route of domain.courses) {
    courses.push(readJson(`courses/${route}/course.json`));
  }
}
const siteData = {
  siteTitle: siteConfig.siteTitle,
  siteSubtitle: siteConfig.siteSubtitle,
  repoUrl: siteConfig.repoUrl,
  domains: siteConfig.domains,
  courses,
  classics: readClassicsCatalog(readJson),
};
const classicsPages = buildClassicsPages(siteData, readJson, escapeHtml);
const classicsFonts = ['noto-serif-sc.woff2', 'classics-fallback.woff2'];

function rootPrefixFor(relHtmlPath) {
  const depth = relHtmlPath.split('/').length - 1;
  return depth === 0 ? './' : '../'.repeat(depth);
}

function publishQuestions(questions) {
  return questions.map(question => {
    if (!question.source) return question;
    let { basis, basisUrl } = question.source;
    const published = { ...question, group: question.group?.replace(/\s*·\s*历年真题$/, '') };
    delete published.source;
    if (!basis || /^(?:课程教材与本节|《信息安全工程师 .*试题分析与解答》)/.test(basis)) {
      return published;
    }
    if (/\b\d{4}\s*年\s*第\s*\d+\s*题/.test(basis)) basis = '公开题解';
    if (basisUrl) {
      const host = new URL(basisUrl).hostname.replace(/\.$/, '');
      if (host === 'ruankaoba.com' || host.endsWith('.ruankaoba.com')) basisUrl = undefined;
    }
    const alternate = question.source.alternate;
    return { ...published, source: { basis, basisUrl, ...(alternate?.length ? { alternate } : {}) } };
  });
}

function publishLessonFigures(course, sections) {
  const source = path.join(root, 'courses', course.route, 'figures');
  const filenames = new Set(fs.readdirSync(source, { withFileTypes: true })
    .filter(entry => entry.isFile()).map(entry => entry.name));
  const published = new Set();
  for (const { id, bodyHtml } of sections) {
    for (const [, src] of bodyHtml.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)) {
      const figure = /^\.\/figures\/([a-z0-9-]+\.(?:gif|jpe?g|png|webp))$/.exec(src);
      const name = figure?.[1];
      if (!filenames.has(name)) {
        throw new Error(`Invalid lesson figure in ${course.route}#${id}: ${src}`);
      }
      if (published.has(name)) continue;
      published.add(name);
      writeOut(`${course.route}/figures/${name}`, fs.readFileSync(path.join(source, name)));
    }
  }
}

function renderPage(relHtmlPath, pageType, payload, visuals = [], classicsPage) {
  const rootPrefix = rootPrefixFor(relHtmlPath);
  const chapterVersions = {
    'computer/security': '?v=security-26-14',
    'computer/network': '?v=network-9',
    'computer/database': '?v=database-5',
    'computer/organization': '?v=organization-10',
    'computer/os': '?v=os-9',
    'computer/data-structures': '?v=data-structures-4',
    'computer/interview': '?v=interview-12',
  };
  const chapterVersion = pageType === 'chapter' ? chapterVersions[payload.course.route] : '';
  const inlineTemplates = visuals
    .filter(v => diagramTemplates[v.type])
    .map(v => `<template data-visual-template="${v.type}">${diagramTemplates[v.type]}</template>`)
    .join('');
  const visualScriptTags = [];
  for (const [bundleKey, set] of Object.entries(bundleMembership)) {
    if (visuals.some(v => set.has(v.type))) {
      const bundleVersion = bundleKey === 'security' || bundleKey === 'database' ? chapterVersion : '';
      visualScriptTags.push(`<script src="${rootPrefix}${scriptBundles[bundleKey]}${bundleVersion}"></script>`);
    }
  }
  if (visuals.some(visual => visual.type.startsWith('net-'))) {
    visualScriptTags.push(`<script src="${rootPrefix}assets/visuals/network-visuals.js${chapterVersion}"></script>`);
  }
  if (visuals.some(visual => visual.type.startsWith('co-'))) {
    visualScriptTags.push(`<script src="${rootPrefix}assets/visuals/organization-visuals.js${chapterVersion}"></script>`);
  }
  if (visuals.some(visual => visual.type.startsWith('os-'))) {
    visualScriptTags.push(`<script src="${rootPrefix}assets/visuals/os-visuals.js${chapterVersion}"></script>`);
  }
  if (visuals.some(visual => visual.type.startsWith('ds-'))) {
    visualScriptTags.push(`<script src="${rootPrefix}assets/visuals/data-structures-visuals.js${chapterVersion}"></script>`);
  }
  const questionImages = [...new Set(payload.questions?.flatMap(question => question.figure ? [question.figure.asset] : []))];
  const inlineData = JSON.stringify(payload)
    .replaceAll('<', '\\u003c')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
  // Version the shared chapter runtime even for courses without a visual bundle version.
  const template = pageType === 'chapter'
    ? templateHtml.replace(/assets\/(styles\.css|quiz\.js|app\.js)"/g, `assets/$1${chapterVersion || '?v=chapter'}-chapter-layout"`)
    : templateHtml;
  return template
    .replace('assets/styles.css"', 'assets/styles.css?v=site-25"')
    .replace('assets/app.js"', 'assets/app.js?v=site-20"')
    .replace('assets/quiz.js"', 'assets/quiz.js?v=site-25"')
    .replaceAll('<!--ROOT-->', rootPrefix)
    .replaceAll('<!--REPO_URL-->', siteConfig.repoUrl)
    .replace('<!--TITLE-->', () => escapeHtml(classicsPage ? `${classicsPage.title} · ${siteConfig.siteTitle}` : siteConfig.siteTitle))
    .replace('</head>', () => {
      const fontPreload = classicsPage
        ? `<link rel="preload" as="font" type="font/woff2" href="${rootPrefix}assets/fonts/${classicsFonts[0]}" crossorigin>`
        : '';
      const sourceLink = classicsPage?.sourceHref
        ? `<link rel="describedby" href="${rootPrefix}${classicsPage.sourceHref}">`
        : '';
      return `${fontPreload}${sourceLink}${questionImages.map(asset => `<link rel="preload" as="image" href="${rootPrefix}${asset}">`).join('')}</head>`;
    })
    .replace('<body>', `<body data-page="${pageType}" data-root="${rootPrefix}">`)
    .replace('<!--CLASSICS-->', () => classicsPage?.html || '')
    .replace('<!--VISUAL-->', () => inlineTemplates)
    .replace('<!--DATA-->', () => `<script>window.STUDY_CONTENT=${inlineData};</script>`)
    .replace('<!--VISUAL_SCRIPTS-->', () => visualScriptTags.join('\n'));
}

function redirectPage(targetRel) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${targetRel}"><title>正在跳转…</title><script>location.replace(${JSON.stringify(targetRel)}+location.hash);</script></head><body><p>页面已迁移至 <a href="${targetRel}">${targetRel}</a></p></body></html>\n`;
}

// Clean dist/
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

// 1. Copy shared assets & PWA files
writeOut('assets/styles.css', read('src/styles.css'));
writeOut('assets/quiz.js', read('src/quiz.js'));
writeOut('assets/app.js', read('src/app.js'));
for (const file of [...classicsFonts, 'OFL.txt', 'classics-fallback-OFL.txt']) {
  writeOut(`assets/fonts/${file}`, fs.readFileSync(path.join(root, 'src/fonts', file)));
}
for (const fname of ['market.js', 'micro-visuals.js', 'macro-fin-visuals.js', 'static-visuals.js', 'extra-visuals.js', 'security-visuals.js', 'network-visuals.js', 'database-visuals.js', 'organization-visuals.js', 'os-visuals.js', 'data-structures-visuals.js']) {
  writeOut(`assets/visuals/${fname}`, read(`src/visuals/${fname}`));
}
writeOut('manifest.webmanifest', read('src/manifest.webmanifest'));
writeOut('sw.js', read('src/sw.js'));
writeOut('.nojekyll', '');
writeOut('robots.txt', 'User-agent: *\nDisallow: /\n');

// 2. Build Home page
writeOut('index.html', renderPage('index.html', 'home', { site: siteData }));

// 3. Build Domain overview pages (e.g. computer/index.html)
for (const domain of siteConfig.domains) {
  if (domain.route && domain.route !== 'literature') {
    writeOut(`${domain.route}/index.html`, renderPage(`${domain.route}/index.html`, 'domain', { site: siteData, domain }));
  }
}
for (const page of classicsPages) {
  writeOut(page.path, renderPage(page.path, page.type, { site: siteData, ...page.payload }, [], page));
}
writeOut('literature/index.html', redirectPage('classics/index.html'));

// 4. Build Course pages, Chapter pages, and legacy redirects
let builtChapters = 0;
let totalVisuals = 0;
for (const course of courses) {
  const classicGroups = [];
  const classicQuestions = course.classicChapter
    ? readJson(`courses/${course.route}/chapters/${course.classicChapter}-questions.json`)
    : [];
  for (const ch of course.chapters) {
    if (!ch.ready) continue;
    const { visuals: lessonVisuals, ...lessons } = readJson(`courses/${course.route}/chapters/${ch.id}-lessons.json`);
    if (course.route === 'computer/network') {
      lessons.sections = lessons.sections.map(section => ({
        ...section,
        bodyHtml: section.bodyHtml + renderNetworkLabs(networkLabs[section.id]),
      }));
    }
    const isClassicChapter = ch.id === course.classicChapter;
    const questions = course.readingOnly ? [] : publishQuestions(isClassicChapter
      ? classicQuestions : readJson(`courses/${course.route}/chapters/${ch.id}-questions.json`));
    if (course.route === 'computer/interview') publishLessonFigures(course, lessons.sections);
    let movedProblems, relatedProblems;
    if (isClassicChapter) {
      const animationDir = `courses/${course.route}/animations`;
      const animationPath = 'assets/data-structures/animations';
      const { previews, problems } = readJson(`${animationDir}/catalog.json`);
      const publishedClips = new Set();
      writeOut(`${animationPath}/FAANGPrep-LICENSE.txt`, read(`${animationDir}/FAANGPrep-LICENSE.txt`));
      const topics = new Map();
      for (const group of classicGroups) {
        for (const { conceptId, topic } of group.problems) {
          topics.set(conceptId, { id: conceptId, title: topic, chapterId: group.id });
        }
      }
      lessons.sections = [...topics.values()];
      for (const question of questions) {
        const topic = topics.get(question.conceptId);
        if (!topic) throw new Error(`Missing source lesson for classic problem ${question.id}`);
        question.lessonHref = `${topic.chapterId}.html#${question.lessonAnchor || topic.id}`;
        const animation = problems[question.id];
        if (!animation || !['array', 'bars', 'grid', 'path'].includes(animation.kind) ||
            !Array.isArray(animation.steps) || animation.steps.length < 2) {
          throw new Error(`Missing animation steps for ${question.id}`);
        }
        if (animation.algoMoocAnimation && !/^https:\/\/www\.algomooc\.com\/leetcode-animation\/[a-z\d-]+$/.test(animation.algoMoocAnimation)) {
          throw new Error(`Invalid AlgoMooc animation reference for ${question.id}`);
        }
        const { clip, referenceGif, ...visual } = animation;
        if (referenceGif) {
          const problemNumber = String(question.leetcodeId).padStart(4, '0');
          if (!question.leetcodeId || !referenceGif.startsWith(`problems/${problemNumber}-`) ||
              !/^problems\/\d+-[a-z\d _-]+\/Animation\/[a-z\d _-]+\.gif$/i.test(referenceGif)) {
            throw new Error(`Invalid GitHub animation reference for ${question.id}`);
          }
          const asset = referenceGif.split('/').map(encodeURIComponent).join('/');
          visual.githubAnimation = `https://github.com/MisterBooo/LeetCodeAnimation/blob/e853d7a5a893292b9d4636c78c080daf11552c81/${asset}`;
        }
        if (clip) {
          const { name, sameProblem } = clip;
          if (!/^[a-z\d-]+$/.test(name) || !previews[name]) throw new Error(`Unknown animation ${name}`);
          if (!publishedClips.has(name)) {
            for (const ext of ['mp4', 'webp']) {
              writeOut(`${animationPath}/${name}.${ext}`, fs.readFileSync(path.join(root, animationDir, `${name}.${ext}`)));
            }
            publishedClips.add(name);
          }
          visual.preview = {
            title: previews[name],
            sameProblem,
            file: `${animationPath}/${name}.mp4`,
            poster: `${animationPath}/${name}.webp`,
          };
        }
        question.solutionAnimation = visual;
        const diagram = question.solutionFigure;
        if (!diagram?.alt || !diagram?.caption || !/^ds-classic-[a-z\d-]+\.svg$/.test(diagram.file)) {
          throw new Error(`Missing solution diagram for ${question.id}`);
        }
        const svg = read(`courses/${course.route}/figures/${diagram.file}`);
        if (/<(?:script|foreignObject|image)\b|\son[a-z]+=|\bhref\s*=/i.test(svg)) {
          throw new Error(`Unsafe solution diagram for ${question.id}`);
        }
        question.solutionFigure = { ...diagram, src: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}` };
      }
    } else if (course.classicChapter) {
      const topics = new Map(lessons.sections.map(({ id, title }) => [id, title]));
      const problems = classicQuestions.filter(({ conceptId }) => topics.has(conceptId))
        .map(({ id, catalogTitle, conceptId, difficulty, leetcodeId, algorithm, legacyMoved }) => ({
          id, title: catalogTitle, conceptId, topic: topics.get(conceptId), difficulty, leetcodeId, algorithm, legacyMoved,
        }));
      if (problems.length) {
        classicGroups.push({ id: ch.id, title: ch.title, questionCount: questions.length, problems });
        relatedProblems = problems.map(({ id, conceptId }) => ({ id, conceptId }));
        movedProblems = problems.filter(problem => problem.legacyMoved).map(({ id, conceptId }) => ({ id, conceptId }));
      }
    }
    if (course.route === 'computer/data-structures') {
      const file = `courses/${course.route}/examples/${ch.id}.md`;
      const examples = fs.existsSync(path.join(root, file)) ? readExamples(read(file), file) : new Map();
      attachExamples(lessons, questions, examples, escapeHtml);
    }
    for (const { figure } of questions) {
      if (!figure) continue;
      const asset = /^assets\/(network|database|organization|data-structures)\/([a-z\d-]+\.(?:svg|png))$/.exec(figure.asset);
      if (!asset || course.route !== `computer/${asset[1]}`) {
        throw new Error(`Invalid question figure asset: ${figure.asset}`);
      }
      writeOut(figure.asset, fs.readFileSync(path.join(root, 'courses', course.route, 'figures', asset[2])));
    }
    const key = `${course.route}/${ch.id}`;
    const visuals = lessonVisuals || visualsMap[key] || [];
    totalVisuals += visuals.length;
    const rel = `${course.route}/${ch.id}.html`;
    const chapterData = { ...ch, visuals };
    writeOut(rel, renderPage(rel, 'chapter', {
      site: siteData, course, chapter: chapterData, lessons, questions, movedProblems, relatedProblems,
      classicProblems: isClassicChapter ? classicGroups : undefined,
    }, visuals));
    builtChapters++;
    if (ch.legacyId) {
      writeOut(`${ch.legacyId}.html`, redirectPage(`${course.route}/${ch.id}.html`));
    }
  }
  writeOut(`${course.route}/index.html`, renderPage(`${course.route}/index.html`, 'course', { site: siteData, course }));
}

console.log(`Built ${courses.length} courses, ${builtChapters} chapters, ${totalVisuals} visuals into dist/.`);
