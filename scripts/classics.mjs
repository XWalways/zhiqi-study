const route = 'literature/classics';
const inventory = [
  { id: 'shang-jun-shu', volumes: 5, chapters: 26, lost: { '16': '刑约', '21': '御盗' } },
  { id: 'han-fei-zi', volumes: 20, chapters: 55, lost: {} },
];
const licenseUrl = 'https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans';
const editionsTitle = '底本索引';
const pinyinSyllable = /^[a-züêāēīōūǖáéíóúǘǎěǐǒǔǚàèìòùǜ]+$/u;

const nonempty = value => typeof value === 'string' && value.trim().length > 0;

function assertContent(condition, context, message) {
  if (!condition) throw new Error(`${context}: ${message}`);
}

function isWikisourceUrl(value, fixed = false) {
  try {
    const url = new URL(value);
    return url.origin === 'https://zh.wikisource.org' &&
      (!fixed || /^\d+$/.test(url.searchParams.get('oldid') || ''));
  } catch {
    return false;
  }
}

export function readClassicsCatalog(readJson) {
  const { books } = readJson(`courses/${route}/books.json`);
  assertContent(Array.isArray(books) && books.length === inventory.length, route, '书目不完整');
  inventory.forEach((expected, index) => {
    const book = books[index];
    const { id, volumes, title, subtitle, sourceUrl } = book;
    assertContent(id === expected.id, route, `缺少 ${expected.id}`);
    assertContent(nonempty(title) && nonempty(subtitle) && isWikisourceUrl(sourceUrl), id, '书目信息不完整');
    assertContent(Array.isArray(volumes) && volumes.length === expected.volumes, id, '卷数错误');
    let count = 0;
    for (const volume of volumes) {
      assertContent(nonempty(volume.title) && volume.chapters?.length, id, '分卷目录不完整');
      for (const chapter of volume.chapters) {
        const expectedId = String(++count).padStart(2, '0');
        const context = `${id}/${expectedId}`;
        const lostTitle = expected.lost[expectedId];
        assertContent(chapter.id === expectedId && nonempty(chapter.title), context, '篇名或篇序错误');
        assertContent(Boolean(chapter.lost) === Boolean(lostTitle) && (!lostTitle || chapter.title === lostTitle), context, '佚篇目录错误');
        assertContent(isWikisourceUrl(chapter.sourceUrl, true), context, '缺少底本固定修订链接');
      }
    }
    assertContent(count === expected.chapters, id, '篇数错误');
  });
  return { route, books };
}

function notePosition(original, { term, occurrence = 1 }, context) {
  assertContent(nonempty(term) && Number.isSafeInteger(occurrence) && occurrence > 0, context, '注释锚点无效');
  let start = -term.length;
  for (let index = 0; index < occurrence; index++) {
    start = original.indexOf(term, start + term.length);
    assertContent(start >= 0, context, `注释词「${term}」第 ${occurrence} 次出现的位置不存在`);
  }
  return { start, end: start + term.length };
}

function renderPronunciations(text, readings, escapeHtml, shown = new Set()) {
  return Array.from(text, character => {
    const pinyin = readings.get(character);
    if (!pinyin || shown.has(character)) return escapeHtml(character);
    shown.add(character);
    return `<ruby>${escapeHtml(character)}<rp>（</rp><rt lang="zh-Latn-pinyin">${escapeHtml(pinyin)}</rt><rp>）</rp></ruby>`;
  }).join('');
}

function isTranslationSource({ corpus, line, part, excerpt, supplement, references }, original, corpora) {
  if (supplement !== undefined) {
    return corpus === undefined && line === undefined && part === undefined && excerpt === undefined &&
      nonempty(supplement) && original.includes(supplement) && Array.isArray(references) && references.length > 0 &&
      references.every(url => typeof url === 'string' && url.startsWith('https://') && URL.canParse(url));
  }
  return Object.hasOwn(corpora, corpus) && Number.isSafeInteger(line) && line > 0 &&
    (part === undefined || Number.isSafeInteger(part) && part > 0) &&
    (excerpt === undefined || part === undefined && Array.isArray(excerpt) && excerpt.length === 2 &&
      excerpt.every(Number.isSafeInteger) && excerpt[0] >= 0 && excerpt[0] < excerpt[1]);
}

function renderPassages(passages, context, readings, corpora, escapeHtml) {
  assertContent(Array.isArray(passages) && passages.length > 0, context, '缺少正文');
  const shown = new Set();
  const renderOriginal = text => renderPronunciations(text, readings, escapeHtml, shown);
  let noteNumber = 0;
  const html = passages.map((entry, index) => {
    const { id, original, translation, translationSources, translationGap, heading, notes = [] } = entry;
    const { translationSharedFrom = [], translationSharedWith = [] } = entry;
    const passage = `${context} 段 ${index + 1}`;
    assertContent(id === `p${index + 1}` && nonempty(original), passage, '段落编号或原文缺失');
    assertContent(typeof translation === 'string' && Array.isArray(translationSources) &&
      Boolean(translation.trim()) === Boolean(translationSources.length), passage, '译文和来源记录不一致');
    assertContent(translationSources.every(source => isTranslationSource(source, original, corpora)),
      passage, '译文来源记录无效');
    assertContent(translationSharedFrom.every(target => passages.some(source =>
      source.id === target && source.translationSources?.length && source.translationSharedWith?.includes(id))),
    passage, '跨段译文缺少对应段落');
    assertContent(Array.isArray(notes), passage, '注释格式不正确');
    const markers = notes.map(note => {
      assertContent(nonempty(note.text), passage, '注释正文为空');
      return { ...note, ...notePosition(original, note, passage) };
    }).sort((left, right) => left.start - right.start);
    let cursor = 0;
    let marked = '';
    const annotations = [];
    for (const { start, end, term, text } of markers) {
      assertContent(start >= cursor, passage, '注释锚点重叠');
      const number = ++noteNumber;
      marked += renderOriginal(original.slice(cursor, end)) +
        `<sup><a class="classics-note-ref" id="ref-${number}" href="#note-${number}" aria-label="注释 ${number}：${escapeHtml(term)}">${number}</a></sup>`;
      annotations.push(`<li id="note-${number}" tabindex="-1"><a class="classics-note-back" href="#ref-${number}" aria-label="返回原文注释 ${number}">${number}</a><span class="classics-note-body"><strong>${escapeHtml(term)}</strong><span class="classics-note-gloss">${escapeHtml(text)}</span></span></li>`);
      cursor = end;
    }
    marked += renderOriginal(original.slice(cursor));
    const tag = heading ? 'h2' : 'p';
    const className = heading ? 'classics-original classics-subheading' : 'classics-original';
    const passageClass = [
      'classics-passage',
      heading ? 'classics-passage-heading' : '',
      annotations.length ? 'classics-passage-annotated' : '',
    ].filter(Boolean).join(' ');
    const aside = annotations.length
      ? `<aside class="classics-notes" aria-label="本段注释"><ol>${annotations.join('')}</ol></aside>`
      : '';
    let translated = '';
    if (translationSharedFrom.length) {
      const related = translationSharedFrom.map(target =>
        `<a class="classics-translation-reference" href="#translation-${target}">第 ${Number(target.slice(1))} 段</a>`).join('、');
      translated += `<p class="classics-translation-gap">${translationSources.length ? '段首译文见' : '本段译文见'}${related}。</p>`;
    }
    if (translationSources.length) {
      translated += translation.trim().split(/\r?\n[\t ]*\r?\n/).map(paragraph =>
        `<p>${escapeHtml(paragraph)}</p>`).join('');
      if (translationSharedWith.length) translated += '<p class="classics-translation-gap">语料将本段与后一段合译。</p>';
    }
    if (translationGap) translated += '<p class="classics-translation-gap">本段部分原文未找到对应的语料译文。</p>';
    if (!translated && !heading) {
      translated = '<p class="classics-translation-gap">本段未找到对应的语料译文。</p>';
    }
    const translationDetails = translated && (!heading || translationSources.length)
      ? `<details class="classics-translation" id="translation-${id}" open><summary><span class="classics-translation-label">译文</span></summary>${translated}</details>`
      : '';
    return `<section class="${passageClass}" id="${id}"><div class="classics-text"><${tag} class="${className}">${marked}</${tag}>${translationDetails}</div>${aside}</section>`;
  }).join('\n');
  return { html, noteCount: noteNumber };
}

function summarizeBook(book) {
  const allChapters = book.volumes.flatMap(volume => volume.chapters);
  const extant = allChapters.filter(chapter => !chapter.lost);
  const lostCount = allChapters.length - extant.length;
  const meta = lostCount
    ? `${book.volumes.length} 卷 · 存 ${extant.length} 篇（佚 ${lostCount} 篇）`
    : `${book.volumes.length} 卷 · ${extant.length} 篇`;
  return {
    volumes: book.volumes.length,
    total: allChapters.length,
    extant: extant.length,
    lost: lostCount,
    firstChapter: extant[0] || null,
    meta,
  };
}

export function buildClassicsPages(site, readJson, escapeHtml) {
  const { books } = site.classics;
  const corpora = readJson(`courses/${route}/translation-corpora.json`);
  const readings = new Map(Object.entries(readJson(`courses/${route}/pronunciations.json`)));
  for (const [character, pinyin] of readings) {
    assertContent(/^\p{Unified_Ideograph}$/u.test(character) && typeof pinyin === 'string' && pinyinSyllable.test(pinyin),
      route, `「${character}」的注音格式有误`);
  }
  const pages = [];
  const home = ['总览', 'index.html'];
  const domainLink = ['文史', 'literature/index.html'];
  const collection = ['古文经典', `${route}/index.html`];
  const domain = site.domains.find(entry => entry.route === 'literature');
  const link = (prefix, [title, path]) => `<a href="${prefix}${path}">${escapeHtml(title)}</a>`;
  const breadcrumb = (prefix, ancestors, current) => `
    <nav class="breadcrumb classics-breadcrumb" aria-label="当前位置">${ancestors.map(item => link(prefix, item)).join('<span aria-hidden="true">/</span>')}<span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(current)}</span></nav>`;
  const heading = (prefix, ancestors, title, description, kicker = '') => `
    <header class="classics-heading">
      ${breadcrumb(prefix, ancestors, title)}
      ${kicker ? `<p class="classics-kicker">${escapeHtml(kicker)}</p>` : ''}
      <h1>${escapeHtml(title)}</h1>
      ${description ? `<p class="classics-lead">${escapeHtml(description)}</p>` : ''}
    </header>`;

  const folioCard = (title, href, description, action, meta = '', kicker = '') => `
    <a class="classics-folio-card" href="${href}">
      <div class="classics-folio-card-body">
        ${kicker ? `<span class="classics-card-kicker">${escapeHtml(kicker)}</span>` : ''}
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(description)}</p>
      </div>
      <div class="classics-folio-card-foot">
        <span class="classics-card-meta">${escapeHtml(meta)}</span>
        <strong class="classics-card-action">${escapeHtml(action)} <span aria-hidden="true">→</span></strong>
      </div>
    </a>`;

  const totalExtant = books.reduce((sum, book) => sum + summarizeBook(book).extant, 0);

  pages.push({
    path: domainLink[1],
    type: 'domain',
    title: domainLink[0],
    payload: { domain },
    html: `<article class="classics-page classics-landing">${heading('../', [home], domain.title, domain.subtitle, '典籍阅览')}
      <div class="classics-shelf classics-shelf-single">${folioCard('古文经典', 'classics/index.html', '《商君书》《韩非子》全本点校，原文、白话译文与重难点边注对照细读。', '浏览书目', `${books.length} 部典籍 · ${totalExtant} 篇全文`, '书目合集')}</div></article>`,
  });
  pages.push({
    path: collection[1],
    type: 'classics',
    title: collection[0],
    sourceHref: `${route}/sources.html`,
    html: `<article class="classics-page classics-landing">${heading('../../', [home, domainLink], collection[0], '先秦诸子原文与白话译注对照阅读。', '文史 · 书目')}
      <div class="classics-shelf">${books.map(book => {
        const stats = summarizeBook(book);
        return folioCard(book.title, `${book.id}/index.html`, book.subtitle, '翻阅目录', stats.meta, '先秦典籍');
      }).join('')}</div></article>`,
  });
  pages.push({
    path: `${route}/sources.html`,
    type: 'classics-sources',
    title: editionsTitle,
    html: `<article class="classics-page classics-landing">
      ${heading('../../', [home, domainLink, collection], editionsTitle)}
      <div class="classics-folio">
        <div class="classics-toc classics-editions">
          <p>古籍原作属于公有领域。电子整理来自维基文库贡献者，依 <a href="${licenseUrl}">CC BY-SA 4.0</a> 提供。本站以简体版本排版，并添加注释和读音。下列篇目链接指向所用的固定修订。</p>
          <p>白话译文按原文逐段对齐，取自 ${Object.values(corpora).map(({ name }) => escapeHtml(name)).join(' 和 ')}。语料缺段处在阅读页注明。</p>
          ${books.map(book => `<section class="classics-volume" id="${book.id}">
            <h2><a href="${escapeHtml(book.sourceUrl)}">${escapeHtml(book.title)}</a></h2>
            <ol class="classics-chapter-list">${book.volumes.flatMap(volume => volume.chapters).map(chapter =>
              `<li id="${book.id}-${chapter.id}"><a class="classics-chapter-entry" href="${escapeHtml(chapter.sourceUrl)}"><span class="classics-chapter-no">${chapter.id}</span><span class="classics-chapter-title">${escapeHtml(chapter.title)}</span>${chapter.lost ? '<small class="classics-lost-tag">佚</small>' : ''}</a></li>`
            ).join('')}</ol>
          </section>`).join('')}
        </div>
      </div>
    </article>`,
  });

  for (const book of books) {
    const bookRoute = `${route}/${book.id}`;
    const bookLink = [book.title, `${bookRoute}/index.html`];
    const stats = summarizeBook(book);
    const catalog = book.volumes.map(volume => `
      <section class="classics-volume">
        <h2>${escapeHtml(volume.title)}</h2>
        <ol class="classics-chapter-list" start="${Number(volume.chapters[0].id)}">${volume.chapters.map(chapter =>
          chapter.lost
            ? `<li data-lost><span class="classics-chapter-entry"><span class="classics-chapter-no">${chapter.id}</span><span class="classics-chapter-title">${escapeHtml(chapter.title)}</span><small class="classics-lost-tag">佚</small></span></li>`
            : `<li><a class="classics-chapter-entry" href="${chapter.id}.html"><span class="classics-chapter-no">${chapter.id}</span><span class="classics-chapter-title">${escapeHtml(chapter.title)}</span></a></li>`
        ).join('')}</ol>
      </section>`).join('');
    pages.push({
      path: bookLink[1],
      type: 'classic-book',
      title: book.title,
      sourceHref: `${route}/sources.html#${book.id}`,
      payload: { classicsBookId: book.id },
      html: `<article class="classics-page classics-book">
        ${breadcrumb('../../../', [home, domainLink, collection], book.title)}
        <div class="classics-folio">
          <header class="classics-book-head">
            <div class="classics-book-head-main">
              <p class="classics-kicker">古文经典 · 目录</p>
              <h1>${escapeHtml(book.title)}</h1>
              <p class="classics-lead">${escapeHtml(book.subtitle)}</p>
            </div>
            <div class="classics-book-bar">
              <span class="classics-meta-stat">${escapeHtml(stats.meta)}</span>
              ${stats.firstChapter ? `<a class="classics-start-link" href="${stats.firstChapter.id}.html">从「${escapeHtml(stats.firstChapter.title)}」读起 <span aria-hidden="true">→</span></a>` : ''}
            </div>
          </header>
          <div class="classics-toc">${catalog}</div>
        </div>
      </article>`,
    });

    const chapters = book.volumes.flatMap(volume => volume.chapters.filter(chapter => !chapter.lost)
      .map(chapter => ({ ...chapter, volume: volume.title })));
    chapters.forEach((chapter, index) => {
      const context = `${bookRoute}/${chapter.id}`;
      const { passages } = readJson(`courses/${context}.json`);
      const { html: body, noteCount } = renderPassages(passages, context, readings, corpora, escapeHtml);
      const prev = chapters[index - 1];
      const next = chapters[index + 1];
      const navigation = `<nav class="classics-pagination" aria-label="翻篇">
        <div class="classics-page-slot classics-page-prev">${prev ? `<a rel="prev" href="${prev.id}.html"><span class="classics-page-dir">← 上一篇</span><strong>${escapeHtml(prev.title)}</strong></a>` : ''}</div>
        <a class="classics-page-toc" href="index.html">返回目录</a>
        <div class="classics-page-slot classics-page-next">${next ? `<a rel="next" href="${next.id}.html"><span class="classics-page-dir">下一篇 →</span><strong>${escapeHtml(next.title)}</strong></a>` : ''}</div>
      </nav>`;
      pages.push({
        path: `${context}.html`,
        type: 'classic-chapter',
        title: `${chapter.title} · ${book.title}`,
        sourceHref: `${route}/sources.html#${book.id}-${chapter.id}`,
        payload: { classicsBookId: book.id, classicsChapterId: chapter.id },
        html: `<article class="classics-page classics-reader">
          ${breadcrumb('../../../', [home, domainLink, collection, bookLink], chapter.title)}
          <div class="classics-folio">
            <header class="classics-reader-head">
              <p class="classics-kicker">${escapeHtml(book.title)} · ${escapeHtml(chapter.volume)} · 第 ${Number(chapter.id)} 篇</p>
              <h1>${renderPronunciations(chapter.title, readings, escapeHtml)}</h1>
              <div class="classics-reader-bar">
                <span class="classics-meta-stat">共 ${passages.length} 段 · ${noteCount} 条注释</span>
                <button class="classics-toggle-all" type="button" data-toggle-translations aria-pressed="true" hidden>收起全部译文</button>
              </div>
            </header>
            <div class="classics-body">${body}</div>
            ${navigation}
          </div>
        </article>`,
      });
    });
  }
  return pages;
}
