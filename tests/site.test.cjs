'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const quiz = require('../src/quiz.js');

test('chapter tests put every test question under its lesson topic in teaching order', () => {
  const readChapter = file => JSON.parse(
    fs.readFileSync(path.join(dist, file), 'utf8')
      .match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]
  );
  const { site } = readChapter('index.html');
  for (const course of site.courses) {
    for (const chapter of course.chapters.filter(chapter => chapter.ready)) {
      const file = `${course.route}/${chapter.id}.html`;
      const { lessons, questions } = readChapter(file);
      const testQuestions = questions.filter(question => question.type !== 'discussion');
      const expected = lessons.sections.map(({ id, title }) => ({
        id,
        title,
        items: testQuestions.filter(question => question.conceptId === id),
      })).filter(group => group.items.length);
      const actual = quiz.groupTestQuestions(questions, lessons.sections);
      assert.deepEqual(actual, expected, file);
      assert.equal(actual.flatMap(group => group.items).length, testQuestions.length, file);
    }
  }
});

test('dist contains multi-discipline structure, PWA files, and zero duplicate offline HTML', () => {
  for (const required of [
    'index.html',
    'manifest.webmanifest',
    'sw.js',
    '.nojekyll',
    'assets/styles.css',
    'assets/app.js',
    'assets/quiz.js',
    'economy/index.html',
    'finance/index.html',
    'insurance/index.html',
    'computer/index.html',
    'computer/security/index.html',
    'computer/database/index.html',
    'computer/network/index.html',
  ]) {
    assert.ok(fs.existsSync(path.join(dist, required)), `Missing ${required}`);
  }
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
  const allFiles = walk(dist);
  assert.equal(allFiles.some(f => f.includes('-离线学习.html')), false, 'No duplicate offline HTML should exist');
});

test('the service worker caches a chapter opened before it gained control', async () => {
  const scope = 'https://example.test/study/';
  const chapter = scope + 'computer/organization/01.html';
  const assets = ['assets/app.js', 'assets/quiz.js', 'assets/styles.css']
    .map(path => scope + path + '?v=organization-test');
  const handlers = new Map();
  const cached = [];
  vm.runInNewContext(fs.readFileSync(path.join(dist, 'sw.js'), 'utf8'), {
    self: {
      registration: { scope },
      addEventListener(type, handler) { handlers.set(type, handler); },
    },
    caches: {
      async open() { return { async add(url) { cached.push(url); } }; },
    },
  });
  let caching;
  handlers.get('message')({
    source: { url: chapter + '#worked-amdahl' },
    data: { type: 'cache-first-chapter', assets: [...assets, assets[0], 'https://other.test/image.svg'] },
    waitUntil(promise) { caching = promise; },
  });
  assert.ok(caching);
  await caching;
  assert.deepEqual(cached, [chapter, ...assets]);
});

test('all 31 migrated chapters exist in economy/finance/insurance with 41 visuals and valid legacy redirects', () => {
  const expectedCounts = { economy: 17, finance: 8, insurance: 6 };
  let totalVisuals = 0;
  let legacyIndex = 1;
  for (const [route, count] of Object.entries(expectedCounts)) {
    for (let i = 1; i <= count; i++) {
      const id = String(i).padStart(2, '0');
      const file = path.join(dist, route, `${id}.html`);
      assert.ok(fs.existsSync(file), `Missing ${route}/${id}.html`);
      const html = fs.readFileSync(file, 'utf8');
      const data = JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
      assert.ok((data.chapter.visuals || []).length >= 1, `${route}/${id} should have at least 1 visual`);
      totalVisuals += data.chapter.visuals.length;
      const legacyFile = path.join(dist, `chapter${String(legacyIndex).padStart(2, '0')}.html`);
      assert.ok(fs.existsSync(legacyFile), `Missing legacy redirect chapter${String(legacyIndex).padStart(2, '0')}.html`);
      assert.ok(fs.readFileSync(legacyFile, 'utf8').includes(`${route}/${id}.html`));
      legacyIndex++;
    }
  }
  assert.equal(totalVisuals, 41);
});

test('computer/security builds 26 grouped chapters and preserves the previous question bank', () => {
  const coverage = require('../courses/computer/security/source-coverage.json');
  const course = require('../courses/computer/security/course.json');
  const chapterIds = Array.from({ length: 26 }, (_, i) => String(i + 1).padStart(2, '0'));
  assert.deepEqual(course.chapters.map(chapter => chapter.id), chapterIds);
  assert.equal(course.chapterGroups.length, 5);
  assert.deepEqual(course.chapterGroups.flatMap(group => group.chapters), chapterIds);
  assert.ok(course.recordNamespace && course.recordNamespace !== course.route);
  const concepts = new Map();
  const allConcepts = new Set();
  const crossLinks = [];
  const pdfPages = new Map(coverage.pdfs.map(pdf => [pdf.chapter ?? pdf.title, pdf.pages]));
  const ids = new Set();
  const exams = new Set();
  const visuals = new Set();
  let totalVisuals = 0;
  let choices = 0;
  let cases = 0;
  let casePrompts = 0;
  for (const id of chapterIds) {
    const file = path.join(dist, 'computer/security', `${id}.html`);
    assert.ok(fs.existsSync(file), `Missing computer/security/${id}.html`);
    const html = fs.readFileSync(file, 'utf8');
    const data = JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
    assert.equal(data.chapter.number, Number(id));
    assert.equal(data.chapter.title, coverage.pdfs.find(pdf => pdf.chapter === Number(id)).title.replace(/^第\d+章\s*/, ''));
    const originalQuestions = require(`../courses/computer/security/chapters/${id}-questions.json`);
    assert.equal(data.questions.length, originalQuestions.length);
    assert.ok((data.chapter.visuals || []).length >= 1, `computer/security/${id} should have at least 1 visual`);
    assert.ok(html.includes('assets/visuals/security-visuals.js'), `computer/security/${id} should load security-visuals.js`);
    assert.doesNotMatch(html, /历年真题|\d{4}\s*年\s*第\s*\d+\s*题/);
    totalVisuals += data.chapter.visuals.length;
    const sectionIds = new Set(data.lessons.sections.map(section => section.id));
    concepts.set(id, sectionIds);
    for (const visual of data.chapter.visuals) {
      assert.ok(sectionIds.has(visual.sectionId));
      visuals.add(visual.type);
    }
    for (const section of sectionIds) {
      assert.ok(!allConcepts.has(section), section);
      allConcepts.add(section);
    }
    const mapTargets = new Set();
    function checkMapNodes(nodes, depth) {
      assert.ok(nodes.length > 0, `chapter ${id} has an empty map branch`);
      for (const node of nodes) {
        assert.ok(node.label?.trim(), `chapter ${id} has an unlabeled map node`);
        assert.ok(sectionIds.has(node.target), `chapter ${id}: ${node.label} has invalid target ${node.target}`);
        mapTargets.add(node.target);
        if (node.children?.length) checkMapNodes(node.children, depth + 1);
        else assert.ok(depth >= 3, `chapter ${id}: ${node.label} needs a specific study point`);
      }
    }
    checkMapNodes(data.lessons.mindmap, 1);
    assert.deepEqual(mapTargets, sectionIds, `chapter ${id} should link every lesson from the map`);
    for (const section of data.lessons.sections) {
      assert.match(section.bodyHtml, /<h4>/, section.id);
      assert.ok(section.keyTakeaway && section.example && section.pitfall, section.id);
      crossLinks.push(...section.bodyHtml.matchAll(/href="\.\/(\d{2})\.html#([\w-]+)"/g));
    }
    for (const [index, question] of data.questions.entries()) {
      assert.ok(!ids.has(question.id), question.id);
      assert.ok(sectionIds.has(question.conceptId), question.id);
      assert.equal(question.number, index + 1);
      ids.add(question.id);
      if (quiz.isScored(question)) assert.ok(quiz.grade(question, question.answer), question.id);
      const originalSource = originalQuestions[index].source;
      assert.equal(question.id, originalQuestions[index].id);
      assert.equal(question.source?.date, undefined);
      assert.equal(question.source?.number, undefined);
      assert.equal(question.source?.url, undefined);
      if (originalSource) {
        exams.add(question.id.split('-')[1]);
        assert.match(originalSource.date, /^\d{4}-\d{2}$/);
        assert.match(originalSource.number, /^\d+(?:-\d+)?$/);
        assert.match(originalSource.url, /^https:\/\/www\.ruankaoba\.com\/paper\/paperId\/[a-f\d]+\/chiefId\/[a-f\d]+$/);
        if (/^(?:课程教材与本节|《信息安全工程师 .*试题分析与解答》)/.test(originalSource.basis)) {
          assert.equal(question.source, undefined);
        } else if (originalSource.basisUrl && !/ruankaoba\.com/i.test(originalSource.basisUrl)) {
          assert.equal(question.source.basisUrl, originalSource.basisUrl);
          if (/\d{4}\s*年\s*第\s*\d+\s*题/.test(originalSource.basis)) {
            assert.equal(question.source.basis, '公开题解');
          }
        }
        if (question.type === 'case') {
          cases++;
          casePrompts += question.prompts.length;
          assert.ok(question.explanationSupplement, question.id);
        } else {
          choices++;
          assert.ok(quiz.hasChoices(question), question.id);
          assert.ok(Object.values(question.options).every(option => option.trim()), question.id);
          assert.equal(new Set(Object.values(question.options)).size, 4, question.id);
          assert.ok(!question.stem.includes('题干与选项可在原题查看'), question.id);
          assert.ok(quiz.isScored(question), question.id);
          assert.ok(question.explanationSupplement.trim(), question.id);
        }
      }
    }
  }
  assert.equal(totalVisuals, 34);
  assert.equal(visuals.size, totalVisuals);
  for (const [, chapter, anchor] of crossLinks) assert.ok(concepts.get(chapter)?.has(anchor), anchor);
  assert.equal(ids.size, 668);
  // Check the identities of all questions in the pre-split bank.
  assert.equal(createHash('sha256').update(JSON.stringify([...ids].sort())).digest('hex'),
    '6a0ba8af9877f6a5db2b61653706de6e36138dc20feb0f9b70b0ba9d11c22751');
  assert.equal(coverage.sections.filter(section => section.flag).length, 203);
  assert.equal(coverage.pdfs.length, 27);
  assert.equal(exams.size, 523);
  assert.deepEqual(exams, new Set(coverage.sections.flatMap(section => section.examIds)));
  assert.equal(choices, 517);
  assert.equal(cases, 34);
  assert.equal(casePrompts, 147);
  for (const section of coverage.sections) {
    assert.ok(concepts.get(section.chapter)?.has(section.conceptId), section.topic);
  }
  const coveredConcepts = new Set();
  const referencedPdfs = new Set();
  for (const ref of coverage.lessonReferences) {
    assert.ok(concepts.get(ref.chapter)?.has(ref.conceptId), ref.conceptId);
    assert.ok(!coveredConcepts.has(ref.conceptId), ref.conceptId);
    coveredConcepts.add(ref.conceptId);
    for (const entry of coverage.sections.filter(section => section.conceptId === ref.conceptId)) {
      assert.ok(ref.textbook.includes(entry.topic), entry.topic);
    }
    assert.ok(ref.pdf.length, ref.conceptId);
    for (const pdf of ref.pdf) {
      const key = pdf.chapter ?? pdf.title;
      const pageCount = pdfPages.get(key);
      assert.ok(pageCount, `Unknown PDF in ${ref.conceptId}: ${key}`);
      referencedPdfs.add(key);
      for (const range of pdf.pages.split(',')) {
        assert.match(range, /^\d+(?:–\d+)?$/);
        const [start, end = start] = range.split('–').map(Number);
        assert.ok(start >= 1 && start <= end && end <= pageCount, `${ref.conceptId}: ${range}`);
      }
    }
  }
  assert.deepEqual(coveredConcepts, new Set([...concepts.values()].flatMap(ids => [...ids])));
  assert.deepEqual(referencedPdfs, new Set(pdfPages.keys()));
});

test('computer/database publishes nine chapters with linked lessons and a source-traceable choice bank', () => {
  const databasePath = path.join(root, 'courses', 'computer', 'database');
  const { chapters: indexed } = require(path.join(databasePath, 'source-coverage.json'));
  const course = require(path.join(databasePath, 'course.json'));
  const loadChapter = id => {
    const file = path.join(dist, 'computer', 'database', `${id}.html`);
    const html = fs.readFileSync(file, 'utf8');
    return { html, data: JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]) };
  };
  assert.equal(course.title, '数据库系统');
  assert.equal(loadChapter('index').data.course.title, course.title);
  assert.equal(course.chapterGroups.length, 3);
  assert.deepEqual(course.chapterGroups.flatMap(group => group.chapters), course.chapters.map(chapter => chapter.id));
  assert.deepEqual(indexed.map(chapter => chapter.textbookChapter), [6, 7, 8, 9, 11, 12, 13, 14, 16]);
  assert.deepEqual(course.chapters.map(chapter => chapter.id), indexed.map(chapter => chapter.chapter));
  const sourceQuestions = new Map();
  const seenQuestions = new Set();
  const chapterLessons = new Map();
  const references = [];
  const dbVisualTypes = new Set();
  for (const id of course.chapters.map(chapter => chapter.id)) {
    const { html, data } = loadChapter(id);
    const source = indexed.find(chapter => chapter.chapter === id);
    const ids = new Set(data.lessons.sections.map(section => section.id));
    chapterLessons.set(id, ids);
    assert.ok(data.chapter.ready);
    assert.deepEqual(ids, new Set(Object.values(source.sections)));
    assert.equal(data.questions.length, source.publishedChoices);
    assert.ok((data.chapter.visuals || []).length >= 1, `computer/database/${id} should have at least 1 visual`);
    assert.ok(html.includes('assets/visuals/database-visuals.js'), `computer/database/${id} should load database-visuals.js`);
    for (const visual of data.chapter.visuals) {
      assert.ok(ids.has(visual.sectionId));
      assert.ok(!dbVisualTypes.has(visual.type));
      dbVisualTypes.add(visual.type);
    }
    const mapTargets = [];
    let focusCount = 0;
    const checkMap = (nodes, depth) => {
      assert.ok(nodes.length > 0, `database chapter ${id} has an empty map branch`);
      for (const node of nodes) {
        assert.ok(node.label?.trim(), `database chapter ${id} has an unlabeled map node`);
        assert.ok(ids.has(node.target), node.label);
        assert.doesNotMatch(node.label, /★\s*(?:重点|必考|高频)|【(?:重点|核心|易错|注意)】/, node.label);
        mapTargets.push(node.target);
        if (node.highlight) {
          assert.ok(!node.children?.length, `database chapter ${id}: highlight should target leaf study points: ${node.label}`);
          focusCount++;
        }
        if (node.children?.length) checkMap(node.children, depth + 1);
        else assert.ok(depth >= 3, `database chapter ${id}: ${node.label} needs a 3-level specific study point`);
      }
    };
    checkMap(data.lessons.mindmap, 1);
    assert.ok(focusCount >= 3, `database chapter ${id} should highlight key leaf study points`);
    assert.deepEqual(new Set(mapTargets), ids);
    for (const section of data.lessons.sections) {
      assert.ok(section.summary && section.keyTakeaway && section.example && section.pitfall);
      assert.doesNotMatch(section.bodyHtml.trimStart(), new RegExp(`^<h4>${section.title.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}</h4>`), `Duplicate h4 heading in ${section.id}`);
      references.push(...section.bodyHtml.matchAll(/href="\.\/(\d{2})\.html#([\w-]+)"/g));
    }
    const originals = require(path.join(databasePath, 'chapters', `${id}-questions.json`));
    for (const [i, question] of data.questions.entries()) {
      assert.ok(!seenQuestions.has(question.id), question.id);
      seenQuestions.add(question.id);
      assert.ok(ids.has(question.conceptId), question.id);
      assert.equal(question.number, i + 1);
      assert.deepEqual(Object.keys(question.options), ['A', 'B', 'C', 'D']);
      assert.ok(quiz.isScored(question) && quiz.grade(question, question.answer), question.id);
      assert.ok(question.explanationSupplement.trim());
      assert.equal(question.source, undefined);
      assert.equal(question.id, originals[i].id);
      if (originals[i].source.referenceAnswer) {
        assert.deepEqual([...originals[i].source.referenceAnswer].sort(), [...question.answer].sort());
      }
      assert.ok(!sourceQuestions.has(originals[i].source.partId));
      sourceQuestions.set(originals[i].source.partId, {
        id: question.id,
        chapter: originals[i].source.catalogChapter,
        group: originals[i].source.chiefId,
      });
      if (question.figure) {
        assert.ok(question.figure.alt.trim());
        assert.match(fs.readFileSync(path.join(dist, question.figure.asset), 'utf8'), /<svg\b/);
        assert.ok(html.includes(`as="image" href="../../${question.figure.asset}"`));
      }
    }
  }
  assert.equal(fs.existsSync(path.join(dist, 'computer', 'database', 'source-coverage.json')), false);
  for (const [, chapter, id] of references) assert.ok(chapterLessons.get(chapter)?.has(id), id);
  const reviewed = new Set();
  const trackedParts = new Set();
  for (const chapter of indexed) {
    const totals = {};
    for (const group of chapter.groups || []) {
      for (const part of group.parts) {
        assert.ok(!trackedParts.has(part.id), part.id);
        trackedParts.add(part.id);
        assert.match(part.status, /^(published|duplicate|sourceIssue|outOfScope)$/);
        totals[part.status] = (totals[part.status] || 0) + 1;
        if (part.status === 'published') {
          assert.deepEqual(sourceQuestions.get(part.id), {
            id: part.questionId, chapter: chapter.textbookChapter, group: group.chiefId,
          });
          reviewed.add(part.id);
        } else {
          assert.ok(part.reason?.trim(), part.id);
          if (part.status === 'duplicate') {
            assert.notEqual(part.equivalentPartId, part.id);
            assert.ok(part.retainedQuestionId, part.id);
            assert.equal(sourceQuestions.get(part.equivalentPartId)?.id, part.retainedQuestionId);
          }
        }
      }
    }
    assert.deepEqual(totals, chapter.reviewTotals);
    assert.equal(Object.values(totals).reduce((sum, count) => sum + count, 0), chapter.listedChoices ?? 0);
  }
  assert.deepEqual(reviewed, new Set(sourceQuestions.keys()));
});

test('computer/network builds the lecture and supplements with diagram and quiz links', () => {
  const { lecture, questionBank, referenceReview } = require('../courses/computer/network/source-coverage.json');
  const course = require('../courses/computer/network/course.json');
  const chapterOrder = ['概述', '物理层', '数据链路层', '网络层', '传输层', '应用层'];
  assert.deepEqual(course.chapters.map(chapter => chapter.title), chapterOrder);
  assert.deepEqual(lecture.chapters.map(chapter => chapter.chapter), course.chapters.map(chapter => chapter.id));
  const ids = new Set();
  const questionsByText = new Set();
  const sourceParts = new Set();
  const visualTypes = new Set();
  const supplementIds = new Set();
  const normalizeQuestionText = text => text.normalize('NFKC').replace(/\s/g, '').toLowerCase();
  let nextPage = 1;
  for (const [index, chapter] of course.chapters.entries()) {
    const { id } = chapter;
    const html = fs.readFileSync(path.join(dist, 'computer/network', `${id}.html`), 'utf8');
    const data = JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
    const sections = new Set(data.lessons.sections.map(section => section.id));
    const coverage = lecture.chapters[index].sections;
    const supplemental = data.lessons.sections.filter(section => section.supplement);
    const lectureIds = data.lessons.sections.filter(section => !section.supplement).map(section => section.id);
    assert.deepEqual(coverage.map(section => section.id), lectureIds);
    for (const section of supplemental) {
      assert.ok(!supplementIds.has(section.id), section.id);
      supplementIds.add(section.id);
      assert.ok(data.chapter.visuals.some(visual => visual.sectionId === section.id), section.id);
      assert.ok(data.questions.some(question => question.conceptId === section.id && quiz.isScored(question)), section.id);
    }
    for (const { pages: [start, end] } of coverage) {
      assert.equal(start, nextPage);
      assert.ok(end >= start);
      nextPage = end + 1;
    }

    const targets = new Set();
    const checkMap = nodes => {
      for (const node of nodes) {
        assert.ok(sections.has(node.target), node.label);
        assert.doesNotMatch(node.label, /[？?]$|为什么|如何|怎样|怎么|^(?:先看|先读|跟踪)|(?:传播区别|全面对比)$/, node.label);
        targets.add(node.target);
        if (node.children) checkMap(node.children);
      }
    };
    checkMap(data.lessons.mindmap);
    assert.deepEqual(targets, sections);
    const mapTopics = data.lessons.mindmap.flatMap(group => group.children);
    assert.deepEqual(mapTopics.map(topic => topic.target), [...sections]);
    assert.ok(mapTopics.every(topic => topic.children.length >= 3));
    const topicText = target => mapTopics.find(topic => topic.target === target).children.map(node => node.label).join('\n');
    if (id === '02') {
      assert.match(topicText('media'), /无线电.*绕过障碍/);
      assert.match(topicText('media'), /地面微波.*视距/);
      assert.match(topicText('media'), /卫星通信.*240 ms/);
    }
    if (id === '04') {
      assert.match(topicText('network-services'), /Wi-Fi、以太网、光接入.*查目的网络.*重新封装/);
      assert.match(topicText('network-services'), /家乡地址.*转交地址.*注册/);
      assert.match(topicText('rip'), /2 跳和 5 跳.*3 跳和 6 跳.*A 为下一跳/);
      assert.match(topicText('rip'), /16 表示不可达/);
    }
    assert.ok(data.chapter.visuals.length);
    assert.ok(html.includes('assets/visuals/network-visuals.js'));
    for (const visual of data.chapter.visuals) {
      assert.ok(sections.has(visual.sectionId));
      assert.ok(!visualTypes.has(visual.type));
      visualTypes.add(visual.type);
      assert.ok(visual.title && visual.caption && visual.diagram.kind);
    }

    const originals = require(`../courses/computer/network/chapters/${id}-questions.json`);
    assert.equal(data.questions.length, originals.length);
    assert.ok(data.questions.some(quiz.isScored), id);
    for (const [i, question] of data.questions.entries()) {
      assert.ok(!ids.has(question.id), question.id);
      ids.add(question.id);
      assert.equal(question.number, i + 1);
      assert.ok(sections.has(question.conceptId), question.id);
      assert.equal(question.source, undefined);
      const source = originals[i].source;
      if (source.collection === 'csgraduates') {
        assert.match(source.url, /^https:\/\/csgraduates\.com\/study_methods\/.*#\d/);
      } else {
        assert.ok(source.url.startsWith(questionBank.catalog.replace('/category/network', '/paper/paperId/')));
      }
      const key = `${source.url}#${source.part || ''}`;
      assert.ok(!sourceParts.has(key), key);
      sourceParts.add(key);
      const normalized = JSON.stringify([
        normalizeQuestionText(question.stem).replace(/[。．?？!！]+$/, ''),
        Object.values(question.options || {}).map(normalizeQuestionText).sort(),
        question.figure?.asset,
      ]);
      assert.ok(!questionsByText.has(normalized), question.id);
      questionsByText.add(normalized);
      assert.ok(question.explanationSupplement.trim(), question.id);
      if (quiz.isScored(question)) {
        assert.ok(quiz.grade(question, question.answer), question.id);
        assert.equal(new Set(Object.values(question.options)).size, 4);
      } else if (question.type === 'pending') {
        assert.equal(question.answer, undefined);
        assert.equal(Object.keys(question.options).length, 4);
        assert.ok(quiz.hasChoices(question));
      } else {
        assert.equal(question.type, 'case');
        assert.ok(question.prompts.length);
      }
      if (question.figure) {
        assert.ok(question.figure.alt.trim());
        assert.match(fs.readFileSync(path.join(dist, question.figure.asset), 'utf8'), /<svg\b/);
        assert.ok(html.includes(`as="image" href="../../${question.figure.asset}"`));
      }
    }
  }
  assert.equal(nextPage, lecture.pages + 1);
  assert.deepEqual(supplementIds, new Set(referenceReview.supplementSections));
  assert.equal(ids.size, questionBank.publishedQuestions);
});

test('computer/network accounts for each deduplicated item and assigns each published item once', () => {
  const base = '../courses/computer/network';
  const { questionBank } = require(`${base}/source-coverage.json`);
  const { papers, duplicates, uniqueItems } = require(`${base}/source-choice-index.json`);
  const selection = require(`${base}/course-question-selection.json`);
  const rejectedOriginals = new Set(duplicates.map(pair => pair.item));
  const canonicalRefs = new Set(papers.flatMap(({session, chiefIds}) =>
    chiefIds.map((_, i) => `${session}/${i+1}`).filter(ref => !rejectedOriginals.has(ref))));
  assert.equal(canonicalRefs.size, uniqueItems);
  assert.deepEqual(new Set(Object.keys(selection)), canonicalRefs);

  const questionsById = new Map();
  const { chapters } = require(`${base}/course.json`);
  const { courseSelection } = questionBank;
  for (const { id } of chapters) {
    const questions = require(`${base}/chapters/${id}-questions.json`).filter(q => q.source.collection !== 'csgraduates');
    assert.equal(questions.length, courseSelection.countByChapter[id]);
    for (const question of questions) {
      assert.ok(!questionsById.has(question.id), question.id);
      questionsById.set(question.id, question);
    }
  }

  const seen = new Set();
  const combined = new Map();
  const totals = {};
  for (const [ref, entry] of Object.entries(selection)) {
    totals[entry.status] = (totals[entry.status] || 0) + 1;
    if (entry.status === 'duplicate') {
      assert.match(selection[entry.retained]?.status || '', /^(?:previous|addedScored|addedPending)$/);
    } else if (entry.id) {
      const question = questionsById.get(entry.id);
      assert.ok(question, ref);
      assert.equal(question.conceptId, entry.conceptId, ref);
      if (entry.status === 'previousCombined') {
        const [session, number] = ref.split('/');
        const [first, last] = question.source.number.split('-').map(Number);
        assert.equal(question.source.date, session);
        assert.ok(Number(number) >= first && Number(number) <= last, ref);
        combined.set(entry.id, (combined.get(entry.id) || 0) + 1);
      } else {
        assert.ok(!seen.has(entry.id), ref);
      }
      seen.add(entry.id);
      if (entry.status.startsWith('added')) {
        assert.equal(question.source.choiceRef, ref);
        const [session, number] = ref.split('/');
        const paper = papers.find(item => item.session === session);
        assert.ok(question.source.url.endsWith(`/paperId/${paper.paperId}/chiefId/${paper.chiefIds[number-1]}`), ref);
        assert.equal(quiz.isScored(question), entry.status === 'addedScored');
      }
    } else {
      assert.ok(['missingFigure', 'outOfScope', 'unusable'].includes(entry.status), ref);
    }
  }
  for (const [id, count] of combined) {
    assert.equal(count, questionsById.get(id).source.referenceAnswer.length, id);
  }
  assert.deepEqual(totals, courseSelection.totals);
  assert.equal(seen.size + [...questionsById.values()].filter(q => q.type === 'case').length, courseSelection.published);
  assert.ok(!fs.existsSync(path.join(dist, 'computer/network', 'course-question-selection.json')));
});

test('computer/network publishes verified answers and keeps exercises with unavailable figures out of the quizzes', () => {
  const base = '../courses/computer/network';
  const { chapters } = require(`${base}/course.json`);
  const { questionBank: { siteReview } } = require(`${base}/source-coverage.json`);
  const selection = require(`${base}/course-question-selection.json`);
  const questions = chapters.flatMap(({ id }) => require(`${base}/chapters/${id}-questions.json`));
  const verified = questions.filter(q => q.source.answerVerification?.method === '指定题库参考答案');
  assert.equal(verified.length, siteReview.requestedPending);
  assert.equal(verified.length, siteReview.choicesScored);
  for (const q of verified) {
    assert.deepEqual(q.answer, [q.source.answerVerification.answer], q.id);
    assert.equal(quiz.isScored(q), true, q.id);
  }
  assert.equal(questions.filter(q => q.type === 'pending').length, siteReview.pendingAfterReview);

  const cases = questions.filter(q => q.type === 'case' && q.source.collection !== 'csgraduates');
  assert.equal(cases.length, siteReview.requestedCases);
  assert.equal(cases.filter(q => q.source.answerReview.referenceAnswerAvailable).length, siteReview.casesWithSourceAnswer);
  for (const q of cases) {
    assert.ok(q.explanationSupplement.split('\n').filter(Boolean).length > 1, q.id);
  }

  const missing = Object.values(selection).filter(entry => entry.status === 'missingFigure');
  assert.equal(missing.length, siteReview.missingFiguresConfirmed);
  for (const entry of missing) {
    assert.match(entry.siteReview.originalUrl, /^https:\/\/www\.ruankaoba\.com\//);
    assert.equal(entry.siteReview.publicDetailChecked, true);
    assert.equal(entry.siteReview.studyDetailChecked, true);
    assert.equal(entry.siteReview.originalFigureAvailable, false);
    assert.equal(entry.id, undefined);
  }

  const corrected = questions.find(q => q.id === selection['2019-11/52'].id);
  assert.match(corrected.source.originalStem, /202\.15\.2\.160/);
  assert.match(corrected.stem, /202\.115\.2\.160/);
  assert.deepEqual(corrected.answer, ['B']);
  assert.equal(corrected.options.B, '202.115.2.128/26');
});

test('computer/network reconciles the supplemental question review and publishes complete exercises', () => {
  const base = '../courses/computer/network';
  const { chapters } = require(`${base}/course.json`);
  const { questionBank, supplementReferences, learningReview } = require(`${base}/source-coverage.json`);
  const { supplementReview: review } = questionBank;
  const selection = require(`${base}/${review.index}`);
  const all = chapters.flatMap(({ id }) => require(`${base}/chapters/${id}-questions.json`));
  const questionsById = new Map(all.map(q => [q.id, q]));
  const published = new Set();
  const counts = {};
  for (const [ref, record] of Object.entries(selection.items)) {
    counts[record.status] = (counts[record.status] || 0) + 1;
    assert.equal(record.url.split('#')[0], selection.pages[ref.split('/')[0]].url, ref);
    if (record.status !== 'included') {
      assert.ok(record.reason.trim(), ref);
      assert.equal(record.id, undefined, ref);
      if (record.retained) {
        assert.ok(questionsById.has(record.retained) || selection.items[record.retained], ref);
      }
      continue;
    }
    const question = questionsById.get(record.id);
    assert.ok(question, ref);
    assert.equal(question.source.ref, ref);
    assert.equal(question.source.url, record.url);
    assert.equal(question.conceptId, record.conceptId);
    assert.ok(!published.has(question.id), question.id);
    published.add(question.id);
    if (question.type === 'case') {
      assert.equal(question.prompts.length, question.explanationSupplement.split('\n').length, ref);
      assert.equal(quiz.isScored(question), false, ref);
    } else {
      assert.equal(record.type, 'choice', ref);
      assert.equal(quiz.grade(question, question.answer), true, ref);
    }
  }
  const added = all.filter(q => q.source.collection === 'csgraduates');
  assert.deepEqual(published, new Set(added.map(q => q.id)));
  assert.equal(added.filter(quiz.isScored).length, review.addedScored);
  assert.equal(added.filter(q => q.type === 'case').length, review.addedCases);
  assert.equal(added.filter(q => q.figure).length, review.diagramExercises);
  assert.equal(all.length, review.baseline + published.size);
  assert.deepEqual(counts, review.decisions);
  assert.deepEqual(counts, selection.decisionTotals);
  assert.equal(Object.keys(selection.pages).length, review.pages);
  assert.equal(Object.keys(selection.items).length, review.courseCandidates);
  assert.equal(Object.values(selection.pages).reduce((sum, page) => sum + page.reviewedHeadings, 0), review.reviewedHeadings);
  assert.equal(Object.values(selection.pages).reduce((sum, page) => sum + page.courseCandidates, 0), review.courseCandidates);
  assert.equal(added.find(q => q.source.ref === 'year-2018/42').source.part, '3');
  assert.ok(!fs.existsSync(path.join(dist, 'computer/network', review.index)));

  const visuals = chapters.flatMap(({ id }) => require(`${base}/chapters/${id}-lessons.json`).visuals);
  const qam = visuals.find(visual => visual.type === 'net-qam-constellation');
  assert.equal(new Set(qam.diagram.series[0].points.map(point => point.join(','))).size, 16);
  assert.equal(qam.diagram.series[0].scatter, true);
  assert.equal(visuals.length, 82 + supplementReferences.lessonFiguresAdded + learningReview.addedFigures);
});

test('computer/network links source subsections and figures to the beginner walkthroughs', () => {
  const base = '../courses/computer/network';
  const { learningReview } = require(`${base}/source-coverage.json`);
  const { website, notes, videoIndex, summary } = require(`${base}/${learningReview.index}`);
  const targets = new Map();
  for (const chapter of ['01', '02', '03', '04', '05', '06']) {
    const html = fs.readFileSync(path.join(dist, 'computer/network', `${chapter}.html`), 'utf8');
    const { lessons, chapter: { visuals } } = JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
    const diagrams = new Map(visuals.map(visual => [visual.type, visual.sectionId]));
    const chapterSlots = new Set();
    const chapterHeadings = new Map();
    let blocks = 0;
    assert.match(lessons.introduction, /<a href="#/);
    for (const { id, bodyHtml } of lessons.sections) {
      const headings = [...bodyHtml.matchAll(/<h4 class="network-lesson-heading" id="(net-topic-[a-z\d-]+)">/g)];
      for (const heading of headings) {
        assert.ok(!targets.has(heading[1]), heading[1]);
        targets.set(heading[1], { chapter, lesson: id, diagrams });
        chapterHeadings.set(heading[1], id);
      }
      blocks += headings.length;
      for (const [, visual] of bodyHtml.matchAll(/data-lesson-visual="([a-z\d-]+)"/g)) {
        assert.equal(diagrams.get(visual), id, visual);
        assert.ok(!chapterSlots.has(visual), visual);
        chapterSlots.add(visual);
      }
    }
    assert.equal(blocks, learningReview.chapters[Number(chapter)].teachingBlocks);
    assert.equal([...chapterSlots].filter(id => id.startsWith('net-guide-')).length, learningReview.chapters[Number(chapter)].addedFigures);
    const mapLinks = new Map();
    function readMapLinks(nodes) {
      for (const node of nodes) {
        if (node.lessonAnchor) {
          assert.ok(!mapLinks.has(node.lessonAnchor), node.lessonAnchor);
          mapLinks.set(node.lessonAnchor, node.target);
        }
        if (node.children) readMapLinks(node.children);
      }
    }
    readMapLinks(lessons.mindmap);
    assert.deepEqual(mapLinks, chapterHeadings);
  }
  assert.equal(website.length, summary.websitePages);
  assert.equal(notes.length, summary.noteFiles);
  assert.equal(notes.flatMap(entry => entry.figures).length, summary.noteFigures);
  assert.equal(website.flatMap(entry => entry.figures).length, summary.websiteFigures);
  assert.equal(notes.flatMap(entry => entry.figures).filter(figure => figure.sourceAssetListed).length, 383);
  assert.equal(notes.flatMap(entry => entry.figures).filter(figure => figure.sourceAssetVerified).length, summary.noteAssetsVerified);
  assert.equal(new Set(videoIndex.map(entry => entry.url)).size, 71);
  assert.equal(targets.size, summary.teachingBlocks);
  for (const source of [...website, ...notes]) {
    for (const item of [...source.topics, ...source.figures]) {
      const target = targets.get(item.heading);
      assert.ok(target, item.title);
      assert.equal(target.chapter, item.chapter, item.title);
      assert.equal(target.lesson, item.lesson, item.title);
      if (item.visual) assert.equal(target.diagrams.get(item.visual), item.lesson, item.visual);
      if (item.status === 'review') assert.ok(item.reason, item.title);
    }
  }
  for (const video of videoIndex) {
    assert.equal(targets.get(video.heading)?.lesson, video.lesson, video.title);
  }
  assert.ok(!fs.existsSync(path.join(dist, 'computer/network', learningReview.index)));
});

test('computer/network publishes each device lab in its lesson with copyable commands', () => {
  const labsBySection = require('../courses/computer/network/configurations.json');
  const course = require('../courses/computer/network/course.json');
  const matchedSections = new Set();
  const platforms = new Set();
  for (const chapter of course.chapters) {
    const html = fs.readFileSync(path.join(dist, 'computer/network', `${chapter.id}.html`), 'utf8');
    const data = JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
    for (const { id, bodyHtml } of data.lessons.sections) {
      const labs = labsBySection[id] || [];
      assert.equal([...bodyHtml.matchAll(/<details class="network-lab">/g)].length, labs.length, id);
      if (!labs.length) continue;
      matchedSections.add(id);
      assert.doesNotMatch(bodyHtml, /软考|历年真题/);
      for (const { title, blocks, checks } of labs) {
        assert.ok(bodyHtml.includes(`<summary>${title}</summary>`), title);
        assert.ok(blocks.length && checks.length, title);
        for (const { platform, lines } of blocks) {
          platforms.add(platform);
          assert.ok(lines.length, title);
          assert.ok(bodyHtml.includes(`<pre><code class="language-${platform}">`), title);
        }
      }
      if (id === 'ethernet-devices') {
        assert.ok(bodyHtml.includes('secret &lt;实验密码&gt;'));
      }
    }
  }
  assert.deepEqual(matchedSections, new Set(Object.keys(labsBySection)));
  assert.deepEqual(platforms, new Set(['vrp', 'ios', 'catos', 'usg']));
});

test('computer/network choice inventory accounts for every numbered item after deduplication', () => {
  const { questionBank } = require('../courses/computer/network/source-coverage.json');
  const index = require('../courses/computer/network/source-choice-index.json');
  assert.equal(index.catalogPages, 4);
  assert.equal(index.papers.length, 36);
  assert.equal(index.papers.length, index.paperCount);
  assert.equal(index.paperCount, questionBank.paperCounts.choice);
  assert.deepEqual(index.papers.map(paper => paper.paperId),
    questionBank.paperCoverage.slice(0, index.paperCount).map(paper => paper.id));

  const refs = new Set();
  const detailIds = new Set();
  for (const paper of index.papers) {
    assert.match(paper.session, /^\d{4}-\d{2}$/);
    assert.equal(paper.chiefIds.length, 75, paper.session);
    for (const [offset, id] of paper.chiefIds.entries()) {
      assert.match(id, /^[a-f\d]+$/);
      detailIds.add(id);
      refs.add(`${paper.session}/${offset + 1}`);
    }
  }
  assert.equal(detailIds.size, questionBank.choiceDetailPagesRead);
  assert.equal(refs.size, 2700);
  assert.equal(refs.size, index.numberedItems);
  const duplicateRefs = new Set(index.duplicates.map(pair => pair.item));
  assert.equal(duplicateRefs.size, index.duplicates.length);
  for (const { item, retained, match } of index.duplicates) {
    assert.ok(refs.has(item) && refs.has(retained), item);
    assert.ok(!duplicateRefs.has(retained), retained);
    assert.ok(['normalized', 'reviewed'].includes(match), match);
  }
  assert.equal(index.uniqueItems, refs.size - duplicateRefs.size);
  assert.equal(questionBank.deduplication.uniqueChoiceItems, index.uniqueItems);
  assert.equal(questionBank.deduplication.duplicateItems, duplicateRefs.size);
  assert.ok(!fs.existsSync(path.join(dist, 'computer/network', 'source-choice-index.json')));
});

test('all shared JS assets parse cleanly as valid JavaScript', () => {
  const jsFiles = [
    'assets/app.js',
    'assets/quiz.js',
    'assets/visuals/market.js',
    'assets/visuals/micro-visuals.js',
    'assets/visuals/macro-fin-visuals.js',
    'assets/visuals/static-visuals.js',
    'assets/visuals/extra-visuals.js',
    'assets/visuals/security-visuals.js',
    'assets/visuals/network-visuals.js',
    'assets/visuals/database-visuals.js',
    'assets/visuals/organization-visuals.js',
    'sw.js',
  ];
  for (const rel of jsFiles) {
    const code = fs.readFileSync(path.join(dist, rel), 'utf8');
    assert.doesNotThrow(() => new vm.Script(code, { filename: rel }));
  }
});

test('published pages and assets omit the retired exam wording and source domain', () => {
  const retired = String.fromCodePoint(0x8f6f, 0x8003);
  const files = fs.readdirSync(dist, { recursive: true, withFileTypes: true });
  for (const entry of files) {
    if (!entry.isFile() || !/\.(html|js|css|json|svg|webmanifest)$/.test(entry.name)) continue;
    const file = path.join(entry.parentPath, entry.name);
    const published = fs.readFileSync(file, 'utf8');
    assert.ok(!published.includes(retired), path.relative(dist, file));
    assert.doesNotMatch(published, /历年真题/, path.relative(dist, file));
    assert.doesNotMatch(published, /ruankaoba\.com/i, path.relative(dist, file));
  }
});

test('published security chapters omit private study references', () => {
  const security = path.join(dist, 'computer/security');
  const { pdfs } = require('../courses/computer/security/source-coverage.json');
  for (const file of fs.readdirSync(security)) {
    const html = fs.readFileSync(path.join(security, file), 'utf8');
    assert.doesNotMatch(html, /资料索引|讲义|教材|错题整理|试题分析与解答|第\s*[\d–、,-]+\s*页/, file);
    for (const { title } of pdfs) assert.ok(!html.includes(`${title}.pdf`), file);
  }
});

test('firewall lesson distinguishes local traffic and both directions of forwarding', () => {
  const html = fs.readFileSync(path.join(dist, 'computer/security/08.html'), 'utf8');
  const data = JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
  const body = data.lessons.sections.filter(section => section.id.startsWith('firewall-'))
    .map(section => section.bodyHtml).join('\n');
  assert.match(body, /首包在哪条链/);
  assert.match(body, /回包在哪条链/);
  assert.match(body, /-A INPUT .*--ctstate ESTABLISHED,RELATED/);
  assert.match(body, /-A OUTPUT .*--ctstate ESTABLISHED,RELATED/);
  assert.match(body, /-A FORWARD -i eth0 -o eth1 .*--dport 443 .*--ctstate NEW,ESTABLISHED/);
  assert.match(body, /-A FORWARD -i eth1 -o eth0 .*--sport 443 .*--ctstate ESTABLISHED/);
  assert.doesNotMatch(body, /iptables -f filter|--sports? 443 .*--ctstate NEW/);
});

test('chapter pages omit the footer shortcuts and retain the main tabs', () => {
  for (const file of ['computer/security/01.html', 'economy/01.html']) {
    const html = fs.readFileSync(path.join(dist, file), 'utf8');
    assert.doesNotMatch(html, /id="mobile-bottom-nav"/);
    assert.match(html, /data-view="learn"/);
    assert.match(html, /data-view="practice"/);
    assert.match(html, /data-action="records"/);
  }
});

test('quiz grading logic handles single, multiple, and discussion questions', () => {
  const single = { id: 'q1', type: 'single', options: { A: '1', B: '2' }, answer: ['A'] };
  const multi = { id: 'q2', type: 'multiple', options: { A: '1', B: '2', C: '3' }, answer: ['A', 'C'] };
  assert.equal(quiz.grade(single, ['A']), true);
  assert.equal(quiz.grade(single, ['B']), false);
  assert.equal(quiz.grade(multi, ['C', 'A']), true);
  assert.equal(quiz.grade(multi, ['A']), false);
});

test('test scoring records graded answers while preserving case drafts and pending questions', () => {
  const single = { id: 'graded', type: 'single', options: { A: '1', B: '2' }, answer: ['A'] };
  const caseQuestion = { id: 'case', type: 'case' };
  const pending = { id: 'pending', type: 'pending', options: { A: '1', B: '2' } };
  assert.equal(quiz.hasChoices(pending), true);
  assert.equal(quiz.isScored(pending), false);
  const questions = [single, caseQuestion, pending];
  const state = { answers: {}, test: {
    drafts: { graded: ['B'], case: ['A'], pending: ['A'] },
    caseDrafts: { case: '检查授权与日志' },
    submitted: false
  } };
  assert.deepEqual(quiz.testSummary(questions, state.test.drafts), {
    total: 1, answered: 1, correct: 0, wrong: 1, unanswered: 0
  });
  assert.equal(quiz.submitTest(state, questions), true);
  assert.equal(quiz.submitTest(state, questions), false);
  assert.equal(state.answers.graded.everWrong, true);
  assert.equal(state.answers.graded.attempts, 1);
  assert.deepEqual(Object.keys(state.answers), ['graded']);
  assert.deepEqual(state.test.drafts.pending, ['A']);
  assert.equal(state.test.caseDrafts.case, '检查授权与日志');
});

test('security chapter 01 mindmap structures law timelines and five-level incremental protection features', () => {
  const html = fs.readFileSync(path.join(dist, 'computer/security/01.html'), 'utf8');
  const data = JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
  const leaves = [];
  const collectLeaves = nodes => nodes.forEach(n => n.children?.length ? collectLeaves(n.children) : leaves.push(n.label));
  collectLeaves(data.lessons.mindmap);

  const lawLeaves = leaves.filter(l => l.startsWith('《') && !l.startsWith('《GB'));
  assert.ok(lawLeaves.length >= 20);
  for (const label of lawLeaves) {
    assert.match(label, /^《[^》]+》：\d{4}-\d{2}-\d{2}(?:审议通过|通过|发布|公布|印发|签发|成文).*，\d{4}-\d{2}-\d{2}实施/, label);
  }

  for (const expected of [
    /^一级【用户自主保护级】：基线起点 /,
    /^二级【系统审计保护级】：较一级新增 /,
    /^三级【安全标记保护级】：较二级新增 /,
    /^四级【结构化保护级】：较三级新增 /,
    /^五级【访问验证保护级】：较四级新增 /,
  ]) {
    assert.ok(leaves.some(l => expected.test(l)), `Missing expected level node: ${expected}`);
  }
});

test('security chapter 02 structures TCP/UDP ports and explains all six port scans with diagrams', () => {
  const html = fs.readFileSync(path.join(dist, 'computer/security/02.html'), 'utf8');
  const data = JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
  assert.ok(data.chapter.visuals.some(v => v.type === 'sec-port-scan' && v.sectionId === 'network-threats'));

  const threats = data.lessons.sections.find(s => s.id === 'network-threats');
  const scanCards = threats.bodyHtml.match(/<article class="scan-card/g) || [];
  const scanSvgs = threats.bodyHtml.match(/<div class="scan-diagram"><svg /g) || [];
  assert.equal(scanCards.length, 6);
  assert.equal(scanSvgs.length, 6);
  assert.match(threats.bodyHtml, /IP ID 空闲扫描/);
  assert.match(threats.bodyHtml, /Δ = \+2/);
  assert.match(threats.bodyHtml, /Δ = \+1/);

  const proto = data.lessons.sections.find(s => s.id === 'network-protocol-basics');
  assert.match(proto.bodyHtml, /一、TCP 常见协议与端口/);
  assert.match(proto.bodyHtml, /二、UDP 常见协议与端口/);
  assert.match(proto.bodyHtml, /三、TCP 与 UDP 双协议常见端口/);
  assert.match(proto.bodyHtml, /<th scope="col">协议<\/th><th scope="col">默认端口<\/th><th scope="col">主要用途<\/th><th scope="col">协议特点与安全要点<\/th>/);
});

test('security chapter 03 covers block modes, DES S-box, detailed RSA, enlarged crypto diagrams, and PKI', () => {
  const html = fs.readFileSync(path.join(dist, 'computer/security/03.html'), 'utf8');
  const data = JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
  assert.ok(data.chapter.visuals.some(v => v.type === 'sec-block-modes' && v.sectionId === 'symmetric-crypto'));
  assert.ok(data.chapter.visuals.some(v => v.type === 'sec-pki-arch' && v.sectionId === 'pki-ca'));

  const sym = data.lessons.sections.find(s => s.id === 'symmetric-crypto');
  assert.match(sym.bodyHtml, /S 盒手算拆解/);
  assert.match(sym.bodyHtml, /class="sbox-mini-table"/);
  assert.match(sym.bodyHtml, /1011₂/);

  const asym = data.lessons.sections.find(s => s.id === 'asymmetric-crypto');
  assert.match(asym.bodyHtml, /RSA七步密钥生成与加解密公式流程图/);
  assert.match(asym.bodyHtml, /扩展欧几里得算法/);
  assert.match(asym.bodyHtml, /平方—乘/);

  const pki = data.lessons.sections.find(s => s.id === 'pki-ca');
  assert.match(pki.bodyHtml, /X\.509 v3 数字证书核心字段/);
  assert.match(pki.bodyHtml, /双密钥对/);
  assert.match(pki.bodyHtml, /OCSP/);

  const visualsJs = fs.readFileSync(path.join(dist, 'assets/visuals/security-visuals.js'), 'utf8');
  assert.match(visualsJs, /function mountHybridCrypto[\s\S]*?ppf-panel is-stacked[\s\S]*?viewBox="0 0 680 264"/);
  assert.match(visualsJs, /function mountSignaturePKI[\s\S]*?ppf-panel is-stacked[\s\S]*?viewBox="0 0 680 242"/);
});

test('security chapters 06, 07, and 08 cover Kerberos, ACM row/column slicing, firewall diagrams, and full iptables guide', () => {
  const ch06 = JSON.parse(fs.readFileSync(path.join(dist, 'computer/security/06.html'), 'utf8').match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
  const authBody = ch06.lessons.sections.find(s => s.id === 'auth-factors').bodyHtml;
  assert.match(authBody, /Kerberos三阶段六步报文交互全景图/);
  assert.match(authBody, /TGT/);
  assert.match(authBody, /TGS/);

  const ch07 = JSON.parse(fs.readFileSync(path.join(dist, 'computer/security/07.html'), 'utf8').match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
  const acBody = ch07.lessons.sections.find(s => s.id === 'access-control').bodyHtml;
  assert.match(acBody, /访问控制矩阵按列拆为ACL、按行拆为能力表CL/);
  assert.match(acBody, /基于列/);
  assert.match(acBody, /基于行/);
  assert.match(acBody, /能力表/);

  const ch08 = JSON.parse(fs.readFileSync(path.join(dist, 'computer/security/08.html'), 'utf8').match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
  const fwTech = ch08.lessons.sections.find(s => s.id === 'firewall-tech').bodyHtml;
  assert.equal((fwTech.match(/<article class="scan-card/g) || []).length, 4);
  assert.equal((fwTech.match(/<div class="scan-diagram"><svg /g) || []).length, 4);
  const fwFlow = ch08.lessons.sections.find(s => s.id === 'firewall-packet-flow').bodyHtml;
  assert.match(fwFlow, /四张表/);
  assert.match(fwFlow, /五条内建链/);
  assert.match(fwFlow, /PREROUTING/);
  assert.match(fwFlow, /POSTROUTING/);
  const fwEx = ch08.lessons.sections.find(s => s.id === 'firewall-rule-examples').bodyHtml;
  assert.match(fwEx, /核心参数全解/);
  assert.match(fwEx, /sudo iptables -t filter -A INPUT/);
  assert.match(fwEx, /sudo iptables -t filter -P INPUT\s+DROP/);

  const visualsJs = fs.readFileSync(path.join(dist, 'assets/visuals/security-visuals.js'), 'utf8');
  assert.match(visualsJs, /function mountDMZPolicy[\s\S]*?ppf-panel is-stacked[\s\S]*?viewBox="0 0 680 264"/);
  assert.match(visualsJs, /function mountPacketFlow[\s\S]*?viewBox="0 0 680 278"/);
  assert.match(visualsJs, /function mountKerberosLab/);
  assert.match(visualsJs, /function mountAccessMatrixLab/);
});

test('security chapter 14 deduplicates sections 01/02, details case vulnerabilities, removes IRC note, and uses compact visual', () => {
  const html = fs.readFileSync(path.join(dist, 'computer/security/14.html'), 'utf8');
  const ch14 = JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
  const s01 = ch14.lessons.sections.find(s => s.id === 'malware-types');
  const s02 = ch14.lessons.sections.find(s => s.id === 'malware-timeline');

  assert.equal(s01.title, '恶意代码分类、传播机制与命名规范');
  assert.equal(s02.title, '经典恶意代码历史案例与利用漏洞剖析');
  assert.doesNotMatch(s01.title, /典型事件/);
  assert.doesNotMatch(s01.summary, /按时间线复习/);
  assert.ok(!html.includes('“IRC 蠕虫”是可能涉及 IRC 聊天渠道'));

  assert.match(s02.bodyHtml, /<th scope="col">目标系统与受影响组件<\/th>/);
  assert.match(s02.bodyHtml, /<th scope="col">具体利用漏洞与攻击原理（含 CVE／公告）<\/th>/);
  for (const token of [
    '栈缓冲区溢出',
    'Sendmail',
    'DEBUG',
    'Ring 0',
    'CVE-2001-0500',
    'CVE-2000-0884',
    'CVE-2002-0649',
    'CVE-2003-0352',
    'CVE-2003-0533',
    'CVE-2010-2568',
    'CVE-2017-0144',
  ]) {
    assert.ok(s02.bodyHtml.includes(token), `Missing vulnerability detail in Ch14: ${token}`);
  }

  const visualsJs = fs.readFileSync(path.join(dist, 'assets/visuals/security-visuals.js'), 'utf8');
  assert.match(visualsJs, /const renderMalwareEvolution = \(\) => wrapStatic\([\s\S]*?viewBox="0 0 680 186"/);
  assert.match(visualsJs, /'sec-malware-history': container => \{ container\.innerHTML = renderMalwareEvolution\(\); \}/);
  assert.match(visualsJs, /function mountSequence[\s\S]*?viewBox="0 0 640 \$\{height\}"/);
});

test('security notes enrichment is integrated across corresponding chapters cleanly', () => {
  const readCh = id => fs.readFileSync(path.join(dist, `computer/security/${id}.html`), 'utf8');

  // Ch01: ICT supply chain, CNNVD/CNVD/CNCERT, 等保 2.0 & laws
  const ch01 = readCh('01');
  assert.match(ch01, /ICT 供应链安全/);
  assert.match(ch01, /国家信息安全漏洞库/);
  assert.match(ch01, /国家互联网应急中心/);

  // Ch02: APT + groups + excludes botnet, 6 DoS, Heap/Stack & 11 mitigations
  const ch02 = readCh('02');
  for (const tok of ['Lazarus', '海莲花', 'MuddyWater', 'APT 不包含僵尸网络', '死亡之 Ping', '泪滴攻击', '垃圾邮件攻击', '低地址向高地址', '高地址向低地址', 'Stack Canary', '代码指针完整性检查']) {
    assert.ok(ch02.includes(tok), `Missing in Ch02: ${tok}`);
  }

  // Ch03: DES subkey 48, SM2 512 uncompressed pubkey, ASCII 48/65/97
  const ch03 = readCh('03');
  assert.match(ch03, /每轮子密钥.*48 位/);
  assert.match(ch03, /非压缩公钥长度 512 位/);
  assert.match(ch03, /'0' = 48/);

  // Ch04: SSE-CMM 1..5 hallmark activities
  const ch04 = readCh('04');
  for (const tok of ['补丁修补', '安全代码评审', '安全编码标准', 'SDLC 设置安全检查点', '风险概率优化']) {
    assert.ok(ch04.includes(tok), `Missing in Ch04: ${tok}`);
  }

  // Ch08: bidirectional multiport/SSH/ICMP/DNS templates without -f filter typo
  const ch08 = readCh('08');
  assert.match(ch08, /--dports 80,443/);
  assert.match(ch08, /--sports 80,443/);
  assert.match(ch08, /--icmp-type echo-reply/);
  assert.doesNotMatch(ch08, /iptables -f filter/);

  // Ch09: VPN OSI layer classification
  const ch09 = readCh('09');
  assert.match(ch09, /应用层和传输层之间/);
  assert.match(ch09, /网络层和数据链路层之间/);

  // Ch10: Snort -v/-l/-c & NIDS/HIDS product list
  const ch10 = readCh('10');
  for (const tok of ['snort -v', 'snort -l', 'snort -c', 'Session Wall', 'ISS RealSecure', '网页防篡改系统']) {
    assert.ok(ch10.includes(tok), `Missing in Ch10: ${tok}`);
  }

  // Ch13: 5 tool categories + scanner classification
  const ch13 = readCh('13');
  for (const tok of ['COPS / Tiger / MBSA', 'NetSpy', '7306', 'John the Ripper', 'L0phtCrack', 'BackTrack 5']) {
    assert.ok(ch13.includes(tok), `Missing in Ch13: ${tok}`);
  }

  // Ch14: attack model, 4 carriers, static/dynamic analysis, KIS/Loki
  const ch14 = readCh('14');
  for (const tok of ['侵入 → 提权 → 隐蔽 → 潜伏 → 攻击破坏', '求职信病毒', '静态反编译', '注册表监测', '3306']) {
    assert.ok(ch14.includes(tok), `Missing in Ch14: ${tok}`);
  }

  // Ch19 & Ch25: Windows/Linux user management commands, minimal Linux files & Android 4-layer security
  const ch19 = readCh('19');
  assert.match(ch19, /\/etc\/inetd\.conf[\s\S]*?600/);
  assert.match(ch19, /\/etc\/shadow[\s\S]*?600/);
  for (const tok of [
    'net user',
    'net localgroup',
    'net accounts',
    'net share',
    'whoami',
    'icacls',
    'lusrmgr.msc',
    'secpol.msc',
    'useradd',
    'usermod',
    'userdel -r',
    'chage',
    'groupadd',
    'groupmod',
    'groupdel',
    'gpasswd',
    'chown',
    'chgrp',
    'umask',
    'chattr +i',
    'lsattr',
    'netstat -antp',
  ]) {
    assert.ok(ch19.includes(tok), `Missing in Ch19: ${tok}`);
  }
  const ch25 = readCh('25');
  for (const tok of ['MICROPHONE', '权限声明机制', '应用签名机制', '安全沙箱机制', 'SELinux 强制访问控制']) {
    assert.ok(ch25.includes(tok), `Missing in Ch25: ${tok}`);
  }

  // All inline SVGs in security chapters & visuals must never embed HTML tags (e.g. <strong>) that break SVG namespace
  const svgSources = [
    ...fs.readdirSync(path.join(root, 'courses/computer/security/chapters'))
      .filter(f => f.endsWith('-lessons.json'))
      .map(f => path.join(root, 'courses/computer/security/chapters', f)),
    ...fs.readdirSync(path.join(root, 'courses/computer/database/chapters'))
      .filter(f => f.endsWith('-lessons.json'))
      .map(f => path.join(root, 'courses/computer/database/chapters', f)),
    path.join(root, 'src/visuals/security-visuals.js'),
    path.join(root, 'src/visuals/database-visuals.js'),
  ];
  for (const file of svgSources) {
    const content = fs.readFileSync(file, 'utf8');
    const svgs = content.match(/<svg[\s\S]*?<\/svg>/g) || [];
    for (const svg of svgs) {
      assert.doesNotMatch(svg, /<(strong|em|br|code|mark|span|div|p)\b/i, `Invalid HTML tag inside SVG in ${path.basename(file)}`);
      const vb = svg.match(/viewBox="([^"]+)"/);
      if (vb) {
        const vw = Number(vb[1].split(/\s+/)[2]);
        assert.ok(vw >= 560, `Narrow/bloated SVG viewBox="${vb[1]}" in ${path.basename(file)}`);
      }
    }
  }

  // All 57 chapters (security, economy, finance, insurance) highlight key mindmap nodes via soft-green backdrop (no stars/badges)
  const appJs = fs.readFileSync(path.join(dist, 'assets/app.js'), 'utf8');
  assert.match(appJs, /node\.highlight \? 'map-node is-focus'/);
  assert.doesNotMatch(appJs, /map-key-tag|map-warn-tag/);
  const stylesCss = fs.readFileSync(path.join(dist, 'assets/styles.css'), 'utf8');
  assert.match(stylesCss, /\.map-node\.is-focus/);
  const secVisJs = fs.readFileSync(path.join(dist, 'assets/visuals/security-visuals.js'), 'utf8');
  assert.doesNotMatch(secVisJs, /class="ppf-panel micro-panel"/);

  for (const [course, count] of [['computer/security', 26], ['economy', 17], ['finance', 8], ['insurance', 6]]) {
    for (let i = 1; i <= count; i++) {
      const id = String(i).padStart(2, '0');
      const data = JSON.parse(fs.readFileSync(path.join(root, `courses/${course}/chapters/${id}-lessons.json`), 'utf8'));
      const nodes = [];
      const collect = list => list.forEach(n => { nodes.push(n); if (n.children) collect(n.children); });
      collect(data.mindmap);
      assert.ok(nodes.some(n => n.highlight === true), `${course}/${id} mindmap is missing highlight: true nodes`);
      for (const n of nodes) {
        assert.doesNotMatch(
          n.label,
          /★\s*(?:重点|必考|高频)|【(?:重点|核心|易错|注意)】/,
          `${course}/${id} mindmap should not use star/text badges: ${n.label}`,
        );
      }
    }
  }
});
