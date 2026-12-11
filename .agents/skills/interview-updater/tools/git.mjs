import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { check } from './io.mjs';

export function command(repo, program, args, options = {}) {
  const result = spawnSync(program, args, { cwd: repo, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const info = [result.stdout, result.stderr].filter(Boolean).join('\n').trim();
    throw new Error(`${program} ${args.join(' ')} 失败（${result.signal ?? result.status}）\n${info}`);
  }
  return result.stdout;
}

export function git(repo, ...args) {
  return command(repo, 'git', ['--literal-pathspecs', ...args]).replace(/\n$/, '');
}

export function assertUnstaged(repo, paths) {
  const staged = git(repo, 'diff', '--cached', '--name-only', '--', ...paths);
  check(!staged, `白名单内存在用户已暂存的文件：\n${staged}`);
}

export function commitPaths(repo, paths, message, { allowEmpty = false } = {}) {
  const changes = new Set(git(repo, 'status', '--porcelain=v1', '-z', '--untracked-files=all',
    '--no-renames', '--', ...paths).split('\0').filter(Boolean).map(entry => entry.slice(3)));
  const changed = paths.filter(file => changes.has(file));
  if (allowEmpty && !changed.length) return false;
  check(changed.length, '没有可提交的变更');
  try {
    const existing = changed.filter(file => fs.existsSync(path.join(repo, file)));
    const deleted = changed.filter(file => !fs.existsSync(path.join(repo, file)));
    if (existing.length) git(repo, 'add', '--', ...existing);
    if (deleted.length) git(repo, 'add', '-u', '--', ...deleted);
    git(repo, 'commit', '--only', '-m', message, '--', ...changed);
  } catch (error) {
    try {
      git(repo, 'reset', '--quiet', 'HEAD', '--', ...changed);
    } catch (rollbackError) {
      throw new Error(`${error.message}\n暂存区回滚失败：${rollbackError.message}`, { cause: error });
    }
    throw error;
  }
  return true;
}
