import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { addWorktree, dropWorktree } from '../src/main/agents/worktree.js';
import { runCleanups, setup, wait } from './harness.js';

afterEach(runCleanups);

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', ['-C', cwd, '-c', 'user.email=t@t', '-c', 'user.name=t', ...args], { encoding: 'utf8' }).trim();
const temp = async (): Promise<string> => realpathSync(await mkdtemp(join(tmpdir(), 'th-wt-')));

async function repo(): Promise<string> {
  const dir = await temp();
  git(dir, 'init', '-q');
  mkdirSync(join(dir, 'app'));
  writeFileSync(join(dir, 'app', 'a.txt'), 'one\n');
  git(dir, 'add', '.');
  git(dir, 'commit', '-qm', 'first');
  return dir;
}

describe('addWorktree', () => {
  it('makes a copy on its own branch, leaves the repository clean, and undo removes it', async () => {
    const dir = await repo();
    const tree = await addWorktree(dir, await temp(), '12345678-aaaa');
    expect(basename(tree.cwd)).toBe(basename(dir));
    expect(git(tree.cwd, 'branch', '--show-current')).toBe('teamhouse/12345678');
    expect(git(dir, 'status', '--porcelain')).toBe('');
    await tree.undo();
    expect(existsSync(tree.cwd)).toBe(false);
    expect(git(dir, 'branch', '--list', 'teamhouse/*')).toBe('');
  });

  it('keeps the place inside the repository, and undo does not delete changed work', async () => {
    const dir = await repo();
    const tree = await addWorktree(join(dir, 'app'), await temp(), '22222222-aaaa');
    expect(existsSync(join(tree.cwd, 'a.txt'))).toBe(true);
    writeFileSync(join(tree.cwd, 'a.txt'), 'changed\n');
    await tree.undo();
    expect(existsSync(join(tree.cwd, 'a.txt'))).toBe(true);
  });

  it('refuses a folder without git', async () => {
    await expect(addWorktree(await temp(), await temp(), '33333333-aaaa')).rejects.toThrow();
  });
});

describe('dropWorktree', () => {
  async function tree() {
    const dir = await repo();
    writeFileSync(join(dir, '.gitignore'), 'node_modules/\n.env\n');
    git(dir, 'add', '.');
    git(dir, 'commit', '-qm', 'ignore');
    const root = await temp();
    const { cwd } = await addWorktree(dir, root, '44444444-aaaa');
    return { dir, root, cwd, branches: () => git(dir, 'branch', '--list', 'teamhouse/*') };
  }

  it('an untouched copy goes with its branch and its folder; dependencies do not hold it', async () => {
    const { root, cwd, branches } = await tree();
    mkdirSync(join(cwd, 'node_modules'));
    writeFileSync(join(cwd, 'node_modules', 'x.js'), '');
    expect(await dropWorktree(cwd, root)).toBe(true);
    expect(readdirSync(root)).toEqual([]);
    expect(branches()).toBe('');
  });

  it.each([
    ['a changed file', join('app', 'a.txt')],
    ['a new file', 'new.txt'],
    ['an ignored file, like the .env somebody put there', '.env'],
  ])('%s keeps it', async (_what, file) => {
    const { root, cwd, branches } = await tree();
    writeFileSync(join(cwd, file), 'mine\n');
    expect(await dropWorktree(cwd, root)).toBe(false);
    expect(readFileSync(join(cwd, file), 'utf8')).toBe('mine\n');
    expect(branches()).not.toBe('');
  });

  it('commits that are merged nowhere stay on their branch', async () => {
    const { root, cwd, dir, branches } = await tree();
    writeFileSync(join(cwd, 'app', 'a.txt'), 'two\n');
    git(cwd, 'commit', '-qam', 'work');
    expect(await dropWorktree(cwd, root)).toBe(true);
    expect(branches()).toContain('teamhouse/44444444');
    expect(git(dir, 'show', 'teamhouse/44444444:app/a.txt')).toBe('two');
  });

  it('never touches a folder outside our own', async () => {
    const { cwd, dir } = await tree();
    expect(await dropWorktree(cwd, await temp())).toBe(false);
    expect(await dropWorktree(dir, dir)).toBe(false);
    expect(existsSync(cwd)).toBe(true);
  });
});

describe('the worktrees setting', () => {
  it('removing a worker from the history removes its untouched copy', async () => {
    const t = await setup();
    await t.call('settings.set', { worktrees: true });
    const wes = await t.manager.spawn({ projectPath: await repo() });
    await t.call('agent.kill', { id: wes.id });
    await vi.waitFor(() => expect(t.manager.history()).toHaveLength(1));
    expect(existsSync(wes.worktreePath!)).toBe(true); // still there: the worker can be opened again
    expect((await t.call('history.remove', { sessionId: wes.id })).ok).toBe(true);
    await vi.waitFor(() => expect(existsSync(wes.worktreePath!)).toBe(false));
  });

  it('runs a worker (not the coordinator) in its own copy, and resumes it there', async () => {
    const t = await setup();
    const dir = await repo();
    await t.call('settings.set', { worktrees: true });
    const cora = await t.manager.spawn({ projectPath: dir, role: 'coordinator' });
    const wes = await t.manager.spawn({ projectPath: dir, role: 'frontend' });
    expect(cora.worktreePath).toBeUndefined();
    expect(wes.projectPath).toBe(dir);
    expect(wes.worktreePath).toBeDefined();
    expect(t.sp.ptys.map((p) => p.opts.cwd)).toEqual([dir, wes.worktreePath]);

    await t.call('agent.kill', { id: wes.id });
    await wait(50);
    const again = await t.manager.resume(wes.id);
    expect(again.worktreePath).toBe(wes.worktreePath);
    expect(t.sp.ptys.at(-1)!.opts.cwd).toBe(wes.worktreePath);

    await t.call('agent.kill', { id: wes.id });
    await wait(50);
    rmSync(wes.worktreePath!, { recursive: true, force: true });
    await expect(t.manager.resume(wes.id)).rejects.toMatchObject({ reason: 'worktree_gone' });
  });

  it('tracks changes in the worktree, and the main checkout stays clean', async () => {
    const t = await setup();
    const dir = await repo();
    await t.call('settings.set', { worktrees: true });
    const wes = await t.manager.spawn({ projectPath: dir });
    const pty = t.sp.ptys[0]!;
    const tool = { tool_name: 'Bash', tool_input: { command: 'x' }, tool_use_id: 'toolu_w' };
    // The user's own uncommitted edit of the same file, in the main checkout.
    writeFileSync(join(dir, 'app', 'a.txt'), 'mine\n');
    await t.hook(pty, wes.id, 'PreToolUse', tool);
    writeFileSync(join(wes.worktreePath!, 'app', 'a.txt'), 'two\n');
    await t.hook(pty, wes.id, 'PostToolUse', tool);
    const listed = (await t.call('change.list', {})).data;
    expect(listed.changes.map((c: { path: string }) => c.path)).toEqual([join(wes.worktreePath!, 'app', 'a.txt')]);
    // The panel is told which workers have a worktree; a worker without one cannot open a pull request.
    expect(listed.worktrees).toEqual([{ sessionId: wes.id, name: wes.name }]);
    const refused = await t.call('change.prPreview', { sessionId: '00000000-0000-4000-8000-000000000000' });
    expect(refused.error?.code).toBe('conflict');
    // Undoing the worker's change writes in its worktree only.
    expect((await t.call('change.revert', { sessionId: wes.id, force: false })).data).toEqual({ conflicts: [] });
    expect(readFileSync(join(wes.worktreePath!, 'app', 'a.txt'), 'utf8')).toBe('one\n');
    expect(readFileSync(join(dir, 'app', 'a.txt'), 'utf8')).toBe('mine\n');
  });

  it('is off by default', async () => {
    const t = await setup();
    const dir = await repo();
    const wes = await t.manager.spawn({ projectPath: dir });
    expect(wes.worktreePath).toBeUndefined();
    expect(t.sp.ptys[0]!.opts.cwd).toBe(dir);
  });
});

it('requires an explicit retry before spawning in the original folder', async () => {
  const t = await setup();
  await t.call('settings.set', { worktrees: true });
  const input = { projectPath: t.proj };
  const refused = await t.call('agent.spawn', input);
  expect(refused.error).toMatchObject({ code: 'conflict', reason: 'worktree_failed' });
  expect(t.sp.ptys).toHaveLength(0);
  expect(t.manager.list()).toEqual([]);

  const approved = await t.call('agent.spawn', { ...input, allowSharedFolder: true });
  expect(approved.ok).toBe(true);
  expect(approved.data.worktreePath).toBeUndefined();
  expect(t.sp.ptys[0]!.opts.cwd).toBe(t.proj);
});
