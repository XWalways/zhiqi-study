import fs from 'node:fs';
import path from 'node:path';
import { batchRoot, cli, loadCompiler, options, repoRoot, withLock, writeTransaction } from '../tools/io.mjs';
import { updateStyleReport } from '../tools/proposal.mjs';

cli(async () => {
  const args = options({ batch: { type: 'string' }, 'force-csdn': { type: 'string' } });
  const repo = repoRoot(args.repo);
  const batch = batchRoot(args.batch);
  const { compilePlan } = await loadCompiler();
  const { inspectDraftStyle } = await import('../tools/csdn-style.mjs');
  withLock(repo, () => {
    const plan = compilePlan(repo, batch, { forceCsdn: args['force-csdn'] });
    const report = [];
    for (const { title, draftPath } of plan.manifest.csdnDrafts) {
      const markdown = plan.draftFiles.get(path.join(batch, draftPath));
      const warnings = inspectDraftStyle(markdown);
      report.push(`### ${title}`, '');
      for (const { lines, message } of warnings) {
        const location = `第 ${lines.join('、')} 行`;
        console.warn(`WARN CSDN 写作 · ${draftPath} · ${location} · ${message}`);
        report.push(`- ${location} · ${message}`);
      }
      if (!warnings.length) report.push('- 本篇未触发写作提示。');
      report.push('');
    }
    const proposal = path.join(batch, 'proposal.md');
    const existing = fs.existsSync(proposal) ? fs.readFileSync(proposal, 'utf8') : '';
    const body = report.length ? report.join('\n').trimEnd() : '本批无待成篇的 CSDN 草稿。';
    writeTransaction(new Map([[proposal, updateStyleReport(existing, body)]]));
    console.log(`预检通过：${plan.context.batchId}，${plan.context.items.length} 个条目。CSDN 写作体检已更新 proposal.md。`);
  });
});
