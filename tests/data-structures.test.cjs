'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const course = require('../courses/computer/data-structures/course.json');
const lessonsReview = require('../courses/computer/data-structures/lesson-coverage.json');
const questionReview = require('../courses/computer/data-structures/question-coverage.json');
const { ringTrace, prefixTable, kmpTrace, traverse, dijkstraTrace, quickTrace, avlTrace, btreeTrace } =
  require('../src/visuals/data-structures-visuals.js');
const quiz = require('../src/quiz.js');

const dist = path.join(__dirname, '..', 'dist');
const read = file => fs.readFileSync(path.join(dist, file), 'utf8');
const payload = html => JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
const route = course.route;
const chapters = () => course.chapters.map(({ id }) => payload(read(`${route}/${id}.html`)));

test('data structures is registered with ten built chapters, anchored outlines and local diagrams', () => {
  assert.ok(payload(read('index.html')).site.courses.some(entry => entry.route === route));
  assert.ok(payload(read('computer/index.html')).domain.courses.includes(route));
  assert.deepEqual(payload(read(`${route}/index.html`)).course.chapters.map(entry => entry.title), [
    '绪论与算法基础', '线性表', '栈、队列与数组', '字符串', '树与二叉树', '图', '查找', '排序',
    '动态规划、贪心与回溯', '经典算法题',
  ]);

  const ids = new Set();
  const demos = [];
  let bilingualLessons = 0;
  for (const { chapter, lessons, questions } of chapters()) {
    if (chapter.id === course.classicChapter) continue;
    assert.match(lessons.introduction, /<p>.+<\/p>/);
    assert.deepEqual(lessons.mindmap.map(branch => branch.target), lessons.sections.map(section => section.id));
    for (const [index, section] of lessons.sections.entries()) {
      assert.ok(section.summary && section.keyTakeaway && section.example && section.pitfall, section.id);
      assert.match(section.bodyHtml, /<figure class="lesson-figure ds-figure"[^>]+>/);
      assert.doesNotMatch(section.bodyHtml, /<(?:img|script|iframe|image)\b/i);
      assert.doesNotMatch(section.bodyHtml, /ds-reference-panels|补充图解/);
      assert.doesNotMatch(section.bodyHtml, /viewBox="0 0 20 20"|viewBox="0 0 667 (?:6600|7200)"/);
      assert.doesNotMatch(section.bodyHtml, /(?:fill|stroke)="(?:wheat|lightgrey|light-dark\()/);
      const svgBodies = section.bodyHtml.replace(/<defs\b[^>]*>[\s\S]*?<\/defs>|<clipPath\b[^>]*>[\s\S]*?<\/clipPath>/g, '');
      assert.doesNotMatch(svgBodies, /<rect\b(?![^>]*\bfill=)[^>]*>/, section.id);
      assert.doesNotMatch(svgBodies, /<path\b(?![^>]*\bfill=)[^>]*>/, section.id);
      assert.doesNotMatch(svgBodies, /<circle\b(?![^>]*\bfill=)[^>]*\br="[1-9]\d(?:\.\d+)?"[^>]*>/, section.id);
      assert.doesNotMatch(svgBodies, /<line\b(?![^>]*\bstroke=)[^>]*>/, section.id);
      if (section.bodyHtml.includes('class="ds-code-example"')) {
        const examples = [...section.bodyHtml.matchAll(/<section class="ds-code-example"[^>]*>([\s\S]*?)<\/section>/g)];
        bilingualLessons += examples.length;
        for (const [, example] of examples) {
          assert.equal((example.match(/class="language-python"/g) || []).length, 1, section.id);
          assert.equal((example.match(/class="language-cpp"/g) || []).length, 1, section.id);
          assert.match(example, /<h5>运行结果<\/h5>/);
        }
      }
      const anchors = new Set();
      for (const [, id] of section.bodyHtml.matchAll(/\sid="([^"]+)"/g)) {
        assert.ok(!ids.has(id), id);
        ids.add(id);
        anchors.add(id);
      }
      for (const branch of lessons.mindmap[index].children) {
        assert.ok(anchors.has(branch.lessonAnchor), branch.label);
        assert.ok(branch.children.length >= 2, branch.label);
        assert.ok(branch.children.every(leaf => anchors.has(leaf.lessonAnchor) && leaf.label.length >= 8));
      }
      const firstQuestion = questions.find(item => item.conceptId === section.id);
      if (chapter.id === '09') assert.equal(firstQuestion, undefined, section.id);
      else assert.equal(firstQuestion?.id, `ds-entry-${section.id.slice(3)}`);
    }
    for (const { sectionId, type } of chapter.visuals) {
      demos.push(type);
      assert.ok(lessons.sections.find(section => section.id === sectionId)?.bodyHtml.includes(`data-lesson-visual="${type}"`));
      assert.match(read(`${route}/${chapter.id}.html`), /assets\/visuals\/data-structures-visuals\.js\?v=data-structures-3/);
    }
  }
  assert.equal(demos.length, 7);
  assert.equal(bilingualLessons, 25);

  assert.equal(lessonsReview.pages.length, 31);
  assert.ok(lessonsReview.pages.reduce((count, page) => count + page.headingTargets.length, 0) >= 250);
  assert.ok(lessonsReview.pages.reduce((count, page) => count + page.figures.length, 0) >= 188);
  for (const page of lessonsReview.pages) {
    for (const target of page.headingTargets) assert.ok(ids.has(target.lessonAnchor), target.heading);
    for (const target of page.figures) assert.ok(ids.has(target.figureId), target.context);
  }
  assert.ok(!fs.existsSync(path.join(dist, route, 'lesson-coverage.json')));
});

test('sorting complexity table links all complete, annotated bilingual implementations', () => {
  const { lessons } = payload(read(`${route}/08.html`));
  const body = lessons.sections.map(section => section.bodyHtml).join('\n');
  const table = body.match(/<table class="ds-diagram-table ds-sort-complexity-table">([\s\S]*?)<\/table>/)[1];
  for (const column of ['最好时间', '平均或期望时间', '最坏时间', '辅助空间', '稳定性']) assert.ok(table.includes(column));
  const anchors = [...table.matchAll(/href="#(ds-sort-[a-z-]+)"/g)].map(([, id]) => id);
  assert.equal(anchors.length, 18);
  assert.equal(new Set(anchors).size, 18);
  for (const id of anchors) {
    const example = body.match(new RegExp(`<h4 id="${id}"[^>]*>[\\s\\S]*?(?=</section>)`))?.[0];
    assert.ok(example, id);
    assert.match(example, /时间复杂度.+\n<.*辅助空间/);
    assert.match(example, /<h5>运行结果<\/h5><pre>[^<]+<\/pre>/);
    for (const [language, marker] of [['python', '#'], ['cpp', '//']]) {
      const program = example.match(new RegExp(`<code class="language-${language}">([\\s\\S]*?)</code>`))?.[1];
      assert.ok(program, id);
      assert.ok(program.split('\n').filter(line => line.trim()).every(line => line.includes(marker)), `${id} ${language}`);
    }
  }
});

test('all annual, classic and simulated source questions are reconciled against the built bank', () => {
  const questions = new Map();
  let bilingualCases = 0;
  for (const { lessons, chapter, questions: bank } of chapters()) {
    const topics = new Map(lessons.sections.map(({ id }, index) => [id, index]));
    const html = read(`${route}/${chapter.id}.html`);
    assert.deepEqual(bank.map(q => topics.get(q.conceptId)), bank.map(q => topics.get(q.conceptId)).sort((a, b) => a - b));
    for (const [index, item] of bank.entries()) {
      assert.ok(!questions.has(item.id), item.id);
      questions.set(item.id, item);
      assert.equal(item.number, index + 1);
      assert.ok(topics.has(item.conceptId) && item.stem.length > 5 && item.explanationSupplement.length > 30, item.id);
      if (quiz.isScored(item)) {
        assert.ok(Object.keys(item.options).length >= 2, item.id);
        assert.equal(new Set(Object.values(item.options)).size, Object.keys(item.options).length, item.id);
        assert.ok(item.answer.length && item.answer.every(key => item.options[key]?.trim()), item.id);
        assert.ok(quiz.grade(item, item.answer), item.id);
      } else {
        assert.equal(item.type, 'case', item.id);
        bilingualCases++;
        assert.ok(item.solutionExamples?.output, item.id);
        for (const [language, marker] of [['python', '#'], ['cpp', '//']]) {
          const program = item.solutionExamples[language];
          assert.ok(program.split('\n').filter(line => line.trim()).every(line => line.includes(marker)), `${item.id}: ${language}`);
        }
      }
      if (item.figure) {
        assert.match(item.figure.asset, /^assets\/data-structures\/[\w-]+\.svg$/);
        assert.ok(item.figure.alt);
        assert.ok(html.includes(`rel="preload" as="image" href="../../${item.figure.asset}"`));
        assert.doesNotMatch(read(item.figure.asset), /<(?:script|foreignObject|image)\b|\son[a-z]+=|href="https?:/i);
      }
    }
  }
  const references = new Set();
  for (const item of questionReview.review) {
    assert.ok(!references.has(item.ref), item.ref);
    references.add(item.ref);
    if (item.status === 'out-of-scope') {
      assert.ok(item.reason);
      continue;
    }
    const question = questions.get(item.questionId);
    assert.ok(question && item.conceptId === question.conceptId, item.ref);
    const url = item.status === 'duplicate'
      ? question.source.alternate.find(entry => entry.url === item.url)?.url
      : question.source.basisUrl;
    assert.equal(url, item.url, item.ref);
  }
  assert.equal([...references].filter(ref => ref.startsWith('year-')).length, 235);
  assert.equal([...references].filter(ref => ref.startsWith('topic-')).length, 299);
  assert.equal([...references].filter(ref => ref.startsWith('sim-')).length, 104);
  assert.equal(questions.size, 708);
  assert.equal(bilingualCases, 86);
  assert.ok(!fs.existsSync(path.join(dist, route, 'question-coverage.json')));
});

test('chapter ten alone publishes the classic problems with links back to their original lessons', () => {
  const allChapters = chapters();
  const classic = allChapters.find(({ chapter }) => chapter.id === '10');
  const { classicProblems: catalog, questions: published, lessons: topics } = classic;
  const byId = new Map(published.map(question => [question.id, question]));
  const earlier = allChapters.filter(data => data !== classic);
  const sourceUrls = new Set();
  const diagramIds = new Set();
  assert.equal(payload(read(`${route}/index.html`)).classicProblems, undefined);
  assert.equal(catalog.length, 9);
  assert.deepEqual(catalog.flatMap(group => group.problems.map(problem => problem.id)), [...byId.keys()]);
  for (const { chapter, lessons, questions, movedProblems, classicProblems } of earlier) {
    assert.ok(questions.every(item => !item.catalogTitle));
    assert.equal(classicProblems, undefined);
    const problems = catalog.find(entry => entry.id === chapter.id).problems;
    assert.deepEqual(movedProblems, problems.map(({ id, conceptId }) => ({ id, conceptId })));
    for (const problem of problems) {
      const question = byId.get(problem.id);
      assert.equal(question.group, '经典算法题');
      assert.equal(problem.title, question.catalogTitle);
      assert.equal(problem.topic, lessons.sections.find(topic => topic.id === question.conceptId).title);
      assert.equal(problem.topic, topics.sections.find(topic => topic.id === question.conceptId).title);
      assert.equal(question.lessonHref, `${chapter.id}.html#${question.lessonAnchor || question.conceptId}`);
      assert.match(problem.difficulty, /^(简单|中等|困难)$/);
      assert.equal(question.type, 'case');
      assert.ok(question.prompts.length >= 2, problem.id);
      assert.ok([...question.explanationSupplement.matchAll(/\bO\(/g)].length >= 2, problem.id);
      assert.match(question.source.basisUrl, /^https:\/\/(?:leetcode\.cn\/problems\/[a-z-]+\/|www\.nowcoder\.com\/practice\/[a-f\d]+)$/);
      assert.ok(!sourceUrls.has(question.source.basisUrl), problem.id);
      sourceUrls.add(question.source.basisUrl);
      if (question.solutionTable) {
        const { caption, headers, rows } = question.solutionTable;
        assert.ok(caption && rows.length >= 2);
        assert.ok(rows.every(row => row.length === headers.length));
        diagramIds.add(problem.id);
      }
      if (problem.id === 'ds-classic-number-of-islands') {
        assert.match(question.solutionExamples.output, /^DFS: 4\nBFS: 4$/);
      }
    }
  }
  assert.equal(published.length, 30);
  assert.equal(sourceUrls.size, 30);
  assert.equal([...sourceUrls].filter(url => url.includes('nowcoder')).length, 2);
  for (const id of ['number-of-islands', 'rotting-oranges', '0-1-knapsack', 'complete-knapsack', 'edit-distance']) {
    assert.ok(diagramIds.has(`ds-classic-${id}`), id);
  }
});

test('ring queue fills, wraps to zero, retrieves in order and reports empty', () => {
  const trace = ringTrace(4, [
    ['push', 'A'], ['push', 'B'], ['push', 'C'], ['push', 'ignored'],
    ['pop'], ['push', 'D'], ['pop'], ['pop'], ['pop'], ['pop'],
  ]);
  assert.match(trace[4].text, /加入 ignored 失败/);
  assert.match(trace[6].text, /rear 前进到 0/);
  assert.deepEqual(trace.slice(5).flatMap(step => step.text.match(/取出 [A-Z]/) || []), ['取出 A','取出 B','取出 C','取出 D']);
  assert.match(trace.at(-1).text, /出队失败/);
});

test('KMP reuses multiple prefixes, finds overlaps and handles an empty pattern', () => {
  assert.deepEqual(prefixTable('ABABAC'), [0,0,1,2,3,0]);
  const match = kmpTrace('ABABAXABABAC', 'ABABAC');
  assert.deepEqual(match.matches, [6]);
  assert.equal(match.steps.filter(step => /回退/.test(step.text)).length, 3);
  assert.deepEqual(kmpTrace('AAAAA', 'AAA').matches, [0,1,2]);
  assert.deepEqual(kmpTrace('A', '').matches, [0]);
  assert.deepEqual(kmpTrace('', 'A').matches, []);
});

test('graph demos preserve discovery order and report disconnected distances', () => {
  const vertices = [['A',1,1],['B',2,1],['C',3,1],['D',4,1],['E',5,1]];
  const graph = { vertices, edges: [['A','B'],['A','C'],['B','D']] };
  assert.deepEqual(traverse(graph, 'A', true).order, ['A','B','C','D']);
  assert.deepEqual(traverse(graph, 'A', false).order, ['A','B','D','C']);
  const shortest = dijkstraTrace({ vertices, edges: [['A','B',1],['A','C',6],['B','C',2],['C','D',3]] }, 'A');
  assert.deepEqual(shortest.distance, { A: 0, B: 1, C: 3, D: 6, E: Infinity });
  assert.equal(shortest.predecessor.C, 'B');
  assert.match(shortest.steps.at(-1).text, /不可达/);
});

test('rotation, B-tree transitions and quicksort end in the illustrated state', () => {
  for (const rotation of ['LL','RR','LR','RL']) {
    const trace = avlTrace(rotation);
    assert.equal(trace.length, rotation[0] === rotation[1] ? 4 : 5);
    assert.deepEqual(trace.at(-1).graph.edges, [['20','10'],['20','30']]);
  }
  assert.deepEqual(btreeTrace('split').at(-1).rows, [['父页','[20]'],['左孩子','[10]'],['右孩子','[30]']]);
  assert.deepEqual(btreeTrace('borrow').at(-1).rows, [['父页','[30]'],['左孩子','[20]'],['右孩子','[40]']]);
  assert.deepEqual(btreeTrace('merge').at(-1).rows, [['父页','[20,30]'],['左孩子','无'],['右孩子','无']]);
  assert.deepEqual(quickTrace([6,2,7,1,4,4]).values, [1,2,4,4,6,7]);
  assert.deepEqual(quickTrace([]).values, []);
});
