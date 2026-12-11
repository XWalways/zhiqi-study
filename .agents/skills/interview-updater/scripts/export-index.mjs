import fs from 'node:fs';
import { check, cli, figuresIn, json, options, plainText, readChapters, repoRoot } from '../tools/io.mjs';

cli(() => {
  const { repo, format = 'json', out } = options({ format: { type: 'string' }, out: { type: 'string' } });
  check(['json', 'md'].includes(format), '--format 必须为 json 或 md');
  const stats = { chapters: 0, sections: 0, followups: 0 };
  const chapters = [];
  for (const [id, { title, sections }] of readChapters(repoRoot(repo))) {
    stats.chapters++;
    stats.sections += sections.length;
    chapters.push({
      id, title,
      sections: sections.map(section => {
        const subheadings = Array.from(section.bodyHtml.matchAll(/<h([2-6])\b([^>]*)>([\s\S]*?)<\/h\1>/g),
          ([, , attributes, content]) => {
            const title = plainText(content);
            if (/\b(?:id="[^"]*-supplement-\d+"|class="[^"]*\blesson-detail\b)/.test(attributes) ||
              /追问/.test(title)) stats.followups++;
            return title;
          });
        return {
          id: section.id, title: section.title, summary: section.summary,
          subheadings, figureAssets: [...new Set(figuresIn(section.bodyHtml))],
        };
      }),
    });
  }

  let output;
  if (format === 'json') {
    output = json({ stats, chapters });
  } else {
    const lines = ['# 面经知识索引', '', `${stats.chapters} 章 · ${stats.sections} 个知识点 · ${stats.followups} 个追问`];
    for (const { id, title, sections } of chapters) {
      lines.push('', `## ${id} ${title}`, '');
      for (const section of sections) {
        lines.push(`- ${section.title} (` + '`' + section.id + '`' + `) · ${section.summary}`);
        if (section.subheadings.length) lines.push(`  - 小节 · ${section.subheadings.join(' / ')}`);
        if (section.figureAssets.length) lines.push(`  - 配图 · ${section.figureAssets.join(' / ')}`);
      }
    }
    output = lines.join('\n') + '\n';
  }
  if (out) fs.writeFileSync(out, output);
  else process.stdout.write(output);
});
