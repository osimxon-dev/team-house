// One git worktree per worker (the opt-in `worktrees` setting), so two workers never edit the same files.
// Nothing here forces or deletes work: a worktree with changes stays on disk, and so does its branch.
import { execFile } from 'node:child_process';
import { mkdir, rmdir, stat } from 'node:fs/promises';
import { basename, dirname, isAbsolute, join, relative } from 'node:path';

const git = (cwd: string, args: string[]): Promise<string> =>
  new Promise((ok, fail) => {
    // The repository's hooks are not run by TeamHouse's own git commands.
    execFile(
      'git',
      ['-C', cwd, '-c', 'core.hooksPath=/dev/null', ...args],
      { timeout: 60_000, windowsHide: true },
      (err, out) => (err ? fail(err) : ok(String(out).trim())),
    );
  });

export interface Worktree {
  /** The folder the worker runs in: the same place inside the copy as `project` is inside the repository. */
  cwd: string;
  branch: string;
  /** Removes it again. Only for a worker that never started; git refuses if anything was changed. */
  undo(): Promise<void>;
}

/** Git refuses to remove a folder with changed or new files, and `-d` keeps a branch whose commits are merged nowhere. */
async function remove(repo: string, dir: string, branch: string): Promise<void> {
  await git(repo, ['worktree', 'remove', dir]);
  await git(repo, ['branch', '-d', branch]).catch(() => undefined);
}

// Workers of a team start together: `git worktree add` runs one at a time, so they do not fight over git's locks.
let queue: Promise<unknown> = Promise.resolve();

/** A new worktree of `project`'s repository on branch `teamhouse/<id>`, from its current commit. Throws when it cannot. */
export function addWorktree(project: string, root: string, sessionId: string): Promise<Worktree> {
  const next = queue.then(async () => {
    const repo = await git(project, ['rev-parse', '--show-toplevel']);
    const prefix = await git(project, ['rev-parse', '--show-prefix']);
    // The id only: the worker's name is user text and does not belong in a ref or a path.
    const short = sessionId.slice(0, 8);
    const dir = join(root, short, basename(repo));
    const branch = `teamhouse/${short}`;
    await mkdir(join(root, short), { recursive: true });
    await git(repo, ['worktree', 'add', '-b', branch, dir, 'HEAD']);
    const undo = (): Promise<void> => remove(repo, dir, branch).catch(() => undefined);
    const cwd = join(dir, prefix);
    // A folder that is not in the last commit does not exist in the copy.
    if (!(await stat(cwd).catch(() => undefined))?.isDirectory()) {
      await undo();
      throw new Error('the folder is not in the last commit');
    }
    return { cwd, branch, undo };
  });
  queue = next.catch(() => undefined);
  return next;
}

/**
 * Removes the worktree of a worker that was taken out of the history: nothing leads to it any more. Only when nothing would
 * be lost: a changed, new or ignored file (`.env`) keeps it; ignored folders are dependencies and build output. Returns
 * whether the folder is gone.
 */
export function dropWorktree(cwd: string, root: string): Promise<boolean> {
  const next = queue.then(async () => {
    const inside = relative(root, cwd);
    if (!inside || inside.startsWith('..') || isAbsolute(inside)) return false;
    const left = (await git(cwd, ['status', '--porcelain', '--ignored'])).split('\n').filter(Boolean);
    if (left.some((line) => !(line.startsWith('!! ') && line.endsWith('/')))) return false;
    const dir = await git(cwd, ['rev-parse', '--show-toplevel']);
    const repo = await git(cwd, ['rev-parse', '--path-format=absolute', '--git-common-dir']);
    const branch = await git(cwd, ['branch', '--show-current']);
    await remove(repo, dir, branch);
    await rmdir(dirname(dir)).catch(() => undefined); // the worker's own folder around the copy, now empty
    return true;
  });
  queue = next.catch(() => undefined);
  return next;
}
