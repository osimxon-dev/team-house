import { execFileSync } from 'node:child_process';
import { chmodSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { openPr, prPreview, type PrDeps } from '../src/main/agents/openPr.js';
import { addWorktree } from '../src/main/agents/worktree.js';

const git = (cwd: string, ...args: string[]): string =>
  execFileSync('git', ['-C', cwd, '-c', 'user.email=t@t', '-c', 'user.name=Wes', ...args], { encoding: 'utf8' }).trim();
const temp = async (): Promise<string> => realpathSync(await mkdtemp(join(tmpdir(), 'th-pr-')));
const URL_ = 'https://github.com/owner/project.git';

/** A repository whose GitHub "origin" is really a bare folder, one worktree, and a `gh` that records what it is asked. */
async function fixture(ghExit = 0) {
  const bare = await temp();
  git(bare, 'init', '-q', '--bare', '-b', 'main');
  const repo = await temp();
  git(repo, 'init', '-q', '-b', 'main');
  writeFileSync(join(repo, 'a.txt'), 'one\n');
  git(repo, 'add', '.');
  git(repo, 'commit', '-qm', 'first');
  git(repo, 'config', 'remote.origin.url', URL_);
  git(repo, 'config', 'remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
  git(repo, 'config', `url.${bare}.insteadOf`, URL_);
  git(repo, 'push', '-q', 'origin', 'main');
  git(repo, 'fetch', '-q', 'origin');
  const root = await temp();
  const tree = await addWorktree(repo, root, 'abcdef12-aaaa');
  const bin = await temp();
  const log = join(bin, 'calls');
  const gh = join(bin, 'gh');
  writeFileSync(
    gh,
    `#!/bin/sh\necho "$@" >> ${log}\n[ "$1" = auth ] && exit ${ghExit}\necho https://github.com/owner/project/pull/7\n`,
  );
  chmodSync(gh, 0o755);
  const deps: PrDeps = { root, gh };
  const commit = (): void => {
    writeFileSync(join(tree.cwd, 'b.txt'), 'two\n');
    git(tree.cwd, 'add', 'b.txt');
    git(tree.cwd, 'commit', '-qm', 'add b');
  };
  const remoteBranches = (): string => git(bare, 'branch', '--format=%(refname:short)');
  const mainAt = (): string => git(bare, 'rev-parse', 'main');
  return { repo, tree, deps, commit, log, remoteBranches, mainAt };
}

describe.skipIf(process.platform === 'win32')('open PR from a worktree', () => {
  it('previews the commits and uncommitted files, then pushes only the branch and opens the PR', async () => {
    const f = await fixture();
    f.commit();
    writeFileSync(join(f.tree.cwd, 'loose.txt'), 'x\n');
    const preview = await prPreview(f.tree.cwd, f.deps);
    expect(preview).toMatchObject({
      review: { repo: 'owner/project', base: 'main' },
      commits: ['add b (Wes)'],
      uncommitted: 1,
    });
    expect(preview.files).toContain('b.txt');

    const before = f.mainAt();
    expect(await openPr(f.tree.cwd, 'Add b', preview.review, f.deps)).toEqual({
      url: 'https://github.com/owner/project/pull/7',
    });
    expect(f.remoteBranches().split('\n').sort()).toEqual(['main', 'teamhouse/abcdef12']);
    expect(f.mainAt()).toBe(before);
    const calls = readFileSync(f.log, 'utf8');
    expect(calls).toContain('pr create --repo owner/project --head teamhouse/abcdef12 --base main --title Add b');
    expect(calls).not.toMatch(/merge|force/);
  });

  it('refuses a folder outside the worktrees, another branch, and nothing to publish', async () => {
    const f = await fixture();
    await expect(prPreview(f.repo, f.deps)).rejects.toMatchObject({ reason: 'not_worktree' });
    await expect(prPreview(f.tree.cwd, f.deps)).rejects.toMatchObject({ reason: 'nothing_to_push' });
    git(f.tree.cwd, 'checkout', '-qb', 'other');
    await expect(prPreview(f.tree.cwd, f.deps)).rejects.toMatchObject({ reason: 'not_worktree' });
  });

  it('pushes nothing when gh is missing or not signed in', async () => {
    const f = await fixture(1);
    f.commit();
    const { review } = await prPreview(f.tree.cwd, f.deps);
    await expect(openPr(f.tree.cwd, 't', review, f.deps)).rejects.toMatchObject({ reason: 'gh_auth' });
    await expect(openPr(f.tree.cwd, 't', review, { ...f.deps, gh: '/no/such/gh' })).rejects.toMatchObject({
      reason: 'gh_missing',
    });
    expect(f.remoteBranches()).toBe('main');
  });

  it('refuses to push when new commits arrived after the preview', async () => {
    const f = await fixture();
    f.commit();
    const { review } = await prPreview(f.tree.cwd, f.deps);
    git(f.tree.cwd, 'commit', '--allow-empty', '-qm', 'after preview');
    await expect(openPr(f.tree.cwd, 't', review, f.deps)).rejects.toMatchObject({ reason: 'pr_preview_changed' });
    expect(f.remoteBranches()).toBe('main');
  });

  it('pushes the approved commit if the local branch advances while checking gh auth', async () => {
    const f = await fixture();
    f.commit();
    const { review } = await prPreview(f.tree.cwd, f.deps);
    writeFileSync(
      f.deps.gh!,
      `#!/bin/sh
if [ "$1" = auth ]; then
  git -c user.email=t@t -c user.name=Wes commit --allow-empty -qm "after validation"
  exit $?
fi
echo https://github.com/owner/project/pull/7
`,
    );
    await openPr(f.tree.cwd, 't', review, f.deps);
    expect(git(f.tree.cwd, 'rev-parse', 'HEAD')).not.toBe(review.head);
    expect(git(f.repo, 'ls-remote', 'origin', f.tree.branch).split(/\s/)[0]).toBe(review.head);
  });
});
