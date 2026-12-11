import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { assertUnstaged, command, commitPaths, git } from '../tools/git.mjs';
import {
  batchRoot, check, cli, loadCompiler, options, repoRoot, updatesPath, withLock, writeTransaction,
} from '../tools/io.mjs';

const deployUrl = 'https://github.com/XWalways/zhiqi-study/actions/workflows/deploy.yml';

function node22(repo) {
  const nvm = path.join(os.homedir(), '.nvm', 'versions', 'node');
  const installed = fs.existsSync(nvm) ? fs.readdirSync(nvm).filter(name => /^v\d+\.\d+\.\d+$/.test(name)) : [];
  const candidates = [
    process.execPath, 'node', '/opt/homebrew/bin/node', '/usr/local/bin/node', '/usr/bin/node',
    ...installed.sort((a, b) => b.localeCompare(a, undefined, { numeric: true })).map(version => path.join(nvm, version, 'bin/node')),
  ];
  for (const candidate of new Set(candidates)) {
    const version = spawnSync(candidate, ['-p', 'process.versions.node'], { cwd: repo, encoding: 'utf8' });
    if (version.status === 0 && Number(version.stdout.split('.')[0]) >= 22) return candidate;
  }
  throw new Error('找不到 Node.js 22 或更高版本');
}

function bump(repo, relative, pattern) {
  const file = path.join(repo, relative);
  const before = fs.readFileSync(file, 'utf8');
  check(Array.from(before.matchAll(pattern)).length === 1, `无法唯一定位缓存版本：${relative}`);
  return [file, before.replace(pattern, (_match, prefix, version) => `${prefix}${Number(version) + 1}`)];
}

function inputsForCommit(batch) {
  const inputs = ['batch.md', 'proposal.md', 'raw-sources.json'].map(name => path.join(batch, name));
  const figures = path.join(batch, 'figures');
  if (fs.existsSync(figures)) {
    for (const asset of fs.readdirSync(figures)) inputs.push(path.join(figures, asset));
  }
  for (const input of inputs) check(fs.lstatSync(input).isFile(), `批次输入必须为普通文件：${input}`);
  return inputs;
}

function assertClean(repo, paths) {
  const dirty = git(repo, 'status', '--porcelain=v1', '--untracked-files=all', '--', ...paths);
  check(!dirty, `发布白名单内存在未提交修改，请先处理这些文件：\n${dirty}`);
}

function assertOriginAtHead(repo, head) {
  const output = git(repo, 'ls-remote', '--exit-code', 'origin', 'refs/heads/main');
  check(output.split(/\s+/, 1)[0] === head, '本地 HEAD 与 origin/main 不一致。请同步基线或使用 --no-push。');
}

function buildAndTest(repo, node) {
  const tests = fs.readdirSync(path.join(repo, 'tests')).filter(file => file.endsWith('.test.cjs')).sort();
  check(tests.length, '仓库没有 tests/*.test.cjs');
  console.log(command(repo, node, ['scripts/build.mjs']).trimEnd());
  const { NODE_TEST_CONTEXT, ...env } = process.env;
  console.log(command(repo, node, ['--test', ...tests.map(file => path.join('tests', file))], { env }).trimEnd());
}

cli(async () => {
  const args = options({
    batch: { type: 'string' },
    'no-push': { type: 'boolean' },
    'no-commit': { type: 'boolean' },
    'force-csdn': { type: 'string' },
  });
  const repo = repoRoot(args.repo);
  const batch = batchRoot(args.batch);
  const { approvedBatch, applicationFiles, compilePlan } = await loadCompiler();
  withLock(repo, () => {
    check(fs.realpathSync(git(repo, 'rev-parse', '--show-toplevel')) === repo, '请从目标 Git 仓库根目录发布');
    check(git(repo, 'branch', '--show-current') === 'main', '面经发布仅支持 main 分支');
    const head = git(repo, 'rev-parse', 'HEAD');
    approvedBatch(batch, { rawRequired: true });
    const plan = compilePlan(repo, batch, { forceCsdn: args['force-csdn'], apply: true });
    check(batch === path.join(repo, updatesPath, 'batches', plan.context.batchId),
      `发布批次须位于 ${updatesPath}/batches/${plan.context.batchId}`);

    const inputs = inputsForCommit(batch);
    const versions = new Map([
      bump(repo, 'scripts/build.mjs', /(['"]computer\/interview['"]\s*:\s*['"]\?v=interview-)(\d+)(?=['"])/g),
      bump(repo, 'src/sw.js', /(const CACHE_NAME\s*=\s*['"]zhiqi-study-v)(\d+)(?=['"])/g),
    ]);
    const files = applicationFiles(plan, repo, batch, versions, inputs);
    const relative = file => path.relative(repo, file);
    const paths = [...new Set([...files.keys(), ...inputs].map(relative))].sort();
    assertClean(repo, [...plan.checkedPaths, ...Array.from(versions.keys(), relative)]);
    assertUnstaged(repo, paths);
    const push = !args['no-push'] && !args['no-commit'];
    if (push) assertOriginAtHead(repo, head);
    const node = node22(repo);
    let building = false;
    try {
      writeTransaction(files, () => {
        building = true;
        buildAndTest(repo, node);
        check(git(repo, 'rev-parse', 'HEAD') === head, '构建期间 HEAD 发生变化，暂停发布');
        if (!args['no-commit']) {
          const { start, end } = plan.context.dateRange;
          commitPaths(repo, paths, `content(interview): update ${start}~${end} (+${plan.counts.new} topics, +${plan.counts.enrich} enrichments)`);
        }
      });
    } catch (error) {
      if (building) {
        try {
          command(repo, node, ['scripts/build.mjs']);
        } catch (buildError) {
          throw new Error(`${error.message}\n恢复源文件后重新构建失败：${buildError.message}`, { cause: error });
        }
      }
      throw error;
    }
    if (args['no-commit']) {
      console.log(`已入库并通过验证：${plan.context.batchId}`);
      return;
    }
    const sha = git(repo, 'rev-parse', 'HEAD');
    if (push) {
      try {
        // Pin the verified commit even if the local branch moves after the commit.
        git(repo, 'push', 'origin', `${sha}:refs/heads/main`);
      } catch (error) {
        throw new Error(`本地提交 ${sha} 已保留，推送结果未确认。\n${error.message}`, { cause: error });
      }
      console.log(`已推送 ${sha}\n部署状态：${deployUrl}`);
    } else {
      console.log(`已本地提交 ${sha}`);
    }
  });
});
