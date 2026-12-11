'use strict';

const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { crc32, deflateSync } = require('node:zlib');

const repo = path.resolve(__dirname, '..');
const skill = path.join(repo, '.agents/skills/interview-updater');
const scripts = path.join(skill, 'scripts');
const course = 'courses/computer/interview';
const updates = 'deliverables/interview-updates';
const columnMap = '.agents/skills/interview-updater/references/csdn-column-map.json';
const batchId = '2026-12-11_2026-12-01_to_2026-12-11';
const asset = 'attention-example.png';
// GitHub Pages runs the built-in test suite without installing optional tooling.
const hasTools = ['katex', 'marked', 'js-yaml'].every(name =>
  fs.existsSync(path.join(skill, 'tools/node_modules', name, 'package.json')));
const toolsTest = { skip: !hasTools && '需要安装 Skill tools/ 的隔离编译依赖' };
const decode = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function temp(t) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'interview-updater-test-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

function run(script, ...args) {
  return spawnSync(process.execPath, [path.join(scripts, `${script}.mjs`), ...args], {
    cwd: repo, encoding: 'utf8',
  });
}

function successful(result) {
  assert.equal(result.status, 0, result.error?.message || result.stderr || result.stdout);
  return result.stdout;
}

function png(width, height, exif = false) {
  function chunk(type, data) {
    const payload = Buffer.concat([Buffer.from(type), data]);
    const header = Buffer.alloc(4);
    const footer = Buffer.alloc(4);
    header.writeUInt32BE(data.length);
    footer.writeUInt32BE(crc32(payload));
    return Buffer.concat([header, payload, footer]);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    ...(exif ? [chunk('eXIf', Buffer.from('49492a0008000000000000000000', 'hex'))] : []),
    chunk('IDAT', deflateSync(Buffer.alloc((width + 1) * height))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const body = String.raw`![注意力缓存示意](./figures/attention-example.png)

分组键值缓存保留必要的历史表示，让多个查询头共享已经写入的表示，从而减少长序列解码过程中的读取开销。模型首先检查序列已分配的块，然后构造当前位置的键值向量，再将它们和缓存中的历史向量拼接。复杂度既取决于头数，也取决于缓存页能否被稳定复用。行内公式 $c_t^{KV}=W_{down} h_t$ 用于表示压缩变量。

$$
k_t = W_{up} c_t^{KV},\qquad c_t^{KV} = W_{down} h_t
$$

# 一级正文标题

次级标题
--------

| 场景 | 取舍 |
| --- | --- |
| 分页缓存 | 降低碎片 |

##### 面试追问 · 缓存分页如何减少碎片？

[相邻章节](./08.html#paged-kv-serving) 提供更细的性能讨论。字面美元符号写成 \$5，双美元写成 \$\$。

%FENCE%python
# 一级正文标题
price = "$5"
template = "$$ untouched $$"
%FENCE%

行内代码 %TICK%keep("$literal$")%TICK% 可以保留原状。`.replaceAll('%FENCE%', '```').replaceAll('%TICK%', '`');
const enrichBody = '同一批次的追问集中在显存基线。测量时保留一致的模型权重、输入序列、批大小和精度，只改变键值缓存布局。分别记录峰值分配与稳定阶段的吞吐，并说明预填充与解码不同的访问模式。实际部署还应记录页分配的尾部碎片、整理代价以及早停对批内序列长度分布的影响。';

function fixture(t) {
  const root = temp(t);
  const target = path.join(root, course);
  fs.mkdirSync(target, { recursive: true });
  fs.cpSync(path.join(repo, course, 'chapters'), path.join(target, 'chapters'), { recursive: true });
  for (const name of ['course.json', 'source-coverage.json']) {
    fs.copyFileSync(path.join(repo, course, name), path.join(target, name));
  }
  const batch = path.join(root, updates, 'batches', batchId);
  fs.mkdirSync(path.join(batch, 'figures'), { recursive: true });
  for (const ledger of ['seen-sources.json', 'pending-csdn-pool.json']) {
    fs.copyFileSync(path.join(repo, updates, ledger), path.join(root, updates, ledger));
  }
  fs.writeFileSync(path.join(batch, 'figures', asset), png(2560, 1440));
  const source = {
    platform: 'nowcoder', url: 'https://www.nowcoder.com/discuss/987654?utm_source=test',
    publishedAt: '2026-12-05', audience: 'campus',
  };
  fs.writeFileSync(path.join(batch, 'raw-sources.json'), JSON.stringify({ sources: [{ ...source, title: '测试面经' }] }));
  fs.writeFileSync(path.join(batch, 'proposal.md'), '# 已审阅的模拟提案\n');
  const file = path.join(batch, 'batch.md');
  const markdown = `---
batchId: "${batchId}"
dateRange:
  start: "2026-12-01"
  end: "2026-12-11"
directions: ["Multimodal"]
audiences: ["campus", "experienced"]
createdAt: "2026-12-11T15:00:00+08:00"
---

=== ITEM ===
\`\`\`yaml
action: new
chapter: "04"
sectionId: attention-cache-example
csdnTrack: model-arch
title: "注意力缓存示例"
mindmapLabel: "缓存示例"
summary: "分组键值缓存可以减少中间表示重复。"
frequency: 1
audiences: ["campus"]
sources: [${JSON.stringify(source)}]
figures:
  - asset: ${asset}
    caption: 注意力缓存示意
    originType: generated
    originUrl: ""
    licenseNote: 合成测试图
    width: 2560
    height: 1440
related:
  - chapter: "08"
    topic: paged-kv-serving
    label: PagedAttention
\`\`\`
<!-- BODY_START -->
${body}
<!-- BODY_END -->

=== ITEM ===
\`\`\`yaml
action: enrich
chapter: "04"
sectionId: grouped-query-attention
csdnTrack: model-arch
title: 分组查询注意力
summary: "缓存布局的性能对比需要统一测量口径。"
supplementHeading: "面试追问 · 如何校准显存基线？"
frequency: 0
audiences: ["experienced"]
sources: []
figures: []
related: []
\`\`\`
<!-- BODY_START -->
${enrichBody}
<!-- BODY_END -->
`;
  fs.writeFileSync(file, markdown);
  return { root, batch, file, markdown, args: ['--repo', root, '--batch', batch] };
}

test('export-index returns 12 chapters, historical sections, and follow-up headings', t => {
  const out = path.join(temp(t), 'index.md');
  const index = JSON.parse(successful(run('export-index', '--repo', repo)));
  assert.equal(index.stats.chapters, 12);
  assert.ok(index.stats.sections >= 219);
  assert.ok(index.stats.followups > 0);
  assert.ok(index.chapters.flatMap(chapter => chapter.sections)
    .some(section => section.id === 'lora' && section.subheadings.some(heading => heading.includes('LoRA 放在哪些层'))));
  successful(run('export-index', '--repo', repo, '--format', 'md', '--out', out));
  assert.match(fs.readFileSync(out, 'utf8'), /04 Transformer 与多模态/);
});

test('compile-batch generates reproducible site and CSDN previews and validate accepts them', toolsTest, t => {
  const { root, batch, args } = fixture(t);
  const originalPath = path.join(root, course, 'chapters/04-lessons.json');
  const raw = fs.readFileSync(originalPath, 'utf8');
  const existing = JSON.parse(raw).sections.find(section => section.id === 'grouped-query-attention');
  const flags = [...args, '--force-csdn', 'model-arch'];
  successful(run('validate-batch', ...flags));
  const inputPath = path.join(batch, 'batch.md');
  const input = fs.readFileSync(inputPath, 'utf8').replace('分组键值缓存可以减少中间表示重复。',
    '应测试缓存布局。' + '细'.repeat(255));
  const customConfig = decode(path.join(repo, columnMap));
  customConfig.tracks[0].defaultTags = ['缓存', '测试'];
  const configPath = path.join(root, columnMap);
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify(customConfig));

  const historicalSection = input.replace(/(action: enrich\nchapter:) "04"/, '$1 "03"')
    .replace('sectionId: grouped-query-attention', 'sectionId: inception');
  fs.writeFileSync(inputPath, historicalSection);
  successful(run('validate-batch', ...flags));
  fs.writeFileSync(inputPath, input);
  successful(run('compile-batch', ...flags, '--dry-run'));
  const patchPath = path.join(batch, '.compiled/04-lessons.json');
  const patch = decode(patchPath);
  assert.equal(fs.readFileSync(originalPath, 'utf8'), raw);
  assert.deepEqual(patch.sections.map(section => section.id), patch.mindmap.map(branch => branch.target));
  const added = patch.sections.at(-1);
  assert.equal(added.id, 'attention-cache-example');
  assert.match(added.bodyHtml, /<div class="interview-equation" tabindex="0" role="group" aria-label="公式"><math[^>]+display="block"/);
  assert.match(added.bodyHtml, /<span class="interview-inline-math"><math[\s\S]*<annotation encoding="application\/x-tex">c_t/);
  assert.match(added.bodyHtml, /<pre><code class="language-python">[\s\S]*\$\$ untouched \$\$/);
  assert.match(added.bodyHtml, /<table class="reference-table">/);
  assert.match(added.bodyHtml, /<code>keep\([^<]*\$literal\$/);
  assert.match(added.bodyHtml, /<figure class="lesson-figure interview-figure"><a href="\.\/figures\/attention-example.png"[^>]*><img src="\.\/figures\/attention-example.png" alt="注意力缓存示意" loading="lazy" decoding="async" width="2560" height="1440"><\/a><figcaption>注意力缓存示意<\/figcaption><\/figure>/);
  assert.match(added.bodyHtml, /<p>相关知识点 · <a href="\.\/08.html#paged-kv-serving">PagedAttention<\/a><\/p>/);
  const highest = Math.max(0, ...Array.from(existing.bodyHtml.matchAll(/grouped-query-attention-supplement-(\d+)"/g),
    match => Number(match[1])));
  const enriched = patch.sections.find(section => section.id === existing.id).bodyHtml;
  assert.ok(enriched.startsWith(existing.bodyHtml + '\n'));
  assert.ok(enriched.includes(`id="grouped-query-attention-supplement-${highest + 1}" class="lesson-detail">面试追问`));

  const draft = path.join(batch, 'csdn-drafts/算法面试——深度学习模型结构（二）.md');
  const markdown = fs.readFileSync(draft, 'utf8');
  assert.match(markdown, /\$c_t\^\{KV\}=W_\{down\} h_t\$/);
  assert.match(markdown, /\$\$\nk_t = W_\{up\}/);
  assert.match(markdown, /补充：如何校准显存基线/);
  assert.doesNotMatch(markdown, /\.\/\d{2}\.html#/);
  assert.ok(markdown.startsWith('## 注意力缓存示例\n'));
  assert.doesNotMatch(markdown, /的面经覆盖以下考点|\*\*速记\*\*|^- 注意力缓存示例$/m);
  assert.match(markdown, /^### 一级正文标题$/m);
  assert.match(markdown, /^#### 次级标题$/m);
  assert.match(markdown, /python\n# 一级正文标题\nprice/);
  assert.match(markdown, /「相邻章节」 提供更细的性能讨论/);
  assert.match(markdown, /相关知识点：PagedAttention/);
  const map = decode(path.join(batch, 'csdn-drafts/image-upload-map.json'));
  assert.equal(map.drafts[0].images[0].asset, asset);
  assert.equal(map.drafts[0].column, '算法面试');
  assert.deepEqual(map.drafts[0].tags, ['缓存', '测试']);
  assert.equal(map.drafts[0].summary, '应测试缓存布局。…');
  assert.equal(decode(path.join(batch, '.compiled/community-batch.json')).entries[0].csdnArticleTitle,
    '算法面试——深度学习模型结构（二）');
  const before = fs.readFileSync(patchPath, 'utf8');
  successful(run('compile-batch', ...flags, '--dry-run'));
  assert.equal(fs.readFileSync(draft, 'utf8'), markdown);
  assert.equal(fs.readFileSync(patchPath, 'utf8'), before);
});

test('an authored CSDN intro is optional and stays out of the site patch', toolsTest, t => {
  const { batch, args, file, markdown } = fixture(t);
  const flags = [...args, '--force-csdn', 'model-arch'];
  const draft = path.join(batch, 'csdn-drafts/算法面试——深度学习模型结构（二）.md');
  const patch = path.join(batch, '.compiled/04-lessons.json');
  successful(run('compile-batch', ...flags, '--dry-run'));
  const before = fs.readFileSync(patch, 'utf8');
  const intro = '缓存账先按相同输入长度算一遍。';
  const next = markdown.replace(
    'createdAt: "2026-12-11T15:00:00+08:00"\n',
    `$&csdnIntro: |-\n  ${intro}\n\n  最后看实际测量哪些量。\n`,
  );
  fs.writeFileSync(file, next);
  successful(run('compile-batch', ...flags, '--dry-run'));
  assert.match(fs.readFileSync(draft, 'utf8'),
    /^缓存账先按相同输入长度算一遍。\n\n最后看实际测量哪些量。\n\n## 注意力缓存示例/);
  assert.equal(fs.readFileSync(patch, 'utf8'), before);
  fs.writeFileSync(file, next.replace(intro, '# 标题'));
  const invalid = run('validate-batch', ...flags);
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /csdnIntro 使用自然段落/);
});

test('CSDN writing diagnostics locate prose patterns and ignore code and math', toolsTest, async () => {
  const { inspectDraftStyle } = await import(path.join(skill, 'tools/csdn-style.mjs'));
  const body = [
    '## 算缓存', '',
    '### 原理', '',
    '综上所述补充一个具体限制。值得注意的是当前使用单卡。', '',
    '### 取舍', '',
    '- **形状**：检查批量', '- **进程**：检查编号', '- **设备**：检查类型', '- **布局**：检查步长',
    '- 普通列表一', '- 普通列表二', '- 普通列表三', '- 普通列表四', '',
    '## 算吞吐', '',
    '### 原理', '',
    '### 取舍', '',
    '一方面要固定样本量，', '另一方面要固定批大小。', '',
    '```python', 'print("赋能")', '- **虚构项**：不计入', '```', '',
    '路径字符串 `与此同时` 与公式 $\\text{显著提升}$ 都不是正文表述。',
  ].join('\n');
  const warnings = inspectDraftStyle(body);
  assert.deepEqual(warnings.find(({ message }) => message.includes('综上所述'))?.lines, [5]);
  assert.deepEqual(warnings.find(({ message }) => message.includes('值得注意的是'))?.lines, [5]);
  assert.deepEqual(warnings.find(({ message }) => message.includes('一方面…另一方面…'))?.lines, [24]);
  assert.deepEqual(warnings.find(({ message }) => message.includes('4/8 个列表项'))?.lines, [9, 10, 11, 12]);
  assert.deepEqual(warnings.find(({ message }) => message.includes('原理 → 取舍'))?.lines, [1, 18]);
  assert.ok(!warnings.some(({ message }) => /赋能|与此同时|显著提升/.test(message)));

  const uniform = Array.from({length: 4}, () => '输入长度固定以后比较延迟。输出长度固定以后比较吞吐。').join('\n\n');
  const rhythm = inspectDraftStyle(uniform);
  assert.ok(rhythm.some(({ message }) => /8 处句子长度/.test(message)));
  assert.ok(rhythm.some(({ message }) => /4 处段落长度/.test(message)));
  assert.deepEqual(inspectDraftStyle('很短的一段。'), []);
});

test('validation refreshes the proposal report without treating it as approval', toolsTest, t => {
  const { root, batch, args, file, markdown } = fixture(t);
  const flags = [...args, '--force-csdn', 'model-arch'];
  const proposal = path.join(batch, 'proposal.md');
  const authored = '# 待审提案\n\n保留这段人工备注。\n';
  fs.writeFileSync(proposal, authored);
  fs.writeFileSync(file, markdown.replace('分组键值缓存保留', '值得注意的是分组键值缓存保留'));
  const first = run('validate-batch', ...flags);
  successful(first);
  assert.match(first.stderr, /WARN CSDN 写作.*第 \d+ 行.*套话「值得注意的是」/);
  const before = fs.readFileSync(proposal, 'utf8');
  assert.ok(before.startsWith(authored));
  assert.match(before, /CSDN 写作体检[\s\S]*套话「值得注意的是」/);
  successful(run('validate-batch', ...flags));
  assert.equal(fs.readFileSync(proposal, 'utf8'), before);
  fs.writeFileSync(file, markdown);
  successful(run('validate-batch', ...flags));
  assert.doesNotMatch(fs.readFileSync(proposal, 'utf8'), /套话「值得注意的是」/);

  fs.unlinkSync(proposal);
  successful(run('validate-batch', ...flags));
  assert.match(fs.readFileSync(proposal, 'utf8'), /^<!-- interview-updater:csdn-style:start -->/);
  const apply = run('compile-batch', ...flags, '--apply');
  assert.notEqual(apply.status, 0);
  assert.match(apply.stderr, /需要已审阅的 proposal\.md/);
  assert.ok(!fs.existsSync(path.join(root, course, 'figures', asset)));
});

test('validate blocks malformed or unsafe inputs before writing', toolsTest, t => {
  const { batch, file, markdown, args } = fixture(t);
  const variants = [
    [markdown.replace('行内公式', 'blog.csdn.net 行内公式'), /禁止内容/],
    [markdown.replace('行内公式', '<pre>裸块</pre> 行内公式'), /裸 <pre>/],
    [markdown.replace('sectionId: attention-cache-example', 'sectionId: grouped-query-attention'), /重复 sectionId/],
    [markdown.replace('attention-example.png', 'Attention.png'), /非法图片文件名/],
    [markdown.replace('[相邻章节](./08.html#paged-kv-serving)', '[错误链接](./99.html#bad)'), /站内断链.*99\.html#bad/],
    [markdown.replace('2026-12-05', '2026-11-05'), /不在批次时间窗内/],
    [markdown.replace(batchId, batchId + '../other'), /batchId 必须/],
    [markdown.replace('k_t = W_{up}', '\\notARealKaterCommand k_t = W_{up}'), /KaTeX parse error/],
    [markdown.replace('行内公式', 'https://www.nowcoder.com/discuss/987654 行内公式'), /泄漏原帖 URL/],
  ];
  for (const [input, expected] of variants) {
    fs.writeFileSync(file, input);
    const result = run('validate-batch', ...args);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, expected);
  }

  fs.writeFileSync(file, markdown.replace('width: 2560', 'width: 2000'));
  fs.writeFileSync(path.join(batch, 'figures', asset), png(2000, 1440));
  const tooSmall = run('validate-batch', ...args);
  assert.notEqual(tooSmall.status, 0);
  assert.match(tooSmall.stderr, /生成图宽度必须 ≥ 2560px/);

  fs.writeFileSync(file, markdown);
  fs.writeFileSync(path.join(batch, 'figures', asset), png(2560, 1440, true));
  const metadata = run('validate-batch', ...args);
  assert.notEqual(metadata.status, 0);
  assert.match(metadata.stderr, /PNG eXIf/);
  assert.ok(!fs.existsSync(path.join(batch, '.compiled')));
});

test('apply tracks unthresholded CSDN topics and keeps historical coverage', toolsTest, t => {
  const { root, batch, args } = fixture(t);
  const coverage = path.join(root, course, 'source-coverage.json');
  const previous = decode(coverage);
  successful(run('compile-batch', ...args, '--dry-run'));
  const preview = decode(path.join(batch, '.compiled/pending-csdn-pool.json'));
  assert.equal(preview.tracks['model-arch'].length, 2);
  assert.equal(decode(path.join(root, updates, 'pending-csdn-pool.json')).tracks['model-arch'], undefined);
  fs.unlinkSync(path.join(batch, 'proposal.md'));
  const unapproved = run('compile-batch', ...args, '--apply');
  assert.notEqual(unapproved.status, 0);
  assert.match(unapproved.stderr, /proposal\.md/);
  fs.writeFileSync(path.join(batch, 'proposal.md'), '# 已审阅的模拟提案');
  successful(run('compile-batch', ...args, '--apply'));
  const { communityBatches, ...historical } = decode(coverage);
  assert.deepEqual(historical, Object.fromEntries(Object.entries(previous).filter(([key]) => key !== 'communityBatches')));
  assert.equal(communityBatches.at(-1).sourcesScanned, 1);
  assert.equal(communityBatches.at(-1).entries[0].csdnArticleTitle, null);
  assert.equal(decode(path.join(root, updates, 'pending-csdn-pool.json')).tracks['model-arch'].length, 2);
  const seen = decode(path.join(root, updates, 'seen-sources.json'));
  assert.equal(seen.sources['https://www.nowcoder.com/discuss/987654'].firstSeenBatch, batchId);
  assert.ok(fs.existsSync(path.join(root, course, 'figures', asset)));
  assert.notEqual(run('compile-batch', ...args, '--apply').status, 0);
});

test('unpublished CSDN topic pool carries forward and reaches the count threshold', toolsTest, t => {
  const { root, batch, args, markdown } = fixture(t);
  successful(run('compile-batch', ...args, '--apply'));
  const nextId = batchId + '-llm-2';
  const nextBatch = path.join(path.dirname(batch), nextId);
  fs.mkdirSync(nextBatch);
  fs.cpSync(path.join(batch, 'figures'), path.join(nextBatch, 'figures'), { recursive: true });
  const poolPath = path.join(root, updates, 'pending-csdn-pool.json');
  const pending = decode(poolPath);
  pending.tracks['model-arch'][0].markdown = '# 暂存池旧标题\n\n' + pending.tracks['model-arch'][0].markdown;
  fs.writeFileSync(poolPath, JSON.stringify(pending));
  const [header, draftItem] = markdown.split('=== ITEM ===');
  const nextHeader = header.replace(batchId, nextId);
  const newItems = [1, 2, 3].map(index => '=== ITEM ===' + draftItem
    .replace('sectionId: attention-cache-example', `sectionId: attention-cache-variant-${index}`)
    .replace('title: "注意力缓存示例"', `title: "注意力缓存变种 ${index}"`));
  fs.writeFileSync(path.join(nextBatch, 'batch.md'), nextHeader + newItems.join(''));
  const nextArgs = ['--repo', root, '--batch', nextBatch];
  successful(run('validate-batch', ...nextArgs));
  successful(run('compile-batch', ...nextArgs, '--dry-run'));
  const preview = decode(path.join(nextBatch, '.compiled/publish-manifest.json'));
  assert.equal(preview.csdnDrafts[0].topics.length, 5);
  assert.equal(preview.csdnDrafts[0].images, 1);
  const draft = fs.readFileSync(path.join(nextBatch, preview.csdnDrafts[0].draftPath), 'utf8');
  assert.match(draft, /^### 暂存池旧标题$/m);
  assert.equal(preview.csdnDrafts[0].title, '算法面试——深度学习模型结构（二）');
  assert.deepEqual(decode(path.join(nextBatch, '.compiled/pending-csdn-pool.json')).tracks, {});
});

test('publish rejects dirty targets, rolls back failed tests, and commits only batch files', toolsTest, t => {
  const { root, batch, args } = fixture(t);
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  const build = path.join(root, 'scripts/build.mjs');
  const worker = path.join(root, 'src/sw.js');
  for (const dir of ['scripts', 'src', 'tests']) fs.mkdirSync(path.join(root, dir));
  const buildText = "const versions = { 'computer/interview': '?v=interview-9' };\n";
  fs.writeFileSync(build, buildText);
  fs.writeFileSync(worker, "const CACHE_NAME = 'zhiqi-study-v15';\n");
  const fixedTest = path.join(root, 'tests/fixture.test.cjs');
  fs.writeFileSync(fixedTest, 'if (process.env.TEST_INTERVIEW_ROLLBACK) process.exit(1);\n');
  fs.writeFileSync(path.join(root, 'other.txt'), 'already tracked\n');
  git('init', '--quiet', '--initial-branch=main');
  git('config', 'user.name', 'Fixture');
  git('config', 'user.email', 'fixture@example.invalid');
  git('add', '--', 'courses', 'src', 'scripts', 'tests', 'other.txt', `${updates}/seen-sources.json`, `${updates}/pending-csdn-pool.json`);
  git('commit', '--quiet', '-m', 'baseline');
  const baseline = git('rev-parse', 'HEAD');
  fs.appendFileSync(path.join(root, 'other.txt'), 'user work\n');
  git('add', '--', 'other.txt');
  fs.appendFileSync(build, '// concurrent user edit\n');
  const dirty = run('publish-site', ...args, '--no-push');
  assert.notEqual(dirty.status, 0);
  assert.match(dirty.stderr, /未提交修改/);
  fs.writeFileSync(build, buildText);

  const failed = spawnSync(process.execPath, [path.join(scripts, 'publish-site.mjs'), ...args, '--no-push',
    '--force-csdn', 'model-arch'], { cwd: repo, encoding: 'utf8', env: { ...process.env, TEST_INTERVIEW_ROLLBACK: '1' } });
  assert.notEqual(failed.status, 0);
  assert.match(failed.stderr, /fixture\.test\.cjs/);
  assert.equal(git('rev-parse', 'HEAD'), baseline);
  assert.equal(git('diff', '--cached', '--name-only'), 'other.txt');
  assert.equal(fs.readFileSync(build, 'utf8'), buildText);
  assert.match(fs.readFileSync(worker, 'utf8'), /zhiqi-study-v15/);
  assert.ok(!fs.existsSync(path.join(batch, 'publish-manifest.json')));
  assert.ok(!fs.existsSync(path.join(root, course, 'figures', asset)));
  assert.ok(!fs.existsSync(path.join(batch, 'csdn-drafts')));

  successful(run('publish-site', ...args, '--no-push', '--force-csdn', 'model-arch'));
  assert.notEqual(git('rev-parse', 'HEAD'), baseline);
  assert.equal(git('diff', '--cached', '--name-only'), 'other.txt');
  assert.doesNotMatch(git('show', '--format=', '--name-only', 'HEAD'), /other\.txt/);
  assert.match(fs.readFileSync(build, 'utf8'), /interview-10/);
  assert.match(fs.readFileSync(worker, 'utf8'), /zhiqi-study-v16/);
  assert.equal(decode(path.join(batch, 'publish-manifest.json')).csdnDrafts[0].status, 'pending');
});

test('the self-contained batch template passes validation', toolsTest, t => {
  const { root } = fixture(t);
  const sample = temp(t);
  fs.copyFileSync(path.join(skill, 'references/batch-template.md'), path.join(sample, 'batch.md'));
  successful(run('validate-batch', '--repo', root, '--batch', sample));
});

test('image headers reject embedded EXIF or XMP', async () => {
  const { imageSize } = await import(path.join(skill, 'tools/figures.mjs'));
  assert.throws(() => imageSize(png(2560, 1440, true), asset), /PNG eXIf.*attention-example/);
  const jpegPrefix = Buffer.from('ffd8ffc0000b0805a00a0001011100', 'hex');
  const jpegEnd = Buffer.from('ffd9', 'hex');
  assert.deepEqual(imageSize(Buffer.concat([jpegPrefix, jpegEnd]), 'photo.jpg'), [2560, 1440]);
  const jpegExif = Buffer.from('ffe10008457869660000', 'hex');
  assert.throws(() => imageSize(Buffer.concat([jpegPrefix, jpegExif, jpegEnd]), 'photo.jpeg'), /JPEG APP1.*photo/);
  const webp = Buffer.from('524946462400000057454250565038580a00000000000000ff09009f05004558494606000000457869660000', 'hex');
  assert.throws(() => imageSize(webp, 'photo.webp'), /WebP EXIF.*photo/);
});

test('the repository lock reclaims a dead owner and keeps a live lock', async t => {
  const { withLock } = await import(path.join(skill, 'tools/io.mjs'));
  const root = temp(t);
  const key = createHash('sha256').update(root).digest('hex');
  const lock = path.join(os.tmpdir(), `interview-updater-${key}.lock`);
  t.after(() => fs.rmSync(lock, { recursive: true, force: true }));
  const pid = Number(execFileSync(process.execPath, ['-p', 'process.pid'], { encoding: 'utf8' }));

  fs.writeFileSync(lock, String(pid));
  assert.equal(withLock(root, () => 1), 1);
  fs.mkdirSync(lock);
  fs.writeFileSync(path.join(lock, `pid-${pid}-abcdef`), '');
  assert.equal(withLock(root, () => {
    assert.throws(() => withLock(root, () => {}), /已有面经写入任务/);
    return 2;
  }), 2);
  assert.ok(!fs.existsSync(lock));
  fs.writeFileSync(lock, String(process.pid));
  assert.throws(() => withLock(root, () => {}), /已有面经写入任务/);
  assert.equal(fs.readFileSync(lock, 'utf8'), String(process.pid));
});

test('CSDN recording is repeatable and the optional commit preserves unrelated work', t => {
  const root = temp(t);
  const batch = path.join(root, updates, 'batches', batchId);
  const configPath = path.join(root, columnMap);
  const manifestPath = path.join(batch, 'publish-manifest.json');
  const title = '算法面试——深度学习模型结构（二）';
  const file = title + '.md';
  const draftPath = 'csdn-drafts/' + file;
  const images = [{ asset }];
  const draft = { track: 'model-arch', serial: 2, title, draftPath, images: images.length, status: 'pending' };
  fs.mkdirSync(path.join(root, course), { recursive: true });
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  fs.mkdirSync(path.join(batch, 'csdn-drafts'), { recursive: true });
  fs.writeFileSync(path.join(root, course, 'course.json'), '{}\n');
  fs.copyFileSync(path.join(repo, columnMap), configPath);
  fs.writeFileSync(path.join(batch, draftPath), '## 缓存\n');
  fs.writeFileSync(path.join(batch, 'csdn-drafts/image-upload-map.json'), JSON.stringify({ drafts: [{ file, images }] }));
  fs.writeFileSync(manifestPath, JSON.stringify({ batchId, appliedAt: '2026-12-11T08:00:00Z', csdnDrafts: [draft], files: [] }, null, 2) + '\n');

  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  git('init', '--quiet', '--initial-branch=main');
  git('config', 'user.name', 'Fixture');
  git('config', 'user.email', 'fixture@example.invalid');
  git('config', 'core.hooksPath', '.git/hooks');
  fs.writeFileSync(path.join(root, 'other.txt'), 'tracked\n');
  git('add', '--', columnMap, updates, 'other.txt');
  git('commit', '--quiet', '-m', 'baseline');
  fs.appendFileSync(path.join(root, 'other.txt'), 'user change\n');
  git('add', '--', 'other.txt');

  const args = ['--repo', root, '--batch', batch, '--track', 'model-arch'];
  const imageMap = path.join(root, 'receipt.json');
  const image = 'https://i-blog.csdnimg.cn/test.png';
  const url = 'https://editor.csdn.net/md/?articleId=123';
  fs.writeFileSync(imageMap, JSON.stringify({ [asset]: 'https://example.invalid/test.png' }));
  const invalid = run('record-csdn-draft', ...args, '--url', url, '--image-map', imageMap);
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /csdnimg\.cn/);
  fs.writeFileSync(imageMap, JSON.stringify({ [asset]: image }));

  const config = decode(configPath);
  const extra = { ...config, extraUserData: true };
  fs.writeFileSync(configPath, JSON.stringify(extra));
  const dirty = run('record-csdn-draft', ...args, '--url', url, '--image-map', imageMap, '--commit');
  assert.notEqual(dirty.status, 0);
  assert.match(dirty.stderr, /其他未提交改动/);
  assert.deepEqual(decode(configPath), extra);
  assert.equal(decode(manifestPath).csdnDrafts[0].status, 'pending');
  fs.copyFileSync(path.join(repo, columnMap), configPath);

  const hook = path.join(root, '.git/hooks/pre-commit');
  fs.writeFileSync(hook, '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  const failed = run('record-csdn-draft', ...args, '--url', url, '--image-map', imageMap, '--commit');
  assert.notEqual(failed.status, 0);
  assert.match(failed.stderr, /git .*commit/);
  assert.deepEqual(decode(configPath), config);
  assert.equal(decode(manifestPath).csdnDrafts[0].status, 'pending');
  assert.ok(!fs.existsSync(path.join(batch, draftPath.replace(/\.md$/, '.image-map.json'))));
  assert.equal(git('diff', '--cached', '--name-only'), 'other.txt');
  fs.unlinkSync(hook);

  successful(run('record-csdn-draft', ...args, '--url', url, '--evidence', '编辑器显示保存成功', '--image-map', imageMap));
  const track = decode(configPath).tracks[0];
  assert.equal(track.nextSerial, 3);
  assert.equal(track.articles.filter(article => article.serial === 2).length, 1);
  const recorded = decode(manifestPath).csdnDrafts[0];
  assert.equal(recorded.status, 'draft');
  assert.equal(recorded.draftUrl, url);
  assert.equal(recorded.columnChecked, true);
  assert.equal(recorded.imagesUploaded, 1);
  assert.deepEqual(decode(path.join(batch, recorded.imageMapPath)), { [asset]: image });
  const before = fs.readFileSync(manifestPath, 'utf8');
  successful(run('record-csdn-draft', ...args, '--commit'));
  const sha = git('rev-parse', 'HEAD');
  assert.deepEqual(new Set(git('show', '--format=', '--name-only', '-z', 'HEAD').split('\0').filter(Boolean)), new Set([
    columnMap, path.relative(root, manifestPath), path.relative(root, path.join(batch, recorded.imageMapPath)),
  ]));
  assert.equal(git('diff', '--cached', '--name-only'), 'other.txt');
  successful(run('record-csdn-draft', ...args, '--commit'));
  assert.equal(git('rev-parse', 'HEAD'), sha);
  assert.equal(fs.readFileSync(manifestPath, 'utf8'), before);
  assert.notEqual(run('record-csdn-draft', ...args, '--url', 'https://editor.csdn.net/md/?articleId=999').status, 0);
});

test('sync-skill links all three homes and preserves an occupied real directory', t => {
  const home = temp(t);
  const targets = ['.agents/skills', '.gemini/config/skills', '.codex/skills']
    .map(directory => path.join(home, directory, 'interview-updater'));
  const sync = () => spawnSync('bash', [path.join(scripts, 'sync-skill.sh')], {
    env: { ...process.env, HOME: home }, encoding: 'utf8',
  });
  fs.mkdirSync(targets[1], { recursive: true });
  assert.notEqual(sync().status, 0);
  assert.ok(!fs.existsSync(targets[0]));
  fs.rmdirSync(targets[1]);
  successful(sync());
  successful(sync());
  for (const target of targets) {
    assert.ok(fs.lstatSync(target).isSymbolicLink());
    assert.equal(fs.realpathSync(target), fs.realpathSync(skill));
    fs.accessSync(path.join(target, 'SKILL.md'), fs.constants.R_OK);
  }
});
