import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

export const skillDir = fileURLToPath(new URL('../', import.meta.url));
export const coursePath = 'courses/computer/interview';
export const updatesPath = 'deliverables/interview-updates';
export const columnPath = '.agents/skills/interview-updater/references/csdn-column-map.json';
export const chapterIds = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0'));
export const slug = /^[a-z0-9-]+$/;
export const assetName = /^[a-z0-9-]+\.(?:png|jpe?g|webp|gif)$/;
export const blockedHtml = /blog\.csdn\.net|CC BY-SA|wwxxalways|<script\b|<iframe\b/i;

export function check(condition, message) {
  if (!condition) throw new Error(message);
}

export function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`${file}: ${error.message}`, { cause: error });
  }
}

export function json(value) {
  return JSON.stringify(value, null, 2) + '\n';
}

export function options(extra) {
  return parseArgs({ options: { repo: { type: 'string' }, ...extra } }).values;
}

export async function cli(main) {
  try {
    await main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

export function repoRoot(requested) {
  const fallback = '/Users/xiaowei/AICodingProjects/social/AIStudy/zhiqi-study';
  const candidates = requested ? [path.resolve(requested)] : [process.cwd(), skillDir, fallback];
  for (const candidate of candidates) {
    let dir = candidate;
    while (true) {
      if (fs.existsSync(path.join(dir, coursePath, 'course.json'))) return fs.realpathSync(dir);
      const parent = path.dirname(dir);
      if (requested || parent === dir) break;
      dir = parent;
    }
  }
  throw new Error(`找不到面经仓库。请使用 --repo 指定仓库根目录${requested ? `（${requested}）` : ''}。`);
}

export function batchRoot(requested) {
  check(requested, '缺少 --batch <batchDir>');
  return fs.realpathSync(requested);
}

export function chapterFile(chapter) {
  return `${coursePath}/chapters/${chapter}-lessons.json`;
}

export function readChapters(repo) {
  return new Map(chapterIds.map(id => [id, readJson(path.join(repo, chapterFile(id)))]));
}

export function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

export function plainText(html) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return html.replace(/<[^>]+>/g, ' ').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (encoded, entity) => {
    if (entity[0] !== '#') return Object.hasOwn(entities, entity) ? entities[entity] : encoded;
    const code = /^#x/i.test(entity) ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return code <= 0x10ffff ? String.fromCodePoint(code) : encoded;
  })
    .replace(/\s+/g, ' ').trim();
}

export function figuresIn(html) {
  return Array.from(html.matchAll(/<img src="\.\/figures\/([a-z0-9-]+\.(?:png|jpeg|jpg|webp|gif))"/g),
    match => match[1]);
}

function snapshot(file) {
  const status = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!status) return null;
  check(status.isFile(), `产物必须是普通文件：${file}`);
  return { bytes: fs.readFileSync(file), mode: status.mode & 0o777 };
}

function checkParents(file) {
  let dir = path.dirname(file);
  while (true) {
    const status = fs.lstatSync(dir, { throwIfNoEntry: false });
    check(!status || status.isDirectory(), `产物的上级路径必须是普通目录：${dir}`);
    const parent = path.dirname(dir);
    if (parent === dir) return;
    dir = parent;
  }
}

function replaceFile(file, bytes, mode, createdDirs) {
  const missing = [];
  let dir = path.dirname(file);
  while (!fs.existsSync(dir)) {
    missing.unshift(dir);
    dir = path.dirname(dir);
  }
  for (const entry of missing) {
    fs.mkdirSync(entry);
    createdDirs.add(entry);
  }
  const temp = fs.mkdtempSync(path.join(path.dirname(file), '.interview-updater-'));
  try {
    const staged = path.join(temp, 'file');
    fs.writeFileSync(staged, bytes, { mode });
    fs.renameSync(staged, file);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

// All writes use same-directory renames. A failed operation restores only its own files.
export function writeTransaction(files, afterWrite = () => {}) {
  const original = new Map();
  for (const file of files.keys()) {
    checkParents(file);
    original.set(file, snapshot(file));
  }
  const changed = [];
  const createdDirs = new Set();
  try {
    for (const [file, bytes] of files) {
      const previous = original.get(file);
      if (bytes === null && !previous) continue;
      if (bytes !== null && previous?.bytes.equals(Buffer.from(bytes))) continue;
      if (bytes === null) fs.unlinkSync(file);
      else replaceFile(file, bytes, previous?.mode, createdDirs);
      changed.push(file);
    }
    afterWrite();
  } catch (error) {
    const failures = [];
    for (const file of changed.reverse()) {
      try {
        const previous = original.get(file);
        if (previous) replaceFile(file, previous.bytes, previous.mode, createdDirs);
        else fs.unlinkSync(file);
      } catch (rollbackError) {
        failures.push(rollbackError.message);
      }
    }
    for (const dir of [...createdDirs].reverse()) {
      try {
        fs.rmdirSync(dir);
      } catch (rollbackError) {
        if (rollbackError.code !== 'ENOTEMPTY') failures.push(rollbackError.message);
      }
    }
    if (failures.length) throw new Error(`${error.message}\n回滚失败：${failures.join('\n')}`, { cause: error });
    throw error;
  }
}

function deadProcess(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return false;
  } catch (error) {
    if (error.code === 'ESRCH') return true;
    if (error.code === 'EPERM') return false;
    throw error;
  }
}

function removeEmptyLock(file) {
  try {
    fs.rmdirSync(file);
  } catch (error) {
    // A competing process can already have acquired the directory.
    if (!['ENOENT', 'ENOTEMPTY', 'EEXIST'].includes(error.code)) throw error;
  }
}

function reclaimLock(file) {
  const status = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!status) return true;
  try {
    if (status.isDirectory()) {
      const owners = fs.readdirSync(file);
      if (owners.length) {
        const [owner] = owners;
        if (owners.length !== 1 || !/^pid-\d+-[a-zA-Z0-9]+$/.test(owner) ||
          !deadProcess(Number(owner.split('-')[1]))) return false;
        // The owner marker is unique, so a stale reaper cannot unlink a new owner's marker.
        fs.rmSync(path.join(file, owner), { force: true });
      }
      removeEmptyLock(file);
      return true;
    }
    if (!status.isFile()) return false;
    // Versions that used a regular PID file can leave one behind.
    const pid = fs.readFileSync(file, 'utf8').trim();
    if (!/^\d+$/.test(pid) || !deadProcess(Number(pid))) return false;
    fs.unlinkSync(file);
    return true;
  } catch (error) {
    if (['ENOENT', 'EISDIR', 'ENOTDIR'].includes(error.code)) return true;
    // On macOS unlinking a directory reports EPERM if a new owner won the rename.
    if (error.code === 'EPERM' && fs.lstatSync(file, { throwIfNoEntry: false })?.isDirectory()) return true;
    throw error;
  }
}

export function withLock(repo, operation) {
  const key = createHash('sha256').update(repo).digest('hex');
  const file = path.join(os.tmpdir(), `interview-updater-${key}.lock`);
  const candidate = fs.mkdtempSync(file + '-');
  const owner = `pid-${process.pid}-${path.basename(candidate).slice(-6)}`;
  let acquired = false;
  try {
    fs.writeFileSync(path.join(candidate, owner), '');
    // Atomic rename publishes a non-empty directory and cannot displace another owner.
    while (!acquired) {
      try {
        fs.renameSync(candidate, file);
        acquired = true;
      } catch (error) {
        if (!['EEXIST', 'ENOTEMPTY', 'ENOTDIR', 'EISDIR'].includes(error.code)) throw error;
        check(reclaimLock(file), `已有面经写入任务进行中。锁文件：${file}`);
      }
    }
    return operation();
  } finally {
    if (acquired) {
      fs.unlinkSync(path.join(file, owner));
      removeEmptyLock(file);
    } else {
      fs.rmSync(candidate, { recursive: true, force: true });
    }
  }
}

export async function loadCompiler() {
  try {
    return await import('./compile.mjs');
  } catch (error) {
    if (error.code === 'ERR_MODULE_NOT_FOUND' && /Cannot find package '(?:js-yaml|katex|marked)'/.test(error.message)) {
      throw new Error('缺少面经编译依赖。请在仓库根目录执行 npm --prefix .agents/skills/interview-updater/tools install');
    }
    throw error;
  }
}
