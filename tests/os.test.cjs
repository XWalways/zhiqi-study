'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { roundRobin, replacementTrace, clockTrace, diskRoute } = require('../src/visuals/os-visuals.js');
const quiz = require('../src/quiz.js');
const course = require('../courses/computer/os/course.json');
const coverage = require('../courses/computer/os/source-coverage.json');

const dist = path.resolve(__dirname, '..', 'dist');
const read = relative => fs.readFileSync(path.join(dist, relative), 'utf8');
const payload = html => JSON.parse(html.match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
const route = 'computer/os';
const chapterData = () => course.chapters.map(({ id }) => payload(read(`${route}/${id}.html`)));
const figureMarkup = /<figure\b(?=[^>]*\bclass="lesson-figure")(?=[^>]*\bdata-os-(compact|wide|fit)\b)[^>]*>(.*?)<\/figure>/gs;

test('the OS catalog and five chapters offer anchored detailed maps and offline-safe illustrations', () => {
  const expected = ['计算机系统概述','进程与线程','内存管理','文件管理','输入输出管理'];
  assert.deepEqual(payload(read(`${route}/index.html`)).course.chapters.map(ch => ch.title), expected);
  assert.ok(payload(read('index.html')).site.courses.some(entry => entry.route === route));
  assert.ok(payload(read('computer/index.html')).domain.courses.includes(route));
  assert.equal(coverage.pdfs.length, 7);

  const diagrams = [];
  let figureCount = 0;
  for (const { chapter, lessons } of chapterData()) {
    assert.equal(chapter.title, expected[chapter.number - 1]);
    assert.match(lessons.introduction, /编辑器/);
    assert.ok([...lessons.introduction.matchAll(/href="#([^"]+)"/g)].length >= 3);
    assert.deepEqual(lessons.mindmap.map(node => node.target), lessons.sections.map(section => section.id));
    diagrams.push(...chapter.visuals.map(visual => visual.type));
    for (const [index, section] of lessons.sections.entries()) {
      const entry = section.id === 'disk-scheduling' ? `${section.id}-basics` : `${section.id}-beginner`;
      assert.ok(section.bodyHtml.startsWith(`<h4 id="${entry}" class="lesson-detail os-lesson-entry">`), entry);
      const figures = [...section.bodyHtml.matchAll(figureMarkup)];
      assert.ok(figures.length, section.id);
      figureCount += figures.length;
      for (const match of figures) {
        const [figure, layout, markup] = match;
        if (layout === 'compact') assert.match(markup, /class="os-figure-mobile"/);
        else assert.doesNotMatch(markup, /class="os-figure-mobile"/);
        const reading = section.bodyHtml.slice(match.index + figure.length)
          .match(/^\s*<div class="os-figure-reading">(.*?)<\/div>/s);
        assert.ok(reading, figure.match(/\bid="([^"]+)"/)?.[1]);
        assert.match(reading[1], /<p>.+?<\/p>\s*<ol>/s);
        assert.ok([...reading[1].matchAll(/<li>.+?<\/li>/gs)].length >= 3, reading[1]);
      }
      assert.match(section.bodyHtml, /<svg [^>]*role="img"[^>]*>/);
      assert.match(section.bodyHtml, /<figcaption>[^<]+<\/figcaption>/);
      assert.doesNotMatch(section.bodyHtml, /<(?:img|iframe)[^>]*src="https?:\/\//);
      assert.ok(section.example && section.keyTakeaway && section.pitfall);
      assert.ok(section.bodyHtml.includes(`id="${section.id}-example"`));
      const anchors = new Set([...section.bodyHtml.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]));
      const branch = lessons.mindmap[index];
      assert.equal(branch.children[0].lessonAnchor, entry);
      assert.ok(branch.children.length >= 3);
      for (const topic of branch.children) {
        assert.doesNotMatch(topic.label, /[？?]|自查|自测|练习|导读|^(?:为什么|怎样|怎么|先看)/);
        assert.ok(anchors.has(topic.lessonAnchor), topic.lessonAnchor);
        assert.ok(topic.children.length >= 2);
        for (const leaf of topic.children) {
          assert.ok(anchors.has(leaf.lessonAnchor), leaf.lessonAnchor);
          assert.ok(leaf.label.length > 10, leaf.label);
          assert.doesNotMatch(leaf.label, /[？?]/);
        }
      }
    }
    if (chapter.visuals.length) {
      const html = read(`${route}/${chapter.id}.html`);
      assert.match(html, /assets\/visuals\/os-visuals\.js\?v=os-8/);
      for (const visual of chapter.visuals) {
        assert.ok(lessons.sections.some(section => section.id === visual.sectionId));
      }
    }
  }
  assert.equal(figureCount, 159);
  assert.deepEqual(diagrams.sort(), ['os-disk-schedule','os-producer-consumer','os-replacement','os-round-robin']);
});

test('OS explains key abbreviations in Chinese before figure and map reading', () => {
  const chapters = chapterData();
  for (const [chapter, section, id, name, abbreviation, figure] of [
    [1, 'os-role', 'cpu', '中央处理器', 'CPU', 'os-fig-machine'],
    [2, 'process-states', 'pcb', '进程控制块', 'PCB', 'os02-fig-pcb-fields'],
    [2, 'threads-ipc', 'tcb', '线程控制块', 'TCB', 'os02-fig-pcb-tcb'],
    [3, 'paging', 'tlb', '快表', 'TLB', 'os-memory-translation-cache'],
    [4, 'file-system', 'vfs', '虚拟文件系统', 'VFS', 'file-system-vfs-dispatch'],
    [5, 'io-stack', 'dma', '直接存储器访问', 'DMA', 'os-fig-io-stack'],
  ]) {
    const { sections, mindmap } = chapters[chapter - 1].lessons;
    const lesson = sections.find(item => item.id === section);
    const firstDefinition = lesson.bodyHtml.indexOf(`<dfn id="os-term-${id}">${name}（${abbreviation}）</dfn>`);
    const illustration = [...lesson.bodyHtml.matchAll(figureMarkup)].find(([html]) => html.includes(`id="${figure}"`));
    assert.ok(illustration && firstDefinition >= 0 && firstDefinition < illustration.index, abbreviation);
    assert.ok(!lesson.bodyHtml.slice(0, firstDefinition).includes(abbreviation), abbreviation);
    assert.ok(!illustration[0].includes(abbreviation), illustration[0].match(/<title>(.*?)<\/title>/)?.[1]);
    const labels = ({ label, children = [] }) => [label, ...children.flatMap(labels)];
    assert.ok(labels(mindmap.find(node => node.target === section)).every(label => !label.includes(abbreviation)));
  }
});

test('all reference course pages and selected OS graph topics have live local coverage', () => {
  const courseRoot = 'https://csgraduates.com/operating_system/';
  const graphRoot = 'https://csgraduates.com/study_methods/knowledge_graph/';
  const publicLessons = {
    concepts: ['concept', 'environment', 'structure'],
    process: ['process_thread', 'scheduling', 'sync', 'problem', 'deadlock'],
    memory: ['concepts', 'management'],
    files: ['file', 'dir', 'file_system'],
    io_device: ['devices', 'management', 'disks'],
  };
  const graphNames = ['cpu_instruction', 'io_system', 'process_sync', 'program_execution_memory', 'storage'];
  const expectedPages = [courseRoot, graphRoot,
    ...Object.entries(publicLessons).flatMap(([group, lessons]) =>
      [courseRoot + group + '/', ...lessons.map(lesson => courseRoot + group + '/' + lesson + '/')]),
    ...graphNames.map(name => graphRoot + name + '/'),
  ].sort();
  const pages = coverage.lessonCoverage.pages;
  assert.deepEqual(pages.map(page => page.sourceUrl).sort(), expectedPages);
  const anchors = new Map();
  const figures = new Set();
  for (const { chapter, lessons } of chapterData()) {
    const names = new Set();
    for (const section of lessons.sections) {
      names.add(section.id);
      for (const [, id] of section.bodyHtml.matchAll(/\sid="([^"]+)"/g)) names.add(id);
      for (const [, id] of section.bodyHtml.matchAll(/<figure\b[^>]*\bid="([^"]+)"/g)) {
        assert.ok(!figures.has(id), id);
        figures.add(id);
      }
    }
    for (const [, anchor] of lessons.introduction.matchAll(/href="#([^"]+)"/g)) assert.ok(names.has(anchor), anchor);
    anchors.set(chapter.id, names);
  }
  for (const page of pages) {
    assert.ok(page.items.length, page.sourceUrl);
    for (const entry of page.items) {
      assert.ok(entry.topic, page.sourceUrl);
      assert.ok(anchors.get(entry.chapter)?.has(entry.lessonAnchor), entry.lessonAnchor);
      if (entry.figures.length) assert.ok(entry.figurePurpose, entry.lessonAnchor);
      for (const figure of entry.figures) assert.ok(figures.has(figure), figure);
    }
  }
  const sourceFigures = new Set();
  for (const { sourceUrl, figures: reviewed } of coverage.figureReview.pages) {
    const page = pages.find(page => page.sourceUrl === sourceUrl);
    assert.ok(page, sourceUrl);
    for (const entry of reviewed) {
      assert.ok(entry.sourceAnchor === '' || page.items.some(item => item.sourceAnchor === entry.sourceAnchor), entry.sourceAnchor);
      assert.ok(Number.isSafeInteger(entry.sourceFigure) && entry.sourceFigure >= 1);
      const id = `${sourceUrl}#${entry.sourceAnchor}:${entry.sourceFigure}`;
      assert.ok(!sourceFigures.has(id), id);
      sourceFigures.add(id);
      assert.ok(entry.topic && entry.figures.length, id);
      for (const figure of entry.figures) assert.ok(figures.has(figure), figure);
    }
  }
  assert.equal(sourceFigures.size, 183);
});

test('OS comparison illustrations keep shared time and address coordinates', () => {
  const sections = chapterData().flatMap(data => data.lessons.sections);
  const rectangles = (sectionId, figureId) => {
    const body = sections.find(section => section.id === sectionId).bodyHtml;
    const figure = [...body.matchAll(/<figure\b([^>]+)>(.*?)<\/figure>/gs)]
      .find(([, attributes]) => attributes.includes(`id="${figureId}"`))[2];
    return [...figure.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)"/g)]
      .map(([, x, y, width]) => [Number(x), Number(y), Number(width)]);
  };
  const cpu = rectangles('os-types', 'os-fig-batch-timing');
  const single = cpu.filter(([, y]) => y === 46);
  const multi = cpu.filter(([, y]) => y === 156);
  assert.deepEqual(single[0].filter((_, i) => i !== 1), multi[0].filter((_, i) => i !== 1));
  assert.equal(single.at(-1)[0] + single.at(-1)[2], 158 + 9 * 63);
  assert.equal(multi.at(-1)[0] + multi.at(-1)[2], 158 + 6 * 63);

  const compare = rectangles('memory-allocation', 'os-memory-fit-comparison');
  const before = compare.filter(([, y]) => y === 44).map(([x, , width]) => [x, width]);
  const after = compare.filter(([, y]) => y === 96).map(([x, , width]) => [x, width]);
  assert.deepEqual(after.slice(2), before.slice(1));
  assert.equal(after[0][1] + after[1][1], before[0][1]);
});

test('each OS source item is accounted for and each playable question is complete and linked', () => {
  const pages = [
    ...Array.from({ length: 18 }, (_, i) => `year-${2009 + i}`),
    ...Array.from({ length: 8 }, (_, i) => `sim-${i + 1}`),
    ...['cpu_schedule','deadlock','memory','process'].map(group => `topic-${group}`),
  ];
  assert.deepEqual(coverage.sources.map(source => source.id).sort(), pages.sort());
  assert.ok(!fs.existsSync(path.join(dist, route, 'source-coverage.json')));
  const questions = new Map();
  for (const { chapter, lessons, questions: published } of chapterData()) {
    const local = require(`../courses/computer/os/chapters/${chapter.id}-questions.json`);
    const sections = new Set(lessons.sections.map(section => section.id));
    assert.equal(local.length, published.length);
    for (const [i, question] of local.entries()) {
      assert.ok(!questions.has(question.id), question.id);
      assert.equal(question.number, i + 1);
      assert.ok(sections.has(question.conceptId), question.id);
      assert.ok(question.stem && question.explanationSupplement, question.id);
      assert.equal(published[i].source.basisUrl, question.source.references[0].url);
      if (question.type === 'case') {
        assert.ok(question.prompts.length > 0);
        assert.ok(!quiz.isScored(question));
      } else {
        assert.ok(quiz.isScored(question), question.id);
        assert.ok(quiz.grade(question, question.answer), question.id);
        assert.ok(Object.values(question.options).every(value => value.trim()), question.id);
      }
      if (question.material) {
        assert.ok(question.material.headers.length);
        assert.ok(question.material.rows.every(row => row.length === question.material.headers.length), question.id);
      }
      questions.set(question.id, question);
    }
  }
  const allRefs = new Set();
  const playable = new Set();
  for (const source of coverage.sources) {
    assert.ok(source.items.length, source.id);
    for (const item of source.items) {
      assert.ok(!allRefs.has(item.ref), item.ref);
      allRefs.add(item.ref);
      if (['held', 'excluded'].includes(item.status)) {
        assert.ok(item.reason && !item.questionId, item.ref);
        continue;
      }
      assert.ok(['published','duplicate'].includes(item.status), item.ref);
      const entry = questions.get(item.questionId);
      assert.ok(entry, item.ref);
      assert.ok(entry.source.references.some(ref => ref.ref === item.ref && new URL(ref.url).hash === '#' + item.anchor), item.ref);
      if (item.status === 'published') {
        assert.ok(!playable.has(entry.id), entry.id);
        assert.equal(entry.source.references[0].ref, item.ref);
        playable.add(entry.id);
      }
    }
  }
  assert.ok(allRefs.size >= 550);
  assert.equal(playable.size, questions.size);
});

test('OS demos reproduce scheduling, Belady anomaly and charged disk endpoints', () => {
  const tasks = [
    { name: 'A', arrival: 0, service: 5 },
    { name: 'B', arrival: 1, service: 2 },
    { name: 'C', arrival: 2, service: 1 },
  ];
  const rr = roundRobin(tasks, 2);
  assert.deepEqual(rr.slices.map(slice => [slice.name, slice.start, slice.end]),
    [['A', 0, 2], ['B', 2, 4], ['C', 4, 5], ['A', 5, 7], ['A', 7, 8]]);
  assert.deepEqual(rr.slices[0].queue, ['B','C','A']);
  assert.deepEqual([...rr.finished], [['B', 4], ['C', 5], ['A', 8]]);
  assert.equal(roundRobin([{ name: 'P', arrival: 3, service: 1 }], 2).slices[0].end, 3);

  const references = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
  assert.equal(replacementTrace(references, 3, 'FIFO').at(-1).faults, 9);
  assert.equal(replacementTrace(references, 4, 'FIFO').at(-1).faults, 10);
  assert.equal(replacementTrace(references, 3, 'LRU').at(-1).faults, 10);
  assert.equal(replacementTrace(references, 3, 'OPT').at(-1).faults, 7);
  for (const [policy, cylinders, expected] of [
    ['FCFS', [50, 90, 20, 75], 165],
    ['SSTF', [50, 75, 90, 20], 110],
    ['SCAN', [50, 75, 90, 99, 20], 128],
    ['C-SCAN', [50, 75, 90, 99, 0, 20], 168],
  ]) {
    const events = diskRoute([90, 20, 75], 50, 0, 99, policy, true);
    assert.deepEqual(events.map(event => event.cylinder), cylinders);
    assert.equal(events.reduce((total, event) => total + event.movement, 0), expected);
  }
  assert.deepEqual(diskRoute([90, 20, 75], 50, 0, 99, 'SCAN', false).map(e => e.cylinder), [50, 20, 0, 75, 90]);
});

test('the six disk algorithms agree with the Chinese walkthrough and count empty return trips', () => {
  const lesson = chapterData().at(-1).lessons.sections.find(section => section.id === 'disk-scheduling');
  for (const [policy, title, positions, distance] of [
    ['FCFS', '先来先服务', [50, 90, 20, 75, 35], 205],
    ['SSTF', '最短寻道时间优先', [50, 35, 20, 75, 90], 100],
    ['SCAN', '电梯算法', [50, 75, 90, 99, 35, 20], 128],
    ['C-SCAN', '循环扫描', [50, 75, 90, 99, 0, 20, 35], 183],
    ['LOOK', '按请求折返', [50, 75, 90, 35, 20], 110],
    ['C-LOOK', '按请求循环', [50, 75, 90, 20, 35], 125],
  ]) {
    const events = diskRoute([90, 20, 75, 35], 50, 0, 99, policy, true);
    assert.deepEqual(events.map(event => event.cylinder), positions);
    assert.equal(events.reduce((sum, event) => sum + event.movement, 0), distance);
    assert.ok(lesson.bodyHtml.includes(`${title}（${policy}）`));
    assert.ok(lesson.bodyHtml.includes(`<td>${title}</td><td>${positions.join(' → ')}</td>`));
  }
  const downward = diskRoute([90, 20, 75, 35], 50, 0, 99, 'C-LOOK', false);
  assert.deepEqual(downward.map(event => event.cylinder), [50, 35, 20, 90, 75]);
  assert.deepEqual(downward.filter(event => event.wrap), [
    { cylinder: 90, kind: '服务', wrap: true, movement: 70 },
  ]);
  assert.deepEqual(diskRoute([75, 90], 50, 0, 99, 'LOOK', false).map(event => event.cylinder), [50, 75, 90]);
  assert.deepEqual(diskRoute([75, 90], 50, 0, 99, 'C-LOOK', true).map(event => event.cylinder), [50, 75, 90]);
});

test('Clock grants a second chance and modified Clock chooses a clean frame before writing dirty pages', () => {
  const references = [1, 2, 3, 4].map(page => ({ page, write: page <= 2 }));
  const basic = clockTrace(references, 3, false).filter(event => event.access === 4);
  assert.deepEqual(basic.filter(event => event.kind === 'clear').map(event => event.slot), [0, 1, 2]);
  assert.equal(basic.find(event => event.kind === 'select').slot, 0);
  assert.equal(basic.find(event => event.kind === 'writeback').frames[0].page, 1);
  assert.equal(basic.at(-1).hand, 1);

  const improved = clockTrace(references, 3, true).filter(event => event.access === 4);
  assert.ok(improved.filter(event => event.kind === 'clear').every(event => event.pass === 2));
  assert.equal(improved.find(event => event.kind === 'select').slot, 2);
  assert.ok(improved.every(event => event.kind !== 'writeback'));
  assert.equal(improved.at(-1).faults, 4);

  const allDirty = clockTrace(references.map(({ page }) => ({ page, write: true })), 3, true);
  assert.equal(allDirty.find(event => event.kind === 'select').pass, 4);
  assert.equal(allDirty.at(-2).kind, 'writeback');
  assert.equal(allDirty.at(-1).frames[0].page, 4);

  const hits = clockTrace([{page: 1, write: false}, {page: 1, write: true}], 3, true);
  assert.equal(hits.at(-1).faults, 1);
  assert.equal(hits.at(-1).hand, 1);
  assert.equal(hits.at(-1).frames[0].dirty, true);
});
