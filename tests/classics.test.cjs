'use strict';
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const route = 'literature/classics';
const contentDirectory = path.join(root, 'courses', route);
const readPage = file => fs.readFileSync(path.join(dist, file), 'utf8');
const readData = file => JSON.parse(fs.readFileSync(path.join(contentDirectory, file), 'utf8'));
const chaptersOf = book => book.volumes.flatMap(volume => volume.chapters);
// Pinned Wikisource passages in catalog order, including the source's subsection divisions.
const originalFingerprints = {
  'shang-jun-shu': '771f94880501accff5d118790206f55141a65bc427988c4088441570a852d36f',
  'han-fei-zi': 'a6bf56af917812f12f49183737b363e50b773d8cf3aebd47a4ccbbb3b7b0f110',
};

function expectedIds(count) {
  return Array.from({ length: count }, (_, index) => String(index + 1).padStart(2, '0'));
}

function siteContent(file) {
  return JSON.parse(readPage(file).match(/<script>window\.STUDY_CONTENT=(.*);<\/script>/)[1]);
}

test('classics are discoverable and both indexes preserve the full numbered contents', () => {
  const { site } = siteContent('index.html');
  assert.ok(site.domains.some(domain => domain.id === 'literature' && domain.title === '文史'));
  const formerOverview = readPage('literature/index.html');
  assert.match(formerOverview, /http-equiv="refresh" content="0;url=classics\/index\.html"/);
  assert.doesNotMatch(formerOverview, /STUDY_CONTENT|classics-shelf/);
  assert.equal(site.classics.route, route);
  assert.deepEqual(site.classics.books.map(book => book.id), ['shang-jun-shu', 'han-fei-zi']);
  assert.match(readPage(`${route}/index.html`), /古文经典/);

  const [shang, han] = site.classics.books;
  assert.equal(shang.volumes.length, 5);
  assert.equal(han.volumes.length, 20);
  assert.deepEqual(chaptersOf(shang).map(chapter => chapter.id), expectedIds(26));
  assert.deepEqual(chaptersOf(han).map(chapter => chapter.id), expectedIds(55));
  assert.deepEqual(chaptersOf(shang).filter(chapter => chapter.lost).map(chapter => chapter.id), ['16', '21']);
  assert.ok(chaptersOf(han).every(chapter => !chapter.lost));

  const shangIndex = readPage(`${route}/${shang.id}/index.html`);
  assert.match(shangIndex, /刑约/);
  assert.match(shangIndex, /御盗/);
  assert.match(shangIndex, /佚/);
  assert.doesNotMatch(shangIndex, /href="[^"#]*(?:16|21)\.html"/);
  const hanIndex = readPage(`${route}/${han.id}/index.html`);
  assert.match(hanIndex, /初见秦/);
  assert.match(hanIndex, /制分/);
  for (const html of [shangIndex, hanIndex, readPage(`${route}/index.html`)]) {
    assert.doesNotMatch(html, /版本与许可/);
  }
});

test('the 79 extant chapters publish linked originals, translations, and correctly anchored notes', () => {
  const { site } = siteContent('index.html');
  const corpora = readData('translation-corpora.json');
  const usedCorpora = new Set();
  let readableChapters = 0;
  for (const book of site.classics.books) {
    const originals = [];
    const chapters = chaptersOf(book);
    for (const chapter of chapters.filter(chapter => chapter.lost)) {
      assert.equal(fs.existsSync(path.join(dist, route, book.id, `${chapter.id}.html`)), false);
    }
    for (const chapter of chapters.filter(chapter => !chapter.lost)) {
      const chapterPath = `${book.id}/${chapter.id}`;
      const html = readPage(`${route}/${chapterPath}.html`);
      const { passages } = readData(`${chapterPath}.json`);
      const originalBlocks = html.match(/class="classics-original(?: classics-subheading)?"/g) || [];
      const translationBlocks = html.match(/<details class="classics-translation" id="translation-p\d+" open>/g) || [];
      assert.ok(passages.length > 0, chapterPath);
      assert.equal(originalBlocks.length, passages.length, chapterPath);
      assert.equal(translationBlocks.length, passages.filter(p => !p.heading || p.translation).length, chapterPath);
      assert.ok(html.includes(`<link rel="describedby" href="../../../${route}/sources.html#${book.id}-${chapter.id}">`), chapterPath);
      assert.doesNotMatch(html, /版本与许可|原文底本|本站采用简体展示|AI 参与编写|查看 GitHub 译文/, chapterPath);
      assert.doesNotMatch(html, /本段(?:部分原文)?未找到对应的语料译文/, chapterPath);
      assert.doesNotMatch(html, /段首译文见|本段译文见|语料将本段与后一段合译/, chapterPath);

      const references = [...html.matchAll(/id="ref-(\d+)"[^>]*href="#note-\1"/g)];
      const notes = [...html.matchAll(/id="note-(\d+)"/g)];
      assert.ok(notes.length > 0, chapterPath);
      assert.deepEqual(references.map(match => match[1]), notes.map(match => match[1]), chapterPath);
      assert.equal(new Set(notes.map(match => match[1])).size, notes.length, chapterPath);
      for (const note of notes) assert.ok(html.includes(`href="#ref-${note[1]}"`), chapterPath);

      for (const passage of passages) {
        const sourcePath = `${chapterPath}/${passage.id}`;
        assert.ok(passage.original.trim(), sourcePath);
        assert.equal(Boolean(passage.translation.trim()), Boolean(passage.translationSources.length), sourcePath);
        assert.ok(passage.heading || passage.translation.trim(), sourcePath);
        for (const { corpus, line, supplement, references } of passage.translationSources) {
          if (supplement !== undefined) {
            assert.ok(supplement && passage.original.includes(supplement), sourcePath);
            assert.ok(references.length > 0, sourcePath);
            for (const url of references) {
              assert.equal(new URL(url).protocol, 'https:', sourcePath);
              assert.ok(!html.includes(`href="${url.replaceAll('&', '&amp;')}"`), sourcePath);
            }
            continue;
          }
          assert.ok(Object.hasOwn(corpora, corpus) && Number.isInteger(line) && line > 0, sourcePath);
          usedCorpora.add(corpus);
        }
        for (const note of passage.notes || []) {
          assert.ok(note.text.trim(), `${chapterPath}/${passage.id}`);
          assert.ok(passage.original.includes(note.term), `${chapterPath}/${passage.id}/${note.term}`);
        }
      }
      originals.push([chapter.id, passages.map(({ id, original, heading }) => [id, original, heading === true])]);
      readableChapters++;
    }
    const fingerprint = createHash('sha256').update(JSON.stringify(originals)).digest('hex');
    assert.equal(fingerprint, originalFingerprints[book.id], `${book.id} differs from its pinned original`);
  }
  assert.equal(readableChapters, 79);
  assert.deepEqual([...usedCorpora].sort(), ['bangboom', 'niutrans']);
});

test('classics annotate selected characters above the original and link to a separate editions page', () => {
  const readings = readData('pronunciations.json');
  const page = readPage(`${route}/han-fei-zi/49.html`);
  const ruby = (character, pinyin) => `<ruby>${character}<rp>（</rp><rt lang="zh-Latn-pinyin">${pinyin}</rt><rp>）</rp></ruby>`;
  for (const [character, pinyin] of [['蓏', 'luǒ'], ['𦝼', 'lóu'], ['𫘣', 'hàn'], ['缴', 'zhuó']]) {
    assert.equal(readings[character], pinyin);
    assert.equal(page.split(ruby(character, pinyin)).length, 2, character);
  }
  assert.ok(page.includes(`<h1>五${ruby('蠹', 'dù')}</h1>`));
  assert.ok(page.includes(ruby('耒', 'lěi') + '<sup>'), 'keep note markers next to the annotated character');
  assert.ok(readPage(`${route}/shang-jun-shu/18.html`).includes(ruby('𫘧', 'lù')));

  const editions = readPage(`${route}/sources.html`);
  assert.match(editions, /CC BY-SA 4\.0/);
  for (const book of readData('books.json').books) {
    for (const chapter of chaptersOf(book)) {
      assert.ok(editions.includes(`id="${book.id}-${chapter.id}"`));
      assert.ok(editions.includes(`href="${chapter.sourceUrl.replaceAll('&', '&amp;')}"`));
    }
  }
});

test('long translated passages keep their paragraph breaks inside one translation toggle', () => {
  const page = readPage(`${route}/han-fei-zi/49.html`);
  const block = page.match(/<details class="classics-translation" id="translation-p1" open>([\s\S]*?)<\/details>/)?.[1];
  assert.ok(block);
  const [passage] = readData('han-fei-zi/49.json').passages;
  const paragraphs = passage.translation.split('\n\n');
  assert.ok(paragraphs.length > 1);
  assert.equal((block.match(/<p>/g) || []).length, paragraphs.length);
});

test('previously shared translations display under each matching original paragraph', () => {
  const gengfa = readPage(`${route}/shang-jun-shu/01.html`);
  const translation = id => gengfa.match(new RegExp(
    `<details class="classics-translation" id="translation-${id}" open>([\\s\\S]*?)<\\/details>`
  ))?.[1];
  assert.doesNotMatch(translation('p3'), /孝公说/);
  assert.match(translation('p4'), /<p>孝公说： 好！<\/p>/);
  assert.match(translation('p5'), /希望国君认真考虑这样的事。<\/p>$/);
  assert.match(translation('p6'), /<p>公孙鞅说/);
  assert.doesNotMatch(translation('p6'), /希望国君认真考虑这样的事/);
  assert.doesNotMatch(translation('p8'), /孝公说/);
  assert.match(translation('p9'), /<p>孝公说： 好。我听说/);

  const quqiang = readPage(`${route}/shang-jun-shu/04.html`);
  const passage = quqiang.match(/<details class="classics-translation" id="translation-p7" open>[\s\S]*?<\/details>/)?.[0];
  assert.match(passage, /有了金子，粮食就没有了。粮食流入国内，黄金就会流出国境。/);
});

test('a corpus line that straddles two passages is split without repeating the previous story', () => {
  const { passages } = readData('han-fei-zi/22.json');
  const first = passages.find(passage => passage.id === 'p21');
  const second = passages.find(passage => passage.id === 'p22');
  assert.match(first.translation, /张谴死后，韩君就让公乘无正做相。$/);
  assert.match(second.translation, /^乐羊担任魏将去攻打中山国/);
  assert.deepEqual(first.translationSources.at(-1), { corpus: 'niutrans', line: 99, part: 1 });
  assert.deepEqual(second.translationSources[0], { corpus: 'niutrans', line: 99, part: 2 });

  const lesson = passages.find(passage => passage.id === 'p16');
  const story = passages.find(passage => passage.id === 'p17');
  assert.match(lesson.translation, /向圣人的智慧学习，不是错了吗？$/);
  assert.match(story.translation, /^有人向楚王进献不死之药/);
});

test('chapter navigation skips both lost chapters and complex source structures survive import', () => {
  for (const [before, after] of [['15', '17'], ['20', '22']]) {
    const chapter = readPage(`${route}/shang-jun-shu/${before}.html`)
      .match(/<nav class="classics-pagination"[^>]*>[\s\S]*?<\/nav>/)?.[0];
    assert.ok(chapter?.includes(`${after}.html`), `${before} should link to ${after}`);
  }
  const cunHan = readData('han-fei-zi/02.json').passages.map(passage => passage.original).join('\n');
  const hanFei = cunHan.indexOf('韩事秦');
  const liSiResponse = cunHan.indexOf('诏以韩客');
  const liSiLetter = cunHan.indexOf('李斯往诏韩王');
  assert.ok(hanFei >= 0 && liSiResponse > hanFei && liSiLetter > liSiResponse);

  const sevenTechniques = readData('han-fei-zi/30.json').passages;
  assert.ok(sevenTechniques.some(passage => passage.heading && /参观一/.test(passage.original)));
  assert.ok(sevenTechniques.some(passage => passage.heading && /倒言七.*右经/.test(passage.original)));
});
