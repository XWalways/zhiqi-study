import { draftParser } from './render.mjs';

const phrases = /综上所述|总而言之|值得注意的是|需要指出的是|至关重要|核心痛点|不仅如此|与此同时|显而易见|赋能|深度剖析|显著提升/g;
const pairedPhrase = /一方面(?:(?!\n[ \t]*\n)[^。！？!?]){0,120}?另一方面/g;
const ignoredTokens = new Set(['code', 'codespan', 'blockMath', 'inlineMath', 'html', 'image']);
const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const newlineCount = text => (text.match(/\n/g) ?? []).length;

function visibleBlock(token) {
  const ignored = new Set();
  draftParser.walkTokens([token], part => {
    if (ignoredTokens.has(part.type)) ignored.add(part.raw);
    if (part.type === 'link' && /^https?:\/\//i.test(part.href)) ignored.add(part.href);
  });
  if (!ignored.size) return token.raw;
  const protectedParts = [...ignored].filter(Boolean).sort((a, b) => b.length - a.length)
    .map(text => escapeRegex(text).replaceAll('\n', '\\n[ \\t>]*'));
  if (!protectedParts.length) return token.raw;
  return token.raw.replace(new RegExp(protectedParts.join('|'), 'g'), text => text.replace(/[^\n]/g, ' '));
}

function draftBlocks(markdown) {
  // Use original Markdown offsets so line numbers match the exported .md file.
  const source = markdown.replace(/\r\n?/g, '\n');
  const tokens = draftParser.lexer(source);
  let cursor = 0;
  let cursorLine = 1;
  let endLine = 1;
  const blocks = [];
  for (const token of tokens) {
    const start = source.indexOf(token.raw, cursor);
    const line = start >= 0 ? cursorLine + newlineCount(source.slice(cursor, start)) : endLine;
    endLine = line + newlineCount(token.raw);
    if (start >= 0) {
      cursor = start + token.raw.length;
      cursorLine = endLine;
    }
    blocks.push({ token, line, text: ignoredTokens.has(token.type) ? '' : visibleBlock(token) });
  }
  return blocks;
}

function phraseWarnings(blocks) {
  const found = new Map();
  for (const { text, line } of blocks) {
    const matches = [
      ...Array.from(text.matchAll(phrases), match => ({ phrase: match[0], index: match.index })),
      ...Array.from(text.matchAll(pairedPhrase), match => ({ phrase: '一方面…另一方面…', index: match.index })),
    ];
    for (const { phrase, index } of matches.sort((a, b) => a.index - b.index)) {
      const hits = found.get(phrase) ?? [];
      hits.push(line + newlineCount(text.slice(0, index)));
      found.set(phrase, hits);
    }
  }
  return [...found].map(([phrase, hits]) => ({
    lines: [...new Set(hits)],
    message: `套话「${phrase}」出现 ${hits.length} 次。删掉铺垫，或补上具体条件与证据。`,
  }));
}

function listWarnings(blocks) {
  let total = 0;
  let longest = 0;
  const bold = [];
  for (const block of blocks.filter(({ token }) => token.type === 'list')) {
    let streak = 0;
    for (const [index, line] of block.text.split('\n').entries()) {
      const item = /^[ \t]*(?:[-+*]|\d{1,9}[.)])[ \t]+(.*)$/.exec(line);
      if (!item) continue;
      total++;
      if (/^(?:\*\*[^*\n]+\*\*|__[^_\n]+__)[ \t]*[：:]/.test(item[1])) {
        bold.push(block.line + index);
        longest = Math.max(longest, ++streak);
      } else {
        streak = 0;
      }
    }
  }
  if (longest < 4 && bold.length * 2 <= total) return [];
  return [{
    lines: bold,
    message: `加粗冒号项占 ${bold.length}/${total} 个列表项，最长连续 ${longest} 项。因果与取舍可合并为自然段。`,
  }];
}

function repeatedHeadings(blocks) {
  let entry;
  const entries = [];
  for (const { token, line } of blocks) {
    if (token.type !== 'heading') continue;
    const label = token.text.replace(/\s+/g, ' ').trim();
    if (token.depth === 2) {
      entry = { line, headings: [] };
      entries.push(entry);
    } else if (token.depth > 2 && entry) {
      entry.headings.push({ depth: token.depth, label });
    }
  }
  const sequences = new Map();
  for (const { line, headings } of entries) {
    if (headings.length < 2) continue;
    const key = JSON.stringify(headings);
    if (!sequences.has(key)) sequences.set(key, { headings, lines: [] });
    sequences.get(key).lines.push(line);
  }
  return [...sequences.values()].filter(({ lines }) => lines.length > 1).map(({ headings, lines }) => ({
    lines,
    message: `${lines.length} 个考点的小标题顺序相同（${headings.map(({ label }) => label).join(' → ')}）。可按问题更换切入点。`,
  }));
}

const lengthOf = text => (text.match(/[\p{L}\p{N}]/gu) ?? []).length;

function uniformLengths(samples, minimum, label) {
  const eligible = samples.filter(({ length }) => length > 0);
  if (eligible.length < minimum) return [];
  const mean = eligible.reduce((sum, sample) => sum + sample.length, 0) / eligible.length;
  const variance = eligible.reduce((sum, { length }) => sum + (length - mean) ** 2, 0) / eligible.length;
  if (Math.sqrt(variance) / mean > 0.15) return [];
  return [{
    lines: [...new Set(eligible.map(({ line }) => line))],
    message: `${eligible.length} 处${label}接近，每处平均约 ${Math.round(mean)} 字。可把短结论单独写，再展开算式或排错过程。`,
  }];
}

function rhythmWarnings(blocks) {
  const paragraphs = blocks.filter(({ token }) => token.type === 'paragraph');
  const sentences = paragraphs.flatMap(({ line, text }) =>
    Array.from(text.matchAll(/[^。！？!?]+?(?:[。！？!?]+|\.(?=\s|$)|$)/g), match => ({
      line: line + newlineCount(text.slice(0, match.index) + (match[0].match(/^\s*/)?.[0] ?? '')),
      length: lengthOf(match[0]),
    })));
  return [
    ...uniformLengths(sentences, 6, '句子长度'),
    ...uniformLengths(paragraphs.map(({ line, text }) => ({ line, length: lengthOf(text) })), 4, '段落长度'),
  ];
}

export function inspectDraftStyle(markdown) {
  const blocks = draftBlocks(markdown);
  return [
    ...phraseWarnings(blocks),
    ...listWarnings(blocks),
    ...repeatedHeadings(blocks),
    ...rhythmWarnings(blocks),
  ];
}
