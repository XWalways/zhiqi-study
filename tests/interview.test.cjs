'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const course = require('../courses/computer/interview/course.json');
const coverage = require('../courses/computer/interview/source-coverage.json');

const dist = path.join(__dirname, '..', 'dist');
const route = course.route;
const sourceFigures = path.join(__dirname, '..', 'courses', route, 'figures');
const read = file => fs.readFileSync(path.join(dist, file), 'utf8');
const payload = html => JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
const chapterPages = () => course.chapters.map(({ id }) => payload(read(`${route}/${id}.html`)));

test('面经 is discoverable and every knowledge point has a unique chapter link', () => {
  assert.ok(payload(read('computer/index.html')).domain.courses.includes(route));
  assert.ok(payload(read('index.html')).site.courses.some(entry => entry.route === route));
  assert.deepEqual(payload(read(`${route}/index.html`)).course.chapters, course.chapters);
  assert.equal(course.chapters.length, 12);

  const topics = new Map();
  for (const { course: publishedCourse, chapter, lessons, questions } of chapterPages()) {
    assert.equal(publishedCourse.readingOnly, true);
    assert.deepEqual(questions, []);
    assert.deepEqual(lessons.mindmap.map(branch => branch.target), lessons.sections.map(section => section.id));
    for (const section of lessons.sections) {
      assert.ok(section.title && section.summary && section.bodyHtml, section.id);
      assert.ok(!topics.has(section.id), section.id);
      topics.set(section.id, chapter.id);
      assert.doesNotMatch(section.bodyHtml, /blog\.csdn\.net|CC BY-SA|wwxxalways|<script\b|<iframe\b/i);
    }
  }
  for (const { lessons } of chapterPages()) {
    for (const section of lessons.sections) {
      for (const [, chapterId, topic] of section.bodyHtml.matchAll(/href="\.\/([0-9]{2})\.html#([a-z0-9-]+)"/g)) {
        assert.equal(topics.get(topic), chapterId, `${section.id} → ${topic}`);
      }
    }
  }
  const sources = [...coverage.local.topics, ...coverage.blog.flatMap(article => article.topics)];
  assert.ok(sources.every(({ topic }) => topics.has(topic)));
  assert.equal(coverage.local.topics.length, 163);
  assert.equal(coverage.blog.flatMap(article => article.topics).length, 130);
  assert.ok(!fs.existsSync(path.join(dist, route, 'source-coverage.json')));
});

test('all interview diagrams ship with exact local filenames, captions, and accessible image links', () => {
  const images = new Map();
  for (const { lessons } of chapterPages()) {
    for (const { id, bodyHtml } of lessons.sections) {
      images.set(id, [...bodyHtml.matchAll(/<img src="\.\/figures\/([a-z0-9-]+\.(?:png|jpeg|jpg|webp|gif))" alt="[^"]+" loading="lazy"[^>]*><\/a><figcaption>[^<]+<\/figcaption>/g)]
        .map(match => match[1]));
      assert.equal((bodyHtml.match(/<img /g) || []).length, images.get(id).length, id);
      for (const asset of images.get(id)) assert.ok(bodyHtml.includes(`href="./figures/${asset}"`), asset);
    }
  }
  assert.equal(coverage.figures.local.length, 61);
  assert.equal(coverage.figures.blog.length, 61);
  const publishedFigures = Object.entries(coverage.figures)
    .filter(([group]) => group !== 'jianshu').flatMap(([, figures]) => figures);
  for (const source of publishedFigures) {
    assert.ok(images.get(source.topic)?.includes(source.asset), source.asset);
  }
  const files = new Set(fs.readdirSync(path.join(dist, route, 'figures')));
  const referenced = new Set([...images.values()].flat());
  assert.deepEqual(files, referenced);
  assert.deepEqual(images.get('mtcnn'), ['mtcnn-p-net.png', 'mtcnn-r-net.png', 'mtcnn-o-net.png']);
  assert.ok(referenced.has('bisenet-v2.png') && referenced.has('rep-conv.png'));
});

test('interview content publishes math, labeled code, and checked technical corrections', () => {
  const topics = new Map(chapterPages().flatMap(({ lessons }) => lessons.sections.map(section => [section.id, section.bodyHtml])));
  assert.match(topics.get('monte-carlo-pi'), /<annotation[^>]*>\\widehat/);
  assert.match(topics.get('monte-carlo-pi'), /4 \* hits \/ samples/);
  assert.match(topics.get('data-models'), /LP64[\s\S]*LLP64[\s\S]*<pre><code class="language-cpp">/);
  assert.match(topics.get('gil'), /CPython 从 3\.13 起/);
  assert.match(topics.get('ddpm-ddim'), /<math[\s\S]*eta=0/);
  assert.match(topics.get('count-userspace'), /<pre><code class="language-bash">/);
  assert.match(topics.get('self-attention'), /<pre><code class="language-text">/);
  assert.match(topics.get('stable-softmax'), /<pre><code class="language-python">/);
  assert.ok(topics.has('data-leakage') && topics.has('ddp-debugging') && topics.has('latency-throughput'));
  for (const [id, html] of topics) {
    assert.doesNotMatch(html, /<pre>(?!<code class="language-)/, id);
  }
});

test('interview index matches shared CS course layout and chapter reading enhancements ship cleanly', () => {
  const indexPayload = payload(read(`${route}/index.html`));
  assert.deepEqual(Object.keys(indexPayload).sort(), ['course', 'site']);
  const styles = read('assets/styles.css');
  for (const selector of [
    '.interview-tldr',
    '.interview-equation',
    '.interview-figure',
    '.interview-related',
    '.interview-callout',
    '.interview-chapter-nav',
    '.chapter-mindmap.is-flat-grid',
    '.tok-keyword',
  ]) {
    assert.ok(styles.includes(selector), `missing CSS selector: ${selector}`);
  }
  const app = read('assets/app.js');
  for (const fn of ['enhanceInterviewBody', 'highlightCode']) {
    assert.ok(app.includes(`function ${fn}`), `missing runtime helper: ${fn}`);
  }
});

test('interview chapters contain no empty stubs and ship supplemental topics and diagrams', () => {
  const sections = new Map(chapterPages().flatMap(({ lessons }) => lessons.sections.map(s => [s.id, s])));
  for (const [id, section] of sections) {
    const plain = section.bodyHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    assert.ok(plain.length >= 100 && section.bodyHtml.trim() !== '<hr>', `stub or empty answer: ${id}`);
  }
  for (const id of [
    'cpp-storage', 'cpp-oop', 'cpp-constructor-destructor', 'cpp-smart-pointers',
    'cpp-const', 'cpp-libraries', 'cpp-macros-const',
    'sorting-algorithms', 'massive-data-processing', 'generative-vs-discriminative',
    'special-convolutions', 'cnn-attention', 'face-detection-recognition',
    'conditional-diffusion-control', 'diffusion-personalization', 'video-diffusion-dit',
    'risk-minimization', 'entropy-kl-divergence', 'model-compression',
    'os-scheduling-modes', 'calculus-optimization-math', 'probability-distributions',
  ]) {
    assert.ok(sections.has(id), `missing section: ${id}`);
  }
  const figFiles = new Set(fs.readdirSync(path.join(dist, route, 'figures')));
  for (const fig of [
    'binary-heap-tree.png', 'svm-margin.png', 'pca-vs-lda.png',
    'activation-sigmoid.png', 'activation-tanh.png', 'activation-relu.png',
    'activation-leaky-relu.png', 'activation-elu.png', 'activation-gelu.png',
    'activation-swish.png', 'activation-mish.png',
    'dilated-transposed-conv.png', 'resnet-densenet-bottleneck.png', 'senet-cbam-attention.png',
    'pre-vs-post-ln.png', 'lora-architecture.png', 'iou-losses-diagram.png',
    'diffusion-cfg-controlnet.png', 'l1-l2-regularization.png', 'normalization-cubes.png',
    'roc-vs-pr-imbalance.png', 'kv-cache-flow.png', 'tcp-handshake-wave.png',
  ]) {
    assert.ok(figFiles.has(fig), `missing generated figure: ${fig}`);
    const buf = fs.readFileSync(path.join(dist, route, 'figures', fig));
    assert.ok(buf.readUInt32BE(16) >= 3840, `expected 4K width (>=3840) for ${fig}`);
  }
});

test('attachment review resolves to existing lesson anchors and remains internal to the build', () => {
  const { files, entries } = coverage.attachmentReview;
  const byId = new Map(files.map(file => [file.id, file]));
  assert.equal(byId.size, 15);
  assert.equal(files.filter(file => file.duplicateOf).length, 2);
  for (const file of files) {
    if (file.duplicateOf) {
      const original = byId.get(file.duplicateOf);
      assert.ok(original && original !== file && !original.duplicateOf, file.file);
    } else {
      assert.ok(entries.some(entry => entry.input === file.id), file.file);
    }
  }

  const pages = chapterPages();
  const lessonLocations = new Map(pages.flatMap(({ chapter, lessons }) =>
    lessons.sections.map(section => [section.id, chapter.id])));
  for (const { input, location, status, targets } of entries) {
    assert.ok(byId.has(input) && location && targets.length);
    assert.ok(['added', 'merged', 'covered'].includes(status));
    for (const { chapter, topic } of targets) {
      assert.equal(lessonLocations.get(topic), chapter, `${input} → ${topic}`);
    }
  }

  for (const { chapter } of pages) {
    const html = read(`${route}/${chapter.id}.html`);
    assert.ok(!html.includes('"attachmentReview"'));
    for (const { file } of files) assert.ok(!html.includes(file), file);
  }
});

test('supplemental interview lessons use the existing reading elements and cross-course links', () => {
  const topics = new Map(chapterPages().flatMap(({ lessons }) =>
    lessons.sections.map(section => [section.id, section.bodyHtml])));
  assert.match(topics.get('grouped-query-attention'), /<math[\s\S]*gqa-kv-head-sharing\.png|gqa-kv-head-sharing\.png[\s\S]*<math/);
  assert.match(topics.get('multitask-partial-labels'), /multitask-observed-labels\.png/);
  assert.match(topics.get('paged-kv-serving'), /paged-kv-block-table\.png/);
  assert.match(topics.get('rmsnorm'), /<pre><code class="language-python">/);
  assert.match(topics.get('cpp-translation-linkage'), /<pre><code class="language-cpp">/);
  assert.match(topics.get('lora'), /<h5[^>]*>面试追问 · LoRA 放在哪些层/);
  assert.match(topics.get('detection-metrics'), /def binary_auc\(/);

  for (const [id, html] of topics) {
    const subsectionIds = Array.from(html.matchAll(/\sid="([^"]+)"/g), match => match[1]);
    assert.equal(new Set(subsectionIds).size, subsectionIds.length, id);
    for (const [, courseRoute, chapter] of html.matchAll(/href="\.\.\/([a-z0-9-]+)\/([0-9]{2})\.html"/g)) {
      assert.ok(fs.existsSync(path.join(dist, 'computer', courseRoute, `${chapter}.html`)), id);
    }
  }
});

test('all seven Jianshu notes render their derivations without publishing full-page scans', () => {
  const expected = {
    50308001: ['03/backpropagation', 3],
    50315979: ['07/optimizers', 5],
    50451552: ['03/depthwise-convolution', 2, '03/inception', 9],
    50743458: ['04/lstm-gru', 4],
    50875473: ['02/pca', 4],
    50826031: ['02/svm', 7],
    50937529: ['07/detection-metrics', 7],
  };
  const pages = chapterPages();
  const lessons = new Map(pages.flatMap(({ chapter, lessons }) =>
    lessons.sections.map(section => [`${chapter.id}/${section.id}`, section.bodyHtml])));
  assert.deepEqual(coverage.jianshu.map(article => article.note).sort(), Object.keys(expected).sort());
  assert.equal(coverage.figures.jianshu.length, 41);

  for (const { note, pages, targets } of coverage.jianshu) {
    assert.deepEqual(targets.flatMap(({ chapter, topic, pages: [first, last] }) =>
      [`${chapter}/${topic}`, last - first + 1]), expected[note]);
    const scans = coverage.figures.jianshu.filter(scan => scan.note === note);
    assert.deepEqual(scans.map(scan => scan.page), Array.from({ length: pages }, (_, i) => i + 1));
    for (const { chapter, topic, pages: [first, last] } of targets) {
      const body = lessons.get(`${chapter}/${topic}`);
      assert.match(body, /<math[\s\S]*<annotation encoding="application\/x-tex">/, topic);
      const assigned = scans.slice(first - 1, last);
      for (const { asset, sha256, topic: assignedTopic } of assigned) {
        assert.equal(assignedTopic, topic);
        assert.ok(!fs.existsSync(path.join(dist, route, 'figures', asset)), asset);
        const file = fs.readFileSync(path.join(sourceFigures, asset));
        assert.equal(file.toString('ascii', 8, 12), 'WEBP', asset);
        assert.equal(createHash('sha256').update(file).digest('hex'), sha256, asset);
      }
    }
  }
  assert.match(lessons.get('07/detection-metrics'), /101 个召回点[\s\S]*COCO AP50/);
  assert.match(lessons.get('07/optimizers'), /1-\\beta_1\^t/);
  for (const { chapter } of pages) {
    assert.doesNotMatch(read(`${route}/${chapter.id}.html`), /https?:\/\/[^/" ]*jianshu\.|interview-source-scans|手写原稿 ·|\.\/figures\/jianshu-/i);
  }
  const derivations = {
    '02/svd': [String.raw`BQ=Q\Lambda`, String.raw`\lVert Av_i\rVert_2^2`, String.raw`(UU^\top)A(VV^\top)`],
    '02/pca': [String.raw`\operatorname{diag}(I_k,0)`, String.raw`(\Sigma_X\Sigma_X^\top)`,
      String.raw`\sum_{j=1}^k(1-q_j)`, String.raw`\frac1m\sum_{i=1}^m a_{ji}^2`],
    '02/svm': [String.raw`\nabla h(x_0)^\top\Delta x`, String.raw`\inf_{w,b}L`,
      String.raw`\frac{\gamma}{\lVert w\rVert_2}`, String.raw`\lVert w-s\rVert_2^2`],
    '03/backpropagation': [String.raw`\frac{\partial z_k^{l+1}}{\partial a_j^l}`,
      String.raw`-y(1-a)+(1-y)a`, String.raw`\sum_{i=1}^{5}W_{ji}^3 a_i^2`],
    '03/depthwise-convolution': [String.raw`Y^{\rm sep}_{ij,n}`, String.raw`\frac{D_K^2+N}{D_K^2N}`],
    '03/inception': [String.raw`nC_b(C_{\rm in}+C_{\rm out})`, String.raw`P_{1\times1}`,
      String.raw`D_{\rm out}`],
    '04/lstm-gru': [String.raw`U_i h_{t-1}+b_i`, String.raw`\bigodot_{j=t-k+1}^{t}z_j`,
      String.raw`(f_t\odot f_{t-1})\odot c_{t-2}`, String.raw`(\tilde h_t-h_{t-1})`],
    '07/optimizers': [String.raw`\tilde\theta_t`, String.raw`\sum_{i=1}^{t}\beta^{t-i}`,
      String.raw`G_t-\beta G_t`, String.raw`\rho^2s_{t-2}`],
    '07/detection-metrics': [String.raw`p_{\rm int}(r)=\begin{cases}`, String.raw`AP_{c,\tau}^{101}`,
      String.raw`\max(3/6,3/7,3/8,4/9,5/10)`, String.raw`(5/7-4/7)\cdot\tfrac12`],
  };
  for (const [topic, expectedSteps] of Object.entries(derivations)) {
    const formulaTex = Array.from(lessons.get(topic).matchAll(
      /<annotation encoding="application\/x-tex">([\s\S]*?)<\/annotation>/g), match => match[1]);
    for (const step of expectedSteps) {
      assert.ok(formulaTex.some(tex => tex.includes(step)), `${topic}: ${step}`);
    }
  }
});

test('all extracted diagrams still appear inline with their explanations', () => {
  const bodies = new Map(chapterPages().flatMap(({ lessons }) =>
    lessons.sections.map(section => [section.id, section.bodyHtml])));
  const originals = new Map(coverage.figures.jianshu.map(scan => [scan.asset, scan.topic]));
  const byTopic = new Map();
  for (const { asset, parent, topic, region } of coverage.figures.jianshuCrops) {
    assert.equal(originals.get(parent), topic, asset);
    const body = bodies.get(topic);
    assert.ok(body.includes(`src="./figures/${asset}"`), asset);
    assert.ok(body.includes(`width="${region.width}" height="${region.height}"`), asset);
    assert.ok(region.x >= 0 && region.y >= 0 && region.width > 0 && region.height > 0, asset);
    byTopic.set(topic, (byTopic.get(topic) || 0) + 1);
  }
  assert.deepEqual(Object.fromEntries(byTopic), {
    backpropagation: 1,
    'depthwise-convolution': 3,
    inception: 15,
    'detection-metrics': 2,
    'lstm-gru': 2,
    optimizers: 2,
    svm: 2,
  });
});

test('both image-generation articles publish their sections, original figures, formulas, and code', () => {
  const chapter = chapterPages().find(page => page.chapter.id === '06');
  const lessons = new Map(chapter.lessons.sections.map(section => [section.id, section.bodyHtml]));
  const figures = coverage.figures.generationBlog;
  assert.equal(figures.length, 35);
  assert.equal(new Set(figures.map(figure => figure.asset)).size, figures.length);
  const imported = new Map();

  for (const article of coverage.generationBlog) {
    const totals = article.sections.reduce((counts, section) => {
      for (const key of Object.keys(counts)) counts[key] += section[key];
      assert.ok(lessons.has(section.topic), section.heading);
      const topic = imported.get(section.topic) ?? { formulas: 0, codeBlocks: 0 };
      topic.formulas += section.formulas;
      topic.codeBlocks += section.codeBlocks;
      imported.set(section.topic, topic);
      return counts;
    }, { images: 0, formulas: 0, codeBlocks: 0 });
    assert.equal(totals.images, figures.filter(figure => figure.article === article.article).length);
    assert.deepEqual(totals, {
      148661083: { images: 12, formulas: 144, codeBlocks: 17 },
      148582827: { images: 23, formulas: 57, codeBlocks: 8 },
    }[article.article]);
  }
  assert.deepEqual(coverage.generationBlog.map(article => article.article).sort(), ['148582827', '148661083']);
  for (const [topic, { formulas, codeBlocks }] of imported) {
    const html = lessons.get(topic);
    assert.ok((html.match(/<math\b/g) || []).length >= formulas, topic);
    assert.ok((html.match(/<pre><code class="language-/g) || []).length >= codeBlocks, topic);
  }
  for (const { asset, sha256, topic } of figures) {
    assert.ok(lessons.get(topic).includes(`src="./figures/${asset}"`), asset);
    const file = fs.readFileSync(path.join(dist, route, 'figures', asset));
    assert.equal(createHash('sha256').update(file).digest('hex'), sha256, asset);
  }
  assert.match(lessons.get('consistency-models'), /概率流 ODE[\s\S]*\\tfrac12 g\(t\)\^2/);
  assert.match(lessons.get('gan-objective'), /2\\operatorname\{JS\}/);
  assert.match(lessons.get('flux-flow'), /latent_batch = torch\.cat/);
  assert.doesNotMatch(read(`${route}/06.html`), /i-blog\.csdnimg\.cn|blog\.csdn\.net/);
});

test('communityBatches entries and figures resolve cleanly and remain internal', () => {
  const batches = coverage.communityBatches ?? [];
  assert.ok(Array.isArray(batches));
  if (!batches.length) return;

  const topics = new Map(chapterPages().flatMap(({ chapter, lessons }) =>
    lessons.sections.map(section => [section.id, { chapter: chapter.id, body: section.bodyHtml }])));
  const sourceUrls = new Set();
  for (const batch of batches) {
    for (const { chapter, topic, sources } of batch.entries) {
      assert.equal(topics.get(topic)?.chapter, chapter, `${batch.batchId}: ${chapter}/${topic}`);
      for (const { url } of sources) sourceUrls.add(url);
    }
    for (const { topic, asset, originType, width, height } of batch.figures) {
      const body = topics.get(topic)?.body;
      assert.ok(body, topic);
      const image = [...body.matchAll(/<img src="\.\/figures\/([^"]+)"[^>]* width="(\d+)" height="(\d+)">/g)]
        .find(match => match[1] === asset);
      assert.deepEqual(image?.slice(2), [String(width), String(height)], `${topic}: ${asset}`);
      if (originType === 'generated') assert.ok(width >= 2560, asset);
    }
  }
  for (const file of fs.readdirSync(dist, { recursive: true }).filter(name => name.endsWith('.html'))) {
    const html = read(file);
    assert.ok(!html.includes('communityBatches'), file);
    for (const url of sourceUrls) {
      assert.ok(!html.includes(url) && !html.includes(url.replaceAll('&', '&amp;')), `${file}: ${url}`);
    }
  }
});
