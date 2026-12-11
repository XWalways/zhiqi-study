import katex from 'katex';
import { Marked, Renderer } from 'marked';
import { assetName, blockedHtml, check, escapeHtml, plainText } from './io.mjs';

const siteChapterLink = /^\.\/(\d{2})\.html#([a-z0-9-]+)$/;
const siteRelativeLink = /^(?:\.\/\d{2}\.html(?:[#?]|$)|\.\.\/|#)/;
const leftoverSiteLink = /\.\/\d{2}\.html#[^\s)>'"]+/;

function renderMath(tex, block) {
  const { 0: wrapped, 1: math } = /<span class="katex">(<math[\s\S]*?<\/math>)<\/span>/
    .exec(katex.renderToString(tex, { output: 'mathml', displayMode: block })) ?? {};
  check(wrapped, 'KaTeX 未生成对应的 MathML');
  return block
    ? `<div class="interview-equation" tabindex="0" role="group" aria-label="公式">${math}</div>\n`
    : `<span class="interview-inline-math">${math}</span>`;
}

const blockMath = {
  name: 'blockMath',
  level: 'block',
  start(source) { return source.match(/(?:^|\n)\$\$/)?.index; },
  tokenizer(source) {
    const match = /^\$\$((?:\\[\s\S]|[^$\\]|\$(?!\$))+?)\$\$[ \t]*(?:\n|$)/.exec(source);
    if (match?.[1].trim()) return { type: 'blockMath', raw: match[0], tex: match[1].trim() };
  },
  renderer(token) { return renderMath(token.tex, true); },
};

const inlineMath = {
  name: 'inlineMath',
  level: 'inline',
  start(source) { return source.indexOf('$'); },
  tokenizer(source) {
    const match = /^\$(?!\$)((?:\\[^\n]|[^$\\\n])+?)\$(?!\$)/.exec(source);
    if (match?.[1].trim()) return { type: 'inlineMath', raw: match[0], tex: match[1].trim() };
  },
  renderer(token) { return renderMath(token.tex, false); },
};

const escapedDollar = {
  name: 'escapedDollar',
  level: 'inline',
  tokenizer(source) {
    if (source.startsWith('\\$')) return { type: 'escapedDollar', raw: '\\$' };
  },
  renderer() { return '&#36;'; },
};

function formatFigure(token, declared, referenced) {
  const match = /^\.\/figures\/([^/]+)$/.exec(token.href);
  check(match && assetName.test(match[1]), `非法配图引用：${token.href}`);
  const asset = match[1];
  const entry = declared.get(asset);
  check(entry, `正文引用了未在 figures 声明的配图：${asset}`);
  check(token.text === entry.caption, `配图 alt 与 caption 不一致：${asset}`);
  referenced.add(asset);
  const caption = escapeHtml(entry.caption);
  return `<figure class="lesson-figure interview-figure"><a href="./figures/${asset}" target="_blank" rel="noopener" aria-label="打开原图：${caption}"><img src="./figures/${asset}" alt="${caption}" loading="lazy" decoding="async" width="${entry.width}" height="${entry.height}"></a><figcaption>${caption}</figcaption></figure>\n`;
}

function codeBlock(token) {
  const lang = token.lang?.trim().split(/\s+/, 1)[0] || 'text';
  check(/^[a-z0-9][a-z0-9-]*$/i.test(lang), `代码语言标识无效：${lang}`);
  return `<pre><code class="language-${lang.toLowerCase()}">${escapeHtml(token.text)}</code></pre>\n`;
}

function markdownLink(token, topics) {
  if (token.href.startsWith('./') && /\.html(?:[#?]|$)/.test(token.href)) {
    const match = siteChapterLink.exec(token.href);
    check(match && topics.get(match[2]) === match[1], `站内断链：${token.href}`);
  } else {
    check(/^(?:https?:\/\/|mailto:|#[a-z0-9-]+$|\.\.\/[a-z0-9-]+\/\d{2}\.html$)/i.test(token.href),
      `链接地址无效：${token.href}`);
  }
}

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const localReferenceDefinition = /^ {0,3}\[[^\]\r\n]+\]:[ \t]*<?(?:\.\/\d{2}\.html(?:[#?][^\s>]+)?|\.\.\/[^\s>]+|#[a-z0-9-]+)>?(?:[ \t]+[^\n]*)?(?:\n|$)/gm;

function rewriteMarkdown(markdown, tokens, replacements, clean = text => text) {
  const protectedTokens = new Set();
  new Marked().walkTokens(tokens, token => {
    if (['code', 'codespan', 'blockMath', 'inlineMath'].includes(token.type)) protectedTokens.add(token.raw);
  });
  const fragments = [...new Set([...protectedTokens, ...replacements.keys()])].sort((a, b) => b.length - a.length);
  const pattern = fragments.length ? new RegExp(fragments.map(escapeRegex).join('|'), 'g') : null;
  let index = 0;
  const output = [];
  for (const match of pattern ? markdown.matchAll(pattern) : []) {
    output.push(clean(markdown.slice(index, match.index)));
    output.push(protectedTokens.has(match[0]) ? match[0] : replacements.get(match[0]));
    index = match.index + match[0].length;
  }
  output.push(clean(markdown.slice(index)));
  return output.join('').trim();
}

function csdnBody(markdown, tokens, links, topics) {
  return rewriteMarkdown(markdown, tokens, links, text =>
    text.replace(localReferenceDefinition, '').replace(/\.\/(\d{2})\.html#([a-z0-9-]+)/g, (href, chapter, topic) => {
      check(topics.get(topic) === chapter, `站内断链：${href}`);
      return `「${topic}」`;
    }));
}

export function csdnSectionBody(body) {
  const markdown = new Marked().use({ extensions: [blockMath, inlineMath] });
  const tokens = markdown.lexer(body);
  const headings = [];
  markdown.walkTokens(tokens, token => {
    if (token.type === 'heading') headings.push(token);
  });
  const shift = 3 - Math.min(3, ...headings.map(heading => heading.depth));
  if (!shift) return body;
  const replacements = new Map();
  for (const { raw, depth, text } of headings) {
    const prefix = '#'.repeat(Math.min(6, depth + shift));
    const atx = /^( {0,3})#{1,6}(?=[ \t\n]|$)/;
    const heading = atx.test(raw) ? raw.replace(atx, `$1${prefix}`)
      : `${prefix} ${text.replace(/\n/g, ' ')}${raw.match(/\n*$/)[0]}`;
    replacements.set(raw, heading);
  }
  return rewriteMarkdown(body, tokens, replacements);
}

export function renderBody(item, topics) {
  const declared = new Map(item.figures.map(figure => [figure.asset, figure]));
  const referenced = new Set();
  const relativeLinks = new Map();
  const markdown = new Marked({ gfm: true }).use({
    extensions: [blockMath, inlineMath, escapedDollar],
    renderer: {
      html(token) {
        if (blockedHtml.test(token.raw)) throw new Error('命中禁止内容');
        if (/<pre\b/i.test(token.raw)) throw new Error('裸 <pre>：使用有语言标记的 Markdown 代码围栏');
        throw new Error('正文使用 Markdown，发现原始 HTML');
      },
      code: codeBlock,
      table(token) {
        return Renderer.prototype.table.call(this, token).replace(/^<table>/, '<table class="reference-table">');
      },
      heading({ depth, tokens }) {
        const level = Math.max(depth, 4);
        const detail = level === 5 ? ' class="lesson-detail"' : '';
        return `<h${level}${detail}>${this.parser.parseInline(tokens)}</h${level}>\n`;
      },
      image(token) {
        throw new Error(`配图需要放在正文段落中：${token.href}`);
      },
      paragraph({ tokens }) {
        let html = '';
        let text = [];
        for (const token of tokens) {
          if (token.type === 'image') {
            if (text.length) html += `<p>${this.parser.parseInline(text).trim()}</p>\n`;
            text = [];
            html += formatFigure(token, declared, referenced);
          } else if (text.length || token.type !== 'text' || token.text.trim()) {
            text.push(token);
          }
        }
        if (text.length) html += `<p>${this.parser.parseInline(text).trim()}</p>\n`;
        return html;
      },
      link(token) {
        markdownLink(token, topics);
        if (siteRelativeLink.test(token.href)) relativeLinks.set(token.raw, `「${token.text}」`);
        return false;
      },
    },
  });
  const tokens = markdown.lexer(item.body);
  let html = markdown.parser(tokens);
  for (const asset of declared.keys()) check(referenced.has(asset), `配图未被条目正文引用：${asset}`);

  const related = [];
  for (const { chapter, topic, label } of item.related) {
    check(topics.get(topic) === chapter, `站内断链：./${chapter}.html#${topic}`);
    related.push(`<a href="./${chapter}.html#${topic}">${escapeHtml(label)}</a>`);
  }
  if (related.length) html += `<p>相关知识点 · ${related.join(' · ')}</p>\n`;
  const clearHtml = html.trim();
  check(plainText(clearHtml).length >= 100, '正文纯文本长度必须 ≥ 100');
  const body = csdnBody(item.body, tokens, relativeLinks, topics);
  return {
    html: clearHtml,
    markdown: item.related.length ? body + '\n\n相关知识点：' + item.related.map(link => link.label).join(' · ') : body,
    chars: plainText(clearHtml.replace(/<annotation\b[^>]*>[\s\S]*?<\/annotation>/g, '')).length,
  };
}

export function validateHtml(html, topics, sourceUrls, newContent = html) {
  check(!blockedHtml.test(html), '命中禁止内容');
  for (const url of sourceUrls) check(!html.includes(url) && !html.includes(escapeHtml(url)), `正文泄漏原帖 URL：${url}`);
  const pre = html.replace(/<pre><code class="language-[a-z0-9-]+">[\s\S]*?<\/code><\/pre>/g, '');
  check(!/<\/?pre\b/i.test(pre), '裸 <pre>：使用有语言标记的 Markdown 代码围栏');
  const math = pre.replace(/<code>[\s\S]*?<\/code>/g, '')
    .replace(/<math\b([^>]*)>([\s\S]*?)<\/math>/g, (_match, attributes, content) => {
      check(/^ xmlns="http:\/\/www\.w3\.org\/1998\/Math\/MathML"(?: display="block")?$/.test(attributes) &&
        !/<math\b/i.test(content) && /<annotation encoding="application\/x-tex">[\s\S]*?<\/annotation>/.test(content),
        'MathML 未闭合或缺少 LaTeX annotation');
      return '';
    });
  check(!/<\/?math\b/i.test(math), 'MathML 未闭合或缺少 LaTeX annotation');
  check(!math.includes('$$'), '存在未转换或未闭合的 LaTeX 块 $$');
  for (const [, chapter, topic] of html.matchAll(/href="\.\/(\d{2})\.html#([^"]+)"/g)) {
    check(topics.get(topic) === chapter, `站内断链：./${chapter}.html#${topic}`);
  }
  const anchors = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  check(anchors.length === new Set(anchors).size, 'section 内存在重复 HTML id');
  const figure = /<figure class="lesson-figure interview-figure"><a href="\.\/figures\/([a-z0-9-]+\.(?:png|jpe?g|webp|gif))" target="_blank" rel="noopener" aria-label="打开原图：([^"]+)"><img src="\.\/figures\/\1" alt="\2" loading="lazy" decoding="async" width="[1-9]\d*" height="[1-9]\d*"><\/a><figcaption>\2<\/figcaption><\/figure>/g;
  check(!/<img\b/i.test(newContent.replace(figure, '')), '配图 HTML 不符合本站标准');
}

export const draftParser = new Marked().use({ extensions: [blockMath, inlineMath] });

export function checkDraftIntro(intro) {
  if (!intro) return;
  const tokens = draftParser.lexer(intro);
  check(tokens.some(token => token.type === 'paragraph') &&
    tokens.every(token => ['paragraph', 'space'].includes(token.type)),
    'csdnIntro 使用自然段落，可以包含行内 Markdown');
  draftParser.walkTokens(tokens, token => {
    check(!['html', 'image'].includes(token.type), 'csdnIntro 仅支持 Markdown 文字和行内链接');
    if (token.type === 'link') check(/^(?:https?:\/\/|mailto:)/i.test(token.href), 'csdnIntro 链接须使用 HTTP(S) 或 mailto');
  });
}

export function checkDraft(markdown, sourceUrls) {
  draftParser.walkTokens(draftParser.lexer(markdown), token => {
    if (token.type === 'link') check(!siteRelativeLink.test(token.href), `CSDN 草稿包含站内链接：${token.href}`);
    if (token.type === 'text' && !token.tokens) check(!leftoverSiteLink.test(token.text), 'CSDN 草稿包含站内链接');
  });
  for (const url of sourceUrls) check(!markdown.includes(url), `CSDN 草稿泄漏原帖 URL：${url}`);
}
