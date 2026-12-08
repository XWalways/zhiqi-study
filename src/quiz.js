(function (global) {
  'use strict';
  let activeController = null;
  const unique = (values) => Array.isArray(values) ? [...new Set(values)].sort() : [];
  const isScored = (question) => question?.type === 'single' || question?.type === 'multiple';
  const hasChoices = (question) => isScored(question) || question?.type === 'pending';
  const typeLabels = {
    single: '单项选择题',
    multiple: '多项选择题 · 全部选对得分',
    discussion: '讨论题 · 不计分',
    case: '案例题 · 自评',
    pending: '答案待核对 · 不计分'
  };
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  };

  function renderMaterial(card, question) {
    if (question.problemCode) {
      const code = el('pre', 'quiz-code');
      code.append(el('code', '', question.problemCode));
      card.append(code);
    }
    if (question.figure) {
      const figure = el('figure', 'quiz-figure');
      const media = el('div', 'quiz-figure-media');
      media.tabIndex = 0;
      media.setAttribute('role', 'region');
      media.setAttribute('aria-label', '题目配图');
      const image = el('img');
      image.src = (document.body.dataset.root || './') + question.figure.asset;
      image.alt = question.figure.alt;
      media.append(image);
      figure.append(media, el('p', 'diagram-scroll-hint', '左右滑动查看完整配图。'));
      if (question.figure.caption) figure.append(el('figcaption', '', question.figure.caption));
      card.append(figure);
    }
    if (question.material) renderTable(card, question.material);
  }

  function renderTable(container, material) {
    const wrap = el('div', 'table-wrap lesson-body');
    if (material.caption) {
      wrap.tabIndex = 0;
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', material.caption);
    }
    const table = el('table');
    if (material.caption) table.append(el('caption', '', material.caption));
    const head = el('thead');
    const heading = el('tr');
    material.headers.forEach(text => {
      const cell = el('th', '', text);
      cell.scope = 'col';
      heading.append(cell);
    });
    head.append(heading);
    const body = el('tbody');
    material.rows.forEach(values => {
      const row = el('tr');
      values.forEach(text => row.append(el('td', '', text)));
      body.append(row);
    });
    table.append(head, body);
    wrap.append(table);
    container.append(wrap);
  }

  function renderStem(card, question, headingTag, id, className) {
    if (question.catalogTitle) card.append(el(headingTag, 'quiz-problem-title', question.catalogTitle));
    const stem = el(question.catalogTitle ? 'p' : headingTag, className, question.stem);
    stem.id = id;
    card.append(stem);
    return stem;
  }

  function renderCase(card, q, stem, value, readOnly) {
    if (q.prompts?.length) {
      const prompts = el('ol', 'quiz-case-prompts');
      q.prompts.forEach(prompt => prompts.append(el('li', '', prompt)));
      card.append(prompts);
    }
    const label = el('label', 'quiz-case-label', '作答草稿');
    const draft = el('textarea', 'quiz-case-draft');
    draft.rows = 4;
    draft.maxLength = 3000;
    draft.value = value || '';
    draft.readOnly = readOnly;
    draft.dataset.caseDraft = q.id;
    draft.setAttribute('aria-describedby', stem.id);
    label.append(draft);
    card.append(label);
  }

  function renderReasoning(feedback, question, headingTag, fallback) {
    feedback.append(el(headingTag, '', '解题思路'));
    const paragraphs = (question.explanationSupplement || fallback).split(/\n+/);
    paragraphs.forEach(paragraph => feedback.append(el('p', '', paragraph)));
    if (question.solutionTable) renderTable(feedback, question.solutionTable);
    if (question.solutionExamples) {
      const examples = el('section', 'ds-code-example');
      examples.append(el('p', 'muted', '双语言演示'));
      for (const [language, name] of [['python', 'Python'], ['cpp', 'C++']]) {
        const group = el('details');
        const code = el('pre', 'quiz-code');
        code.append(el('code', `language-${language}`, question.solutionExamples[language]));
        group.append(el('summary', '', name), code);
        group.open = language === 'python';
        examples.append(group);
      }
      examples.append(el('p', 'muted', '运行结果'), el('pre', 'quiz-code', question.solutionExamples.output));
      feedback.append(examples);
    }
  }

  function updateCaseDraft(drafts, id, value) {
    if (value) drafts[id] = value.slice(0, 3000);
    else delete drafts[id];
  }

  function renderBasis(feedback, question) {
    const source = question.source;
    if (!source?.basis) return;
    const row = el('p', 'muted', question.catalogTitle ? '原题来源：' : '解析依据：');
    if (source.basisUrl) {
      const link = el('a', '', source.basis);
      link.href = source.basisUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      row.append(link);
    } else row.append(document.createTextNode(source.basis));
    for (const { label, url } of source.alternate || []) {
      const link = el('a', '', label);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      row.append(document.createTextNode(' · '), link);
    }
    feedback.append(row);
  }

  function renderOptions(card, q, stem, selected, show, inputName) {
    const entries = Object.entries(q.options || {});
    if (!entries.length) return;
    const field = el('fieldset', 'quiz-options');
    field.setAttribute('aria-labelledby', stem.id);
    const choice = hasChoices(q);
    const legend = choice ? (q.type === 'multiple' ? '请选择所有符合题意的选项' : '请选择一个选项') : '讨论选项';
    field.append(el('legend', '', legend));
    entries.forEach(([key, text]) => {
      if (!choice) {
        field.append(el('div', 'quiz-option', `${key}. ${text}`));
        return;
      }
      const label = el('label', 'quiz-option');
      const input = el('input');
      input.type = q.type === 'multiple' ? 'checkbox' : 'radio';
      input.name = inputName;
      input.value = key;
      input.checked = selected.includes(key);
      input.disabled = show;
      input.dataset.qid = q.id;
      if (isScored(q) && show && q.answer.includes(key)) label.classList.add('correct');
      if (isScored(q) && show && selected.includes(key) && !q.answer.includes(key)) label.classList.add('wrong');
      label.append(input, el('span', '', `${key}. ${text}`));
      field.append(label);
    });
    card.append(field);
  }

  function grade(question, selected) {
    if (!isScored(question) || !question.options || !Array.isArray(selected) || !Array.isArray(question.answer)) return false;
    const actual = unique(selected);
    const expected = unique(question.answer);
    if (!actual.length || !expected.length || actual.some((v) => typeof v !== 'string' || !Object.hasOwn(question.options, v))) return false;
    if (question.type !== 'multiple' && actual.length !== 1) return false;
    return actual.length === expected.length && actual.every((v, i) => v === expected[i]);
  }
  function recordAttempt(state, question, selected, at) {
    if (!isScored(question) || !Array.isArray(selected) || !selected.length) return false;
    const correct = grade(question, selected);
    const previous = state.answers[question.id] || {};
    state.answers[question.id] = {
      selected: unique(selected), submitted: true, correct,
      attempts: (Number.isInteger(previous.attempts) ? previous.attempts : 0) + 1,
      everWrong: previous.everWrong === true || !correct,
      lastAnsweredAt: at || new Date().toISOString()
    };
    return true;
  }
  function testSummary(questions, drafts) {
    const graded = questions.filter(isScored);
    const summary = { total: graded.length, answered: 0, correct: 0, wrong: 0, unanswered: 0 };
    graded.forEach((q) => {
      const selected = drafts[q.id] || [];
      if (!selected.length) summary.unanswered += 1;
      else { summary.answered += 1; if (grade(q, selected)) summary.correct += 1; else summary.wrong += 1; }
    });
    return summary;
  }
  function submitTest(state, questions, at) {
    if (state.test.submitted) return false;
    questions.forEach((q) => recordAttempt(state, q, state.test.drafts[q.id] || [], at));
    state.test.submitted = true;
    return true;
  }
  function validateImport(input, questions) {
    if (!input || input.version !== 1 || !input.answers || typeof input.answers !== 'object' || Array.isArray(input.answers)) return false;
    const byId = new Map(questions.map((q) => [q.id, q]));
    return Object.entries(input.answers).every(([id, record]) => {
      const q = byId.get(id);
      return isScored(q) && record && Array.isArray(record.selected) && record.selected.length > 0 && record.selected.every((v) => Object.hasOwn(q.options, v)) &&
        (q.type === 'multiple' || unique(record.selected).length === 1) && record.correct === grade(q, record.selected) && Number.isInteger(record.attempts) && record.attempts > 0;
    });
  }

  function groupTestQuestions(questions, sections) {
    const groups = new Map(sections.map(({ id, title }) => [id, { id, title, items: [] }]));
    const other = { id: '__other__', title: '其他知识点', items: [] };
    for (const question of questions) {
      if (question.type === 'discussion') continue;
      const group = groups.get(question.conceptId) || other;
      group.items.push(question);
    }
    return [...groups.values(), other].filter(group => group.items.length);
  }

  function mount(root, config) {
    if (!root) throw new Error('Quiz root is required');
    const { questions, sections = global.STUDY_CONTENT?.lessons?.sections || [], store, onConceptJump, initialQuestionId } = config;
    const graded = questions.filter(isScored);
    const testGroups = groupTestQuestions(questions, sections);
    const testQuestions = testGroups.flatMap(group => group.items);
    const testEntries = new Map();
    for (const group of testGroups) {
      for (const question of group.items) {
        testEntries.set(question.id, { number: testEntries.size + 1, topic: group.title });
      }
    }
    const openDiscussions = new Set();
    let mode = 'practice';
    let currentId = questions.find(question => question.id === initialQuestionId)?.id ?? questions[0]?.id;
    let statusText = '';
    let sheetOverride = null;
    let activeSheetGroup = '';
    let destroyed = false;
    const button = (text, action, cls) => {
      const node = el('button', cls || 'button button-secondary', text);
      node.type = 'button'; node.dataset.action = action;
      return node;
    };
    function state() {
      const s = store.get();
      return { ...s, answers: s.answers || {}, drafts: s.drafts || {}, favorites: s.favorites || [], test: s.test || { drafts: {}, submitted: false } };
    }
    function update(mutator) {
      store.update((s) => {
        s.answers ||= {}; s.drafts ||= {}; s.favorites ||= []; s.test ||= { drafts: {}, submitted: false }; s.test.drafts ||= {};
        mutator(s);
      });
    }
    function filtered(s) {
      if (mode === 'test') return testQuestions;
      if (mode === 'wrong') return graded.filter(q => s.answers[q.id]?.everWrong);
      return questions;
    }
    function activeTestGroup() {
      return mode === 'test' ? testGroups.find(group => group.id === activeSheetGroup) : undefined;
    }
    function chosen(q, s) {
      if (mode === 'test') return s.test.drafts[q.id] || [];
      if (Object.hasOwn(s.drafts, q.id)) return s.drafts[q.id];
      return s.answers[q.id] ? s.answers[q.id].selected : [];
    }
    function revealed(q, s) {
      return mode === 'test' ? s.test.submitted === true : !!(s.answers[q.id] && s.answers[q.id].submitted && !Object.hasOwn(s.drafts, q.id));
    }
    function render() {
      if (destroyed) return;
      const s = state();
      const list = filtered(s);
      if (!list.some((q) => q.id === currentId)) currentId = list[0] && list[0].id;
      const q = list.find((item) => item.id === currentId);
      const indexScroll = root.querySelector('.quiz-index')?.scrollTop || 0;
      root.replaceChildren();
      const toolbar = el('div', 'quiz-toolbar');
      const tabs = el('div', 'quiz-tabs'); tabs.setAttribute('aria-label', '答题方式');
      [['practice', '逐题练习'], ['test', '本章测试'], ['wrong', '错题复习']].forEach(([key, label]) => {
        const tab = button(label, 'mode', 'quiz-tab' + (mode === key ? ' active' : ''));
        tab.dataset.mode = key; tab.setAttribute('aria-pressed', String(mode === key)); tabs.append(tab);
      });
      toolbar.append(tabs);
      const unscoredCount = testQuestions.length - graded.length;
      const testCount = graded.length
        ? `${graded.length} 道计分题` + (unscoredCount ? ` · ${unscoredCount} 道不计分题` : '')
        : `${unscoredCount} 道自评题`;
      const stats = el('span', 'muted', !questions.length ? '综合案例精讲章 · 无客观选择题' : mode === 'wrong' ? `历史错题 ${list.length} 道 · 答对后保留记录` : mode === 'test' ? testCount : `${questions.length} 道练习题 · 答题记录保存在当前浏览器`);
      toolbar.append(stats); root.append(toolbar);
      if (mode === 'test' && testQuestions.length) renderTestSummary(s);
      if (!q) {
        const emptyText = !questions.length
          ? '本章为综合案例与设计实践章，暂无客观选择题，请结合「考点精讲」中的 SQL 与模式设计案例演练。'
          : mode === 'wrong' ? '还没有错题。完成练习后，答错的题目会出现在这里。' : '本章暂无题目。';
        root.append(el('div', 'quiz-empty', emptyText));
        return;
      }
      const groups = mode === 'test' ? testGroups : [...new Set(list.map(item => item.group).filter(Boolean))]
        .map(title => ({ id: title, title, items: list.filter(item => item.group === title) }));
      const activeGroup = groups.find(group => group.id === activeSheetGroup);
      if (!activeGroup) activeSheetGroup = '';
      const sheetOpen = sheetOverride !== null ? sheetOverride : list.length <= 16;
      const itemState = (item) => {
        const rec = s.answers[item.id];
        if (item.type === 'case') {
          const drafts = mode === 'test' ? s.test.caseDrafts : s.caseDrafts;
          return drafts?.[item.id]?.trim() ? 'draft' : 'unanswered';
        }
        if (mode === 'test' && hasChoices(item)) {
          const selected = s.test.drafts[item.id] || [];
          if (!selected.length) return 'unanswered';
          return s.test.submitted && isScored(item) ? (grade(item, selected) ? 'correct' : 'wrong') : 'draft';
        }
        if (Object.hasOwn(s.drafts, item.id) && s.drafts[item.id].length) return 'draft';
        if (rec) return rec.correct ? 'correct' : 'wrong';
        return 'unanswered';
      };
      const states = list.map(itemState);
      const okCnt = states.filter((st) => st === 'correct').length;
      const errCnt = states.filter((st) => st === 'wrong').length;
      const draftCnt = states.filter((st) => st === 'draft').length;
      const sheet = el('section', 'quiz-sheet' + (sheetOpen ? ' is-open' : ''));
      sheet.setAttribute('aria-label', '题号导航');
      const bar = el('div', 'quiz-sheet-bar');
      const meta = el('div', 'quiz-sheet-meta');
      meta.append(el('strong', 'quiz-sheet-pos', `第 ${list.indexOf(q) + 1} / ${list.length} 题`));
      const statParts = [];
      if (mode === 'test' && !s.test.submitted) statParts.push(`已选 ${draftCnt} 题`);
      else {
        if (okCnt) statParts.push(`答对 ${okCnt}`);
        if (errCnt) statParts.push(`答错 ${errCnt}`);
        if (draftCnt) statParts.push(`待提交 ${draftCnt}`);
        if (!statParts.length) statParts.push('尚未作答');
      }
      meta.append(el('span', 'muted', statParts.join(' · ')));
      const toggleSheet = button(sheetOpen ? '收起答题卡 ▴' : `展开答题卡（${list.length} 题）▾`, 'toggle-sheet', 'quiz-sheet-toggle');
      toggleSheet.setAttribute('aria-expanded', String(sheetOpen));
      bar.append(meta, toggleSheet);
      sheet.append(bar);
      if (sheetOpen) {
        const body = el('div', 'quiz-sheet-body');
        if (groups.length > 1) {
          const gTabs = el('div', 'quiz-group-tabs');
          gTabs.setAttribute('role', 'group');
          gTabs.setAttribute('aria-label', mode === 'test' ? '按知识点筛选题号' : '按分组筛选题号');
          function addFilter(id, label, count) {
            const active = activeSheetGroup === id;
            const filter = button(`${label} (${count})`, 'sheet-group', 'filter-pill' + (active ? ' active' : ''));
            filter.dataset.group = id;
            filter.setAttribute('aria-pressed', String(active));
            gTabs.append(filter);
          }
          addFilter('', mode === 'test' ? '全部知识点' : '全部', list.length);
          groups.forEach(group => addFilter(group.id, group.title, group.items.length));
          body.append(gTabs);
        }
        const index = el('nav', 'quiz-index');
        index.setAttribute('aria-label', '题号列表');
        function numberGrid(items) {
          const grid = el('div', 'quiz-grid');
          for (const item of items) {
            const number = mode === 'test' ? testEntries.get(item.id).number : item.number;
            const n = button(String(number), 'question', 'quiz-number'); n.dataset.qid = item.id;
            const result = itemState(item);
            n.dataset.state = result;
            if (result === 'correct' || result === 'wrong') n.classList.add(result);
            if (result === 'draft') n.classList.add('answered');
            if (item.id === q.id) { n.classList.add('active'); n.setAttribute('aria-current', 'true'); }
            const label = !isScored(item) ? `，${typeLabels[item.type]}` : result === 'correct' ? '，已答对' : result === 'wrong' ? '，答错' : result === 'draft' ? '，已选择待提交' : '，未作答';
            n.setAttribute('aria-label', `第 ${number} 题${label}`);
            grid.append(n);
          }
          return grid;
        }
        if (mode === 'test') {
          for (const group of activeGroup ? [activeGroup] : groups) {
            const topic = el('section', 'quiz-topic');
            const heading = el('h3', 'quiz-group-label', `${group.title}（${group.items.length} 题）`);
            heading.id = `quiz-topic-${group.id}`;
            topic.setAttribute('aria-labelledby', heading.id);
            topic.append(heading, numberGrid(group.items));
            index.append(topic);
          }
        } else index.append(numberGrid(activeGroup?.items || list));
        body.append(index);
        sheet.append(body);
      }
      root.append(sheet);
      if (sheetOpen && mode === 'test') {
        const index = sheet.querySelector('.quiz-index');
        index.scrollTop = indexScroll;
        const selectedNumber = index.querySelector('[aria-current="true"]');
        if (selectedNumber) {
          const bounds = index.getBoundingClientRect();
          const number = selectedNumber.getBoundingClientRect();
          if (number.top < bounds.top) index.scrollTop += number.top - bounds.top - 2;
          if (number.bottom > bounds.bottom) index.scrollTop += number.bottom - bounds.bottom + 2;
        }
      }
      const card = el('article', 'quiz-card');
      const head = el('div', 'quiz-card-header');
      const testEntry = mode === 'test' ? testEntries.get(q.id) : null;
      const position = testEntry ? `测试第 ${testEntry.number} / ${list.length} 题` : `第 ${q.number} / ${questions.length} 题`;
      head.append(el('span', '', [testEntry ? testEntry.topic : q.group, position, typeLabels[q.type]].filter(Boolean).join(' · ')));
      const favorite = button(s.favorites.includes(q.id) ? '★ 已收藏' : '☆ 收藏此题', 'favorite', 'button button-secondary quiz-favorite');
      favorite.setAttribute('aria-pressed', String(s.favorites.includes(q.id))); head.append(favorite); card.append(head);
      const stem = renderStem(card, q, 'h3', 'quiz-current-stem', 'quiz-stem');
      renderMaterial(card, q);
      const selected = chosen(q, s);
      const show = revealed(q, s);
      if (q.type === 'case') {
        const drafts = mode === 'test' ? s.test.caseDrafts : s.caseDrafts;
        renderCase(card, q, stem, drafts?.[q.id], show);
      } else renderOptions(card, q, stem, selected, show, 'quiz-answer');
      if (mode === 'wrong' && s.answers[q.id] && s.answers[q.id].correct) card.append(el('p', 'quiz-status quiz-correct', '最近一次已答对 · 已掌握，历史错题仍保留'));
      const actions = el('div', 'quiz-actions');
      const nav = el('div', 'quiz-nav');
      const navigation = activeTestGroup()?.items || list;
      const questionIndex = navigation.findIndex((item) => item.id === q.id);
      const prev = button('上一题', 'previous'); prev.disabled = questionIndex <= 0;
      const next = button('下一题', 'next'); next.disabled = questionIndex >= navigation.length - 1;
      nav.append(prev, next); actions.append(nav);
      if (mode !== 'test' && (q.type === 'discussion' || q.type === 'case')) {
        const open = openDiscussions.has(q.id);
        const label = q.type === 'case' ? '参考要点' : '讨论解析';
        const toggle = button((open ? '收起' : '查看') + label, 'discussion', 'button button-primary');
        toggle.setAttribute('aria-expanded', String(open));
        actions.append(toggle);
      } else if (mode !== 'test' && isScored(q)) {
        const submit = button(show ? '重新作答' : '提交答案', show ? 'retry' : 'submit', 'button button-primary');
        submit.disabled = !show && !selected.length; actions.append(submit);
      } else if (mode === 'test' && !s.test.submitted && q.type !== 'pending') actions.append(el('span', 'muted', '本章测试交卷后统一显示解析'));
      if (q.type === 'pending') actions.append(el('span', 'muted', '选择后自动保存。参考答案待核对，本题不计分。'));
      card.append(actions);
      const status = el('p', 'quiz-status', statusText); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); card.append(status);
      if ((mode === 'test' ? show : show || openDiscussions.has(q.id)) && q.type !== 'pending') renderExplanation(card, q, selected);
      root.append(card);
      if (mode === 'test' && !s.test.submitted) {
        const foot = el('div', 'quiz-actions');
        if (graded.length) foot.append(el('p', 'muted', '未答题交卷后记为未作答，不加入错题本。'));
        foot.append(button('交卷并查看解析', 'finish-test', 'button button-primary'));
        root.append(foot);
      }
    }
    function renderTestSummary(s) {
      const summary = testSummary(questions, s.test.drafts);
      const box = el('div', 'quiz-summary');
      if (!summary.total) {
        if (s.test.submitted) {
          box.setAttribute('role', 'status');
          box.append(el('p', '', '已交卷。点击题号查看解析，并对照草稿自评。'), button('重新测试', 'restart-test'));
        } else {
          box.append(el('p', '', '为每道题记录思路或代码，交卷后可查看双语言解析。'));
        }
      } else if (s.test.submitted) {
        box.setAttribute('role', 'status');
        box.append(el('strong', '', `${summary.correct} / ${summary.total}`), el('span', '', `  答对 · 答错 ${summary.wrong} 道 · 未答 ${summary.unanswered} 道`));
        box.append(el('p', '', `正确率 ${summary.total ? Math.round(summary.correct / summary.total * 100) : 0}% · 点击题号查看各题解析。`), button('重新测试', 'restart-test'));
      } else box.append(el('span', '', `已选择 ${summary.answered} / ${summary.total} 题 · 测试中不显示答案，随时可切换题号。`));
      root.append(box);
    }
    function renderExplanation(card, q, selected) {
      const feedback = el('div', 'quiz-feedback quiz-explanation');
      if (!isScored(q)) {
        feedback.append(el('h3', '', q.type === 'case' ? '参考要点' : '讨论解析'));
      } else {
        const correct = grade(q, selected);
        feedback.append(el('h3', correct ? 'quiz-correct' : 'quiz-incorrect', !selected.length ? '本题未作答' : correct ? '回答正确' : '回答错误'));
        const selectionText = selected.length ? `你选择了 ${selected.join('、')}。` : '你未作答。';
        feedback.append(el('p', '', `${selectionText}正确答案是 ${q.answer.join('、')}。`));
      }
      if (q.type === 'multiple' && selected.length && !grade(q, selected)) {
        const missing = q.answer.filter((key) => !selected.includes(key)); const extra = selected.filter((key) => !q.answer.includes(key));
        const details = [];
        if (missing.length) details.push(`漏选了 ${missing.join('、')}。`);
        if (extra.length) details.push(`错选了 ${extra.join('、')}。`);
        feedback.append(el('p', '', details.join('')));
      }
      renderReasoning(feedback, q, 'h4', '请结合对应知识点复习。');
      if (q.optionExplanations && Object.keys(q.optionExplanations).length) {
        feedback.append(el('h4', '', '选项辨析'));
        const reasons = el('ul', 'quiz-rationale-list');
        Object.entries(q.optionExplanations).forEach(([key, text]) => reasons.append(el('li', '', `${key}　${text}`))); feedback.append(reasons);
      }
      renderBasis(feedback, q);
      const links = el('div', 'quiz-actions');
      if (q.lessonHref) {
        const jump = el('a', 'button button-secondary', '回看对应知识点');
        jump.href = q.lessonHref;
        links.append(jump);
      } else {
        const jump = button('回看对应知识点', 'concept');
        jump.dataset.concept = q.lessonAnchor || q.conceptId;
        links.append(jump);
      }
      feedback.append(links);
      card.append(feedback);
    }
    function handleClick(event) {
      const target = event.target.closest('button[data-action]');
      if (!target || !root.contains(target)) return;
      const action = target.dataset.action;
      const s = state(); const list = filtered(s); const q = list.find((item) => item.id === currentId);
      statusText = '';
      if (action === 'mode') {
        if (target.dataset.mode === 'test' && mode !== 'test') currentId = testQuestions[0]?.id;
        mode = target.dataset.mode;
        sheetOverride = null;
        activeSheetGroup = '';
      }
      else if (action === 'toggle-sheet') { const curOpen = sheetOverride !== null ? sheetOverride : list.length <= 16; sheetOverride = !curOpen; }
      else if (action === 'sheet-group') {
        activeSheetGroup = target.dataset.group;
        const group = activeTestGroup();
        if (group && !group.items.some(item => item.id === currentId)) currentId = group.items[0].id;
      }
      else if (action === 'question') currentId = target.dataset.qid;
      else if (action === 'discussion' && mode !== 'test' && (q?.type === 'discussion' || q?.type === 'case')) {
        if (openDiscussions.has(q.id)) openDiscussions.delete(q.id);
        else openDiscussions.add(q.id);
      }
      else if (action === 'previous' || action === 'next') {
        const navigation = activeTestGroup()?.items || list;
        const index = navigation.findIndex(item => item.id === currentId);
        const item = navigation[index + (action === 'next' ? 1 : -1)];
        if (item) currentId = item.id;
      } else if (action === 'favorite' && q) update((draft) => { const i = draft.favorites.indexOf(q.id); if (i >= 0) draft.favorites.splice(i, 1); else draft.favorites.push(q.id); });
      else if (action === 'retry' && q) { update((draft) => { draft.drafts[q.id] = []; }); statusText = '已开始重新作答，历史记录保留。'; }
      else if (action === 'submit' && q) {
        const selected = chosen(q, s); if (!selected.length) { statusText = '请先选择答案。'; }
        else { update((draft) => { recordAttempt(draft, q, selected); delete draft.drafts[q.id]; }); statusText = grade(q, selected) ? '答案已保存，回答正确。' : '答案已保存，已加入错题本。'; }
      } else if (action === 'finish-test') { update((draft) => submitTest(draft, questions)); statusText = '测试已交卷，答题记录已保存。'; }
      else if (action === 'restart-test') { update((draft) => { Object.assign(draft.test, { drafts: {}, caseDrafts: {}, submitted: false }); }); currentId = testQuestions[0]?.id; activeSheetGroup = ''; statusText = '新一轮测试已开始，历史答题记录保留。'; }
      else if (action === 'concept') { event.stopPropagation(); onConceptJump?.(target.dataset.concept); return; }
      render();
      if (action === 'discussion') root.querySelector('[data-action="discussion"]')?.focus();
      if (action === 'sheet-group') root.querySelector('[data-action="sheet-group"][aria-pressed="true"]')?.focus({ preventScroll: true });
    }
    function handleChange(event) {
      const input = event.target;
      if (!input.matches('input[name="quiz-answer"]')) return;
      const s = state(); const q = questions.find((item) => item.id === input.dataset.qid); if (!q || revealed(q, s)) return;
      const selected = [...root.querySelectorAll('input[name="quiz-answer"]:checked')].map((node) => node.value);
      update((draft) => { if (mode === 'test') draft.test.drafts[q.id] = selected; else draft.drafts[q.id] = selected; });
      statusText = isScored(q) ? '选项已暂存，提交后判题。' : '作答已保存，答案待核对。';
      const value = input.value; render();
      const focus = [...root.querySelectorAll('input[name="quiz-answer"]')].find((node) => node.value === value); if (focus) focus.focus({ preventScroll: true });
    }
    function handleInput(event) {
      const input = event.target;
      if (!input.matches('textarea[data-case-draft]') || input.readOnly) return;
      update(draft => {
        if (mode === 'test' && draft.test.submitted) return;
        const target = mode === 'test' ? draft.test : draft;
        updateCaseDraft(target.caseDrafts ||= {}, input.dataset.caseDraft, input.value);
      });
    }
    const controller = { openQuestion(id) { if (!questions.some((q) => q.id === id)) return false; mode = 'practice'; currentId = id; statusText = ''; render(); return true; } };
    activeController = controller;
    root.addEventListener('click', handleClick); root.addEventListener('change', handleChange); root.addEventListener('input', handleInput); render();
    return function cleanup() { destroyed = true; root.removeEventListener('click', handleClick); root.removeEventListener('change', handleChange); root.removeEventListener('input', handleInput); if (activeController === controller) activeController = null; };
  }
  function mountInline(root, config) {
    if (!root) throw new Error('Inline quiz root is required');
    const { sectionId, questions, store } = config;
    const openDiscussions = new Set();
    let currentId = questions[0] && questions[0].id;
    let statusText = '';
    let collapsed = false;
    let destroyed = false;
    const button = (text, action, cls) => {
      const node = el('button', cls || 'button button-secondary', text);
      node.type = 'button'; node.dataset.action = action;
      return node;
    };
    function state() {
      const s = store.get();
      return { ...s, answers: s.answers || {}, drafts: s.drafts || {}, favorites: s.favorites || [] };
    }
    function update(mutator) {
      store.update((s) => {
        s.answers ||= {}; s.drafts ||= {}; s.favorites ||= [];
        mutator(s);
      });
    }
    function chosen(q, s) {
      if (Object.hasOwn(s.drafts, q.id)) return s.drafts[q.id];
      return s.answers[q.id] ? s.answers[q.id].selected : [];
    }
    function revealed(q, s) {
      return !!(s.answers[q.id] && s.answers[q.id].submitted && !Object.hasOwn(s.drafts, q.id));
    }
    function render() {
      if (destroyed) return;
      const s = state();
      if (!questions.some((q) => q.id === currentId)) currentId = questions[0] && questions[0].id;
      const q = questions.find((item) => item.id === currentId);
      root.replaceChildren();
      if (!q) return;

      const graded = questions.filter(isScored);
      const doneCount = graded.filter((item) => s.answers[item.id]?.submitted).length;
      const correctCount = graded.filter((item) => s.answers[item.id]?.correct).length;

      const header = el('div', 'inline-practice-head');
      const titleGroup = el('div', 'inline-practice-title');
      titleGroup.append(el('span', 'inline-practice-badge', '即学即练'));
      const summaryText = graded.length
        ? `本知识点 ${questions.length} 道配套题 · 已答 ${doneCount}/${graded.length}${doneCount ? `（答对 ${correctCount}）` : ''}`
        : `本知识点 ${questions.length} 道配套题`;
      titleGroup.append(el('span', 'muted', summaryText));
      const toggleBtn = button(collapsed ? '展开练习' : '收起练习', 'toggle-collapse', 'text-button');
      toggleBtn.setAttribute('aria-expanded', String(!collapsed));
      header.append(titleGroup, toggleBtn);
      root.append(header);

      if (collapsed) return;

      const body = el('div', 'inline-practice-body');
      if (questions.length > 1) {
        const nav = el('nav', 'quiz-grid inline-quiz-grid');
        nav.setAttribute('aria-label', '本知识点练习题号');
        questions.forEach((item, idx) => {
          const n = button(String(idx + 1), 'question', 'quiz-number');
          n.dataset.qid = item.id;
          const rec = s.answers[item.id];
          let result = 'unanswered';
          if (s.caseDrafts?.[item.id]?.trim() || (Object.hasOwn(s.drafts, item.id) && s.drafts[item.id].length)) result = 'draft';
          else if (rec) result = rec.correct ? 'correct' : 'wrong';
          n.dataset.state = result;
          if (result === 'correct' || result === 'wrong') n.classList.add(result);
          if (result === 'draft') n.classList.add('answered');
          if (item.id === q.id) { n.classList.add('active'); n.setAttribute('aria-current', 'true'); }
          n.setAttribute('aria-label', `本知识点第 ${idx + 1} 题（全章第 ${item.number} 题）`);
          nav.append(n);
        });
        body.append(nav);
      }

      const card = el('div', 'inline-quiz-card');
      const cardHead = el('div', 'quiz-card-header');
      const qIdx = questions.findIndex((item) => item.id === q.id);
      const posLabel = questions.length > 1 ? `第 ${qIdx + 1}/${questions.length} 题（全章第 ${q.number} 题）` : `全章第 ${q.number} 题`;
      cardHead.append(el('span', '', [posLabel, typeLabels[q.type]].join(' · ')));
      const favorite = button(s.favorites.includes(q.id) ? '★ 已收藏' : '☆ 收藏此题', 'favorite', 'button button-secondary quiz-favorite');
      favorite.setAttribute('aria-pressed', String(s.favorites.includes(q.id)));
      cardHead.append(favorite);
      card.append(cardHead);

      const stem = renderStem(card, q, 'h4', `inline-stem-${sectionId}-${q.id}`, 'quiz-stem inline-quiz-stem');
      renderMaterial(card, q);

      const selected = chosen(q, s);
      const show = revealed(q, s);
      const inputName = `inline-quiz-${sectionId}-${q.id}`;
      if (q.type === 'case') renderCase(card, q, stem, s.caseDrafts?.[q.id], false);
      else renderOptions(card, q, stem, selected, show, inputName);

      const actions = el('div', 'quiz-actions');
      if (questions.length > 1) {
        const nav = el('div', 'quiz-nav');
        const prev = button('上一题', 'previous'); prev.disabled = qIdx <= 0;
        const next = button('下一题', 'next'); next.disabled = qIdx >= questions.length - 1;
        nav.append(prev, next);
        actions.append(nav);
      }
      if (q.type === 'discussion' || q.type === 'case') {
        const open = openDiscussions.has(q.id);
        const label = q.type === 'case' ? '参考要点' : '讨论解析';
        const toggle = button((open ? '收起' : '查看') + label, 'discussion', 'button button-primary');
        toggle.setAttribute('aria-expanded', String(open));
        actions.append(toggle);
      } else if (isScored(q)) {
        const submit = button(show ? '重新作答' : '提交答案', show ? 'retry' : 'submit', 'button button-primary');
        submit.disabled = !show && !selected.length;
        actions.append(submit);
      }
      if (q.type === 'pending') actions.append(el('span', 'muted', '选择后自动保存。参考答案待核对，本题不计分。'));
      card.append(actions);

      const status = el('p', 'quiz-status', statusText);
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      card.append(status);

      if (show || openDiscussions.has(q.id)) {
        const feedback = el('div', 'quiz-feedback quiz-explanation');
        if (!isScored(q)) {
          feedback.append(el('h4', '', q.type === 'case' ? '参考要点' : '讨论解析'));
        } else {
          const correct = grade(q, selected);
          feedback.append(el('h4', correct ? 'quiz-correct' : 'quiz-incorrect', correct ? '回答正确' : '回答错误'));
          feedback.append(el('p', '', `你选择了 ${selected.join('、')}。正确答案是 ${q.answer.join('、')}。`));
        }
        if (q.type === 'multiple' && selected.length && !grade(q, selected)) {
          const missing = q.answer.filter((key) => !selected.includes(key));
          const extra = selected.filter((key) => !q.answer.includes(key));
          const details = [];
          if (missing.length) details.push(`漏选了 ${missing.join('、')}。`);
          if (extra.length) details.push(`错选了 ${extra.join('、')}。`);
          feedback.append(el('p', '', details.join('')));
        }
        renderReasoning(feedback, q, 'h5', '请结合上方知识点复习。');
        if (q.optionExplanations && Object.keys(q.optionExplanations).length) {
          feedback.append(el('h5', '', '选项辨析'));
          const reasons = el('ul', 'quiz-rationale-list');
          Object.entries(q.optionExplanations).forEach(([key, text]) => reasons.append(el('li', '', `${key}　${text}`)));
          feedback.append(reasons);
        }
        renderBasis(feedback, q);
        if (q.lessonAnchor) {
          const jump = el('a', 'text-button', '回看对应讲解');
          jump.href = '#' + q.lessonAnchor;
          jump.dataset.concept = q.lessonAnchor;
          feedback.append(jump);
        }
        card.append(feedback);
      }

      body.append(card);
      root.append(body);
    }
    function handleClick(event) {
      const target = event.target.closest('button[data-action]');
      if (!target || !root.contains(target)) return;
      const action = target.dataset.action;
      const s = state();
      const q = questions.find((item) => item.id === currentId);
      statusText = '';
      if (action === 'toggle-collapse') { collapsed = !collapsed; }
      else if (action === 'question') { currentId = target.dataset.qid; }
      else if (action === 'discussion' && (q?.type === 'discussion' || q?.type === 'case')) {
        if (openDiscussions.has(q.id)) openDiscussions.delete(q.id);
        else openDiscussions.add(q.id);
      } else if (action === 'previous' || action === 'next') {
        const idx = questions.findIndex((item) => item.id === currentId);
        const nextItem = questions[idx + (action === 'next' ? 1 : -1)];
        if (nextItem) currentId = nextItem.id;
      } else if (action === 'favorite' && q) {
        update((draft) => { const i = draft.favorites.indexOf(q.id); if (i >= 0) draft.favorites.splice(i, 1); else draft.favorites.push(q.id); });
      } else if (action === 'retry' && q) {
        update((draft) => { draft.drafts[q.id] = []; });
        statusText = '已开始重新作答，历史记录保留。';
      } else if (action === 'submit' && q) {
        const selected = chosen(q, s);
        if (!selected.length) { statusText = '请先选择答案。'; }
        else {
          update((draft) => { recordAttempt(draft, q, selected); delete draft.drafts[q.id]; });
          statusText = grade(q, selected) ? '答案已保存，回答正确。' : '答案已保存，已加入错题本。';
        }
      }
      render();
      if (action === 'discussion') root.querySelector('[data-action="discussion"]')?.focus();
    }
    function handleChange(event) {
      const input = event.target;
      if (!input.matches('input[data-qid]')) return;
      const s = state();
      const q = questions.find((item) => item.id === input.dataset.qid);
      if (!q || revealed(q, s)) return;
      const selected = [...root.querySelectorAll(`input[name="${input.name}"]:checked`)].map((node) => node.value);
      update((draft) => { draft.drafts[q.id] = selected; });
      statusText = isScored(q) ? '选项已暂存，提交后判题。' : '作答已保存，答案待核对。';
      const value = input.value;
      render();
      const focus = [...root.querySelectorAll(`input[name="${input.name}"]`)].find((node) => node.value === value);
      if (focus) focus.focus({ preventScroll: true });
    }
    function handleInput(event) {
      const input = event.target;
      if (!input.matches('textarea[data-case-draft]')) return;
      update(draft => updateCaseDraft(draft.caseDrafts ||= {}, input.dataset.caseDraft, input.value));
    }
    root.addEventListener('click', handleClick);
    root.addEventListener('change', handleChange);
    root.addEventListener('input', handleInput);
    render();
    return {
      render,
      cleanup() { destroyed = true; root.removeEventListener('click', handleClick); root.removeEventListener('change', handleChange); root.removeEventListener('input', handleInput); },
    };
  }
  const api = { mount, mountInline, isScored, hasChoices, grade, recordAttempt, testSummary, submitTest, validateImport, groupTestQuestions, openQuestion(id) { return activeController ? activeController.openQuestion(id) : false; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (global) global.StudyQuiz = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
