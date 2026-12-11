import {
  batchRoot, check, cli, loadCompiler, options, repoRoot, withLock, writeTransaction,
} from '../tools/io.mjs';

cli(async () => {
  const args = options({
    batch: { type: 'string' },
    'dry-run': { type: 'boolean' },
    apply: { type: 'boolean' },
    'force-csdn': { type: 'string' },
  });
  check(!(args.apply && args['dry-run']), '--apply 与 --dry-run 不能同时使用');
  const repo = repoRoot(args.repo);
  const batch = batchRoot(args.batch);
  const { compilePlan, approvedBatch, applicationFiles, previewFiles } = await loadCompiler();
  withLock(repo, () => {
    if (args.apply) approvedBatch(batch);
    const plan = compilePlan(repo, batch, { forceCsdn: args['force-csdn'], apply: args.apply });
    writeTransaction(args.apply ? applicationFiles(plan, repo, batch) : previewFiles(plan, repo, batch));
    console.log(`${args.apply ? '已入库' : '已生成预览'}：${plan.context.batchId}，新增 ${plan.counts.new}，补充 ${plan.counts.enrich}，CSDN 草稿 ${plan.manifest.csdnDrafts.length}`);
  });
});
