'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const quiz = require('../src/quiz.js');
const coverage = require('../courses/computer/organization/source-coverage.json');
const questionCoverage = require('../courses/computer/organization/question-coverage.json');
const supplement = require('../courses/computer/organization/supplement-review.json');

const dist = path.resolve(__dirname, '..', 'dist');
const route = 'computer/organization';
const courseDir = path.resolve(__dirname, '..', 'courses', route);
const titles = ['计算机系统概述', '数据表示', '运算方法和运算器', '存储器', '指令系统', '中央处理器', '总线', '输入输出系统'];
const sectionCounts = [7, 5, 6, 8, 5, 7, 5, 4];
const normalized = text => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

function readPage(file) {
  const html = fs.readFileSync(path.join(dist, file), 'utf8');
  const data = JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
  return { html, data };
}

test('computer organization preserves the pinned chapter order and links all lessons, diagrams, and questions', () => {
  const { data: domain } = readPage('computer/index.html');
  const { data: catalog } = readPage(`${route}/index.html`);
  assert.ok(domain.domain.courses.includes(route));
  assert.deepEqual(catalog.course.chapters.map(chapter => chapter.title), titles);
  assert.equal(coverage.revision, '672b98ae21c5cefc3d6aa463be18c4acdae36801');
  const allQuestions = new Set();
  const addedQuestions = new Map();
  const supplementalQuestions = new Map(supplement.questions.map(question => [question.id, question]));
  const interactive = new Set();
  const links = [];
  const sectionTargets = new Map();
  for (const [index, entry] of coverage.chapters.entries()) {
    const { chapter: id, sections } = entry;
    const { html, data } = readPage(`${route}/${id}.html`);
    const originalQuestions = JSON.parse(fs.readFileSync(path.join(courseDir, 'chapters', `${id}-questions.json`), 'utf8'));
    const sectionIds = new Set(data.lessons.sections.map(section => section.id));
    const lessonAdditions = supplement.lessons.filter(item => item.chapter === id);
    const workedExamples = new Map(lessonAdditions.flatMap(item =>
      item.additions.map(addition => [addition.anchor, { ...addition, section: item.section }])));
    const reviewedFigures = supplement.figureReview.figures.filter(figure => figure.chapter === id);
    const reviewedSections = supplement.lessonReview.sections.filter(item => item.chapter === id);
    const detailedSections = supplement.detailReview.sections.filter(item => item.chapter === id);
    const walkthroughSections = supplement.walkthroughReview.sections.filter(item => item.chapter === id);
    assert.deepEqual(lessonAdditions.map(item => item.section), [...sectionIds]);
    assert.deepEqual(reviewedSections.map(item => item.section), [...sectionIds]);
    assert.deepEqual(detailedSections.map(item => item.section), [...sectionIds]);
    assert.deepEqual(walkthroughSections.map(item => item.section), [...sectionIds]);
    assert.ok(workedExamples.size >= 1);
    const bodyIds = data.lessons.sections.flatMap(section =>
      Array.from(section.bodyHtml.matchAll(/\sid="([^"]+)"/g), ([, anchor]) => anchor));
    assert.equal(new Set(bodyIds).size, bodyIds.length, `duplicate body ID in chapter ${id}`);
    sectionTargets.set(id, new Set([...sectionIds, ...bodyIds]));
    assert.equal(data.chapter.title, titles[index]);
    assert.equal(data.chapter.number, index + 1);
    assert.equal(sectionIds.size, sectionCounts[index]);
    const entryLinks = [...data.lessons.introduction.matchAll(/href="#([^"]+)"/g)].map(([, anchor]) => anchor);
    assert.ok(entryLinks.length >= 2 && entryLinks.every(anchor => bodyIds.includes(anchor)), id);
    assert.deepEqual(data.lessons.sections.map(section => section.id), sections.map(section => section.anchor));
    assert.deepEqual(data.lessons.sections.map(section => section.title), sections.map(section => section.title));
    assert.deepEqual(sections.map(section => section.number),
      Array.from({ length: sectionCounts[index] }, (_, sectionIndex) => `${index + 1}.${sectionIndex + 1}`));

    for (const [i, section] of data.lessons.sections.entries()) {
      assert.ok(section.bodyHtml.startsWith(`<h4 class="lesson-detail organization-entry" id="beginner-${section.id}">`));
      assert.match(section.bodyHtml, /<figure class="organization-figure">.*<svg /);
      assert.doesNotMatch(section.bodyHtml, /&lt;a\s/);
      assert.doesNotMatch(section.example, /(?:见|参见)\s*[。，]/);
      assert.ok(section.example && section.keyTakeaway && section.pitfall);
      assert.ok(sections[i].sourceUrl.includes(coverage.revision));
      const lessonText = normalized(section.bodyHtml.replace(/<[^>]*>/g, ' '));
      for (const heading of sections[i].sourceHeadings) {
        const subject = heading.replace(/^\d+(?:\.\d+)+\s*/, '').replace(/（不在考纲）$/, '');
        assert.ok(lessonText.includes(normalized(subject)), `${section.title}: ${heading}`);
      }
      links.push(...section.bodyHtml.matchAll(/href="\.\/(\d{2})\.html#([a-z-]+)"/g));
      assert.ok(Array.from(section.bodyHtml.matchAll(/href="#([a-z-]+)"/g))
        .every(([, anchor]) => sectionTargets.get(id).has(anchor)), section.title);
      const { explanations } = detailedSections[i];
      assert.ok(explanations.length);
      for (const { anchor, title, figure } of explanations) {
        const block = section.bodyHtml.split(`id="${anchor}">`, 2)[1]?.split('</figure>', 1)[0];
        assert.ok(block?.startsWith(`${title}</h5>\n<p>`), anchor);
        assert.equal(block.split('<p>').length, 3, anchor);
        assert.ok(block.includes(`aria-labelledby="${figure}"`), anchor);
      }
      const { checkedFigures, explanations: walkthroughs } = walkthroughSections[i];
      const figures = Array.from(section.bodyHtml.matchAll(/<figure\b[\s\S]*?<\/figure>/g), ([figure]) => figure);
      assert.equal(figures.length, checkedFigures, section.id);
      assert.ok(walkthroughs.length, section.id);
      assert.deepEqual(figures.flatMap((figure, index) =>
        figure.includes('class="organization-figure-steps"') ? [index + 1] : []),
      walkthroughs.map(item => item.figure), section.id);
      for (const { figure, labelId, steps } of walkthroughs) {
        const reading = figures[figure - 1];
        if (labelId) assert.ok(reading.includes(`aria-labelledby="${labelId}"`), labelId);
        const list = reading.match(/<figcaption>[^<]*\s*<ol class="organization-figure-steps">([\s\S]+)<\/ol><\/figcaption>/);
        assert.equal(list?.[1].split('<li>').length - 1, steps, `${section.id} figure ${figure}`);
        assert.ok(steps >= 2);
      }
    }
    assert.ok(data.chapter.visuals.length >= 1, `chapter ${id} should have at least 1 interactive visual`);
    assert.match(data.lessons.sections.map(s => s.bodyHtml).join('\n'), /<table class="reference-table">/, `chapter ${id} should have a reference table`);
    assert.deepEqual(data.lessons.mindmap.map(node => node.target), [...sectionIds]);
    for (const branch of data.lessons.mindmap) {
      assert.ok(branch.children.length);
      for (const topic of branch.children) {
        assert.doesNotMatch(topic.label, /[？?]|自查|自测|练习|导读|^(?:为什么|怎样|怎么|先看)/);
        assert.ok(topic.children.length > 0);
      }
      const leaves = branch.children.flatMap(topic => topic.children);
      assert.ok(leaves.length >= 2);
      assert.ok(leaves.some(leaf => leaf.highlight));
      assert.ok(leaves.every(leaf => leaf.target === branch.target && leaf.label.trim() && !leaf.children));
      assert.ok(leaves.every(leaf => !/[？?]/.test(leaf.label)));
      const newLeaves = leaves.filter(leaf => leaf.lessonAnchor);
      const expectedAnchors = [`beginner-${branch.target}`];
      expectedAnchors.push(...[...workedExamples.entries()]
        .filter(([, example]) => example.section === branch.target).map(([anchor]) => anchor));
      expectedAnchors.push(...reviewedFigures.filter(figure => figure.section === branch.target).map(figure => figure.anchor));
      expectedAnchors.push(...reviewedSections.filter(item => item.section === branch.target).map(item => item.anchor));
      expectedAnchors.push(...detailedSections.find(item => item.section === branch.target).explanations.map(item => item.anchor));
      assert.deepEqual(newLeaves.map(leaf => leaf.lessonAnchor), expectedAnchors);
      assert.ok(newLeaves.every(leaf => leaf.highlight));
    }

    for (const visual of data.chapter.visuals) {
      assert.ok(sectionIds.has(visual.sectionId));
      assert.ok(!interactive.has(visual.type));
      assert.match(html, /assets\/visuals\/organization-visuals\.js/);
      interactive.add(visual.type);
    }
    const scored = data.questions.filter(quiz.isScored);
    assert.ok(scored.length >= 12);
    assert.deepEqual(new Set(scored.map(question => question.conceptId)), sectionIds);
    assert.ok(data.questions.some(question => question.type === 'case'));
    assert.deepEqual(data.questions.slice(0, 13).map(question => question.id),
      Array.from({ length: 13 }, (_, i) => `co-${id}-${String(i + 1).padStart(2, '0')}`));
    assert.ok(originalQuestions.some(question => question.source), id);
    for (const [i, question] of data.questions.entries()) {
      assert.equal(question.number, i + 1);
      assert.ok(!allQuestions.has(question.id), question.id);
      allQuestions.add(question.id);
      assert.ok(sectionIds.has(question.conceptId));
      assert.ok(question.explanationSupplement);
      if (quiz.isScored(question)) {
        assert.equal(new Set(Object.values(question.options)).size, 4);
        for (const key of Object.keys(question.options)) {
          assert.equal(quiz.grade(question, [key]), question.answer.includes(key));
        }
      } else {
        assert.ok(question.prompts.length >= 2);
      }
      assert.equal(question.id, originalQuestions[i].id);
      assert.equal(question.source, undefined);
      if (question.id.startsWith('co-supp-')) {
        const entry = supplementalQuestions.get(question.id);
        assert.equal(entry?.chapter, id);
        assert.equal(entry.section, question.conceptId);
        assert.equal(entry.anchor, question.lessonAnchor || question.conceptId);
        if (question.lessonAnchor) assert.equal(workedExamples.get(question.lessonAnchor)?.section, question.conceptId);
      }
      const source = originalQuestions[i].source;
      if (source) {
        const { year, number, url } = source;
        assert.ok(Number.isInteger(year) && year >= 2009);
        assert.ok(Number.isInteger(number) && number >= 1);
        if (question.id.startsWith('co-bank-')) {
          assert.equal(question.id, `co-bank-${year}-${number}`);
          assert.ok(Number.isInteger(source.paperPage) && source.paperPage >= 1);
          assert.ok(Number.isInteger(source.answerPage) && source.answerPage >= 1);
          addedQuestions.set(question.id, { question, source });
        } else {
          assert.ok(url.endsWith(`/${year}/#${number}`));
        }
      }
      if (question.figure) {
        assert.ok(question.figure.alt);
        assert.ok(fs.existsSync(path.join(dist, question.figure.asset)));
        assert.ok(html.includes(`as="image" href="../../${question.figure.asset}"`));
      }
    }
    for (const [anchor, example] of workedExamples) {
      const body = data.lessons.sections.find(section => section.id === example.section).bodyHtml;
      assert.ok(body.includes(`id="${anchor}"`) && body.includes(`aria-labelledby="${anchor}-title"`));
      assert.ok(example.references.length >= 1);
      assert.ok(example.questions.some(id => scored.some(question => question.id === id && question.lessonAnchor === anchor)));
    }
    for (const { anchor, caption, section } of reviewedFigures) {
      const body = data.lessons.sections.find(lesson => lesson.id === section).bodyHtml;
      assert.ok(body.includes(`id="${anchor}"`) && body.includes(`aria-labelledby="${anchor}-title"`));
      assert.ok(body.includes(caption));
    }
    for (const { anchor, section, figures } of reviewedSections) {
      const body = data.lessons.sections.find(lesson => lesson.id === section).bodyHtml;
      assert.ok(body.includes(`class="lesson-detail" id="${anchor}"`));
      assert.ok(figures.length);
      for (const figure of figures) {
        assert.ok(body.includes(`aria-labelledby="${figure.id}-title"`) && body.includes(figure.caption));
      }
    }
  }
  assert.equal(supplementalQuestions.size, supplement.questions.length);
  assert.ok(supplement.questions.every(question => allQuestions.has(question.id)));
  assert.equal(allQuestions.size, 339 + supplementalQuestions.size);
  assert.equal(addedQuestions.size, 235);
  assert.deepEqual(questionCoverage.years.map(item => item.year),
    Array.from({ length: 18 }, (_, i) => 2009 + i));
  for (const { year, paper, answers, choices, cases } of questionCoverage.years) {
    for (const document of [paper, answers]) {
      assert.equal(new URL(document.url).hostname, 'eze-root.github.io');
      assert.match(document.sha256, /^[a-f0-9]{64}$/);
    }
    assert.deepEqual(Object.keys(choices).map(Number),
      Array.from({ length: year === 2009 ? 12 : 11 }, (_, i) => (year === 2009 ? 11 : 12) + i));
    assert.equal(cases.length, 2);
    for (const [number, answer] of Object.entries(choices)) {
      const found = addedQuestions.get(`co-bank-${year}-${number}`);
      assert.equal(found?.question.type, 'single', `${year}/${number}`);
      assert.deepEqual(found.question.answer, [answer]);
      assert.equal(found.source.referenceAnswer, answer);
    }
    for (const number of cases) {
      const found = addedQuestions.get(`co-bank-${year}-${number}`);
      assert.equal(found?.question.type, 'case', `${year}/${number}`);
      assert.ok(found.question.prompts.length >= 2);
    }
  }
  assert.deepEqual(
    [...interactive].sort(),
    ['co-add-sub', 'co-addressing', 'co-bus', 'co-cache', 'co-dma', 'co-float', 'co-perf', 'co-pipeline', 'co-tlb']
  );
  for (const [, id, target] of links) assert.ok(sectionTargets.get(id)?.has(target), `${id}#${target}`);
  const { data: storage } = readPage(`${route}/04.html`);
  const cache = storage.lessons.mindmap.find(branch => branch.target === 'cache');
  assert.ok(cache.children.find(topic => topic.label === '地址映射').children
    .some(leaf => leaf.label.includes('标记 20 位、组号 6 位、块内偏移 6 位')));
});

test('computer organization reconciles the supplemental source inventory and keeps audit data internal', () => {
  assert.equal(supplement.lessonSources.length, 14);
  assert.equal(supplement.lessons.length, 47);
  const totals = {};
  const sourceItems = Object.entries(supplement.items);
  assert.equal(Object.keys(supplement.pages).length, 31);
  for (const [page, entry] of Object.entries(supplement.pages)) {
    const items = sourceItems.filter(([key]) => key.startsWith(page + '/')).map(([, item]) => item);
    assert.equal(items.length + entry.outOfScope.length, entry.checked);
    assert.equal(new URL(entry.url).hostname, 'csgraduates.com');
    if (!page.startsWith('topic-')) {
      const expected = Array.from({ length: 47 }, (_, index) => index + 1);
      if (page === 'sim-8') expected.splice(15, 0, 16);
      assert.deepEqual([...items.map(item => item.number), ...entry.outOfScope].sort((a, b) => a - b), expected);
    }
    const decisions = {};
    for (const item of items) {
      assert.ok(item.fragment && item.reason);
      decisions[item.decision] = (decisions[item.decision] || 0) + 1;
      if (item.sameAs) assert.ok(supplement.items[item.sameAs]);
    }
    assert.deepEqual(decisions, entry.decisions);
    for (const [key, count] of Object.entries({ ...decisions, outOfScope: entry.outOfScope.length })) {
      totals[key] = (totals[key] || 0) + count;
    }
  }
  assert.deepEqual(totals, supplement.decisionTotals);
  for (const question of supplement.questions) {
    for (const ref of question.refs) {
      const item = supplement.items[ref];
      assert.equal(item?.decision, 'included');
      assert.ok(item.questions.includes(question.id));
    }
  }
  assert.ok(!fs.existsSync(path.join(dist, route, 'supplement-review.json')));
  const reviewedPages = new Set(supplement.figureReview.pages.map(page => page.url));
  for (const entry of [...supplement.figureReview.figures, ...supplement.figureReview.corrections]) {
    assert.ok(reviewedPages.has(entry.url), entry.url);
  }
  const referenceHeadings = supplement.figureReview.pages.flatMap(page =>
    page.headings.slice(1).map(heading => [page.url, heading]));
  assert.deepEqual(supplement.lessonReview.topics.map(({ url, heading }) => [url, heading]), referenceHeadings);
  const referenceTopics = new Set(supplement.figureReview.pages.flatMap(page =>
    page.headings.map(heading => [page.url, heading].join('\n'))));
  const reviewedLessons = new Map(supplement.lessonReview.sections.map(item => [item.section, item]));
  for (const topic of supplement.lessonReview.topics) {
    const lesson = reviewedLessons.get(topic.section);
    assert.equal(topic.chapter, lesson.chapter);
    assert.equal(topic.anchor, topic.coverage === 'expanded' ? lesson.anchor : lesson.section);
  }
  for (const { references } of reviewedLessons.values()) {
    assert.ok(references.length);
    for (const { url, headings } of references) {
      for (const heading of headings) assert.ok(referenceTopics.has([url, heading].join('\n')), heading);
    }
  }
  assert.deepEqual(supplement.detailReview.topics.map(({ url, heading }) => [url, heading]), referenceHeadings);
  const explanations = new Map(supplement.detailReview.sections.flatMap(section =>
    section.explanations.map(explanation => [explanation.anchor, { ...explanation, section: section.section }])));
  for (const { anchor, section, figure, sourceFigures } of supplement.detailReview.topics) {
    assert.equal(explanations.get(anchor)?.section, section);
    assert.equal(explanations.get(anchor)?.figure, figure);
    assert.ok(Number.isInteger(sourceFigures) && sourceFigures >= 0);
  }
  for (const { url, heading, anchors } of supplement.detailReview.overviewFigures) {
    assert.ok(referenceTopics.has([url, heading].join('\n')));
    assert.ok(anchors.length && anchors.every(anchor => explanations.has(anchor)));
  }
  assert.equal([...supplement.detailReview.topics, ...supplement.detailReview.overviewFigures]
    .reduce((sum, topic) => sum + topic.sourceFigures, 0), 268);
  assert.equal(supplement.walkthroughReview.sourcePages, reviewedPages.size);
});

test('public organization pages and shared entries omit source links and use neutral course wording', () => {
  const publicPages = [
    'index.html',
    'computer/index.html',
    `${route}/index.html`,
    ...coverage.chapters.map(({ chapter }) => `${route}/${chapter}.html`),
  ];
  for (const file of publicPages) {
    const { html } = readPage(file);
    assert.doesNotMatch(html, /408|考研|考纲|真题|统考|考试|原笔记/, file);
    assert.doesNotMatch(html, /github\.com\/(?:Destinnnnn\/Note|ddy-ddy\/)|csgraduates\.com|eze-root\.github\.io|pgcode\.cn|static\.kaoyan\.cn/i, file);
  }
});
