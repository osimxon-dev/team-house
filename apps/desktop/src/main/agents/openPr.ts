// "Open PR" for a worker's worktree branch: a read-only preview, then push and `gh pr create`, on the user's click only.
// Never merges, never forces, and only ever pushes a `teamhouse/<id>` branch.
import { execFile } from 'node:child_process';
import { isAbsolute, relative } from 'node:path';
import type { AgentCommandOutput } from '@teamhouse/shared';

export type PrReason =
  | 'not_worktree'
  | 'nothing_to_push'
  | 'not_github'
  | 'gh_missing'
  | 'gh_auth'
  | 'push_failed'
  | 'pr_failed'
  | 'pr_preview_changed';

export class PrError extends Error {
  constructor(
    readonly reason: PrReason,
    message: string,
    readonly detail?: string,
  ) {
    super(message);
  }
}

export type PrPreview = AgentCommandOutput<'change.prPreview'>;
export type PrReview = PrPreview['review'];

export interface PrDeps {
  /** Where TeamHouse makes worktrees: nothing outside it is ever pushed. */
  root: string;
  env?: NodeJS.ProcessEnv;
  /** Tests: a fake `gh`. */
  gh?: string;
}

interface Result {
  ok: boolean;
  out: string;
  err: string;
  missing: boolean;
}

function run(bin: string, cwd: string, args: string[], deps: PrDeps): Promise<Result> {
  // No prompt can appear: a missing credential is an error, not a hang.
  const env: NodeJS.ProcessEnv = { ...(deps.env ?? process.env), GIT_TERMINAL_PROMPT: '0', GH_PROMPT_DISABLED: '1' };
  delete env['GH_REPO'];
  return new Promise((ok) => {
    execFile(bin, args, { cwd, env, timeout: 120_000, maxBuffer: 4_000_000, windowsHide: true }, (e, out, err) =>
      ok({
        ok: !e,
        out: String(out).trim(),
        err: String(err).trim(),
        missing: (e as NodeJS.ErrnoException | null)?.code === 'ENOENT',
      }),
    );
  });
}

// Hooks are off: a tracked hooks folder could hold code a worker wrote, and it would run without a prompt.
const git = (cwd: string, deps: PrDeps, ...args: string[]): Promise<Result> =>
  run('git', cwd, ['-c', 'core.hooksPath=/dev/null', ...args], deps);

/** Error text for the screen, without any credential that sits in a URL. */
const lastLine = (text: string): string =>
  (text.split('\n').filter(Boolean).at(-1) ?? '').replace(/\/\/[^/@\s]+@/g, '//').slice(0, 200);

const githubRepo = (url: string): string | undefined =>
  /^(?:https:\/\/(?:[^/@]+@)?github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/.exec(
    url,
  )?.[1];

export async function prPreview(cwd: string, deps: PrDeps): Promise<PrPreview> {
  const inside = relative(deps.root, cwd);
  if (!inside || inside.startsWith('..') || isAbsolute(inside))
    throw new PrError('not_worktree', 'not a TeamHouse worktree');
  const branch = (await git(cwd, deps, 'branch', '--show-current')).out;
  if (!/^teamhouse\/[0-9a-f]{8}$/.test(branch))
    throw new PrError('not_worktree', `the worktree is on "${branch}", not on a TeamHouse branch`);
  const pushUrl = (await git(cwd, deps, 'config', '--get', 'remote.origin.pushurl')).out;
  const repo = githubRepo(pushUrl || (await git(cwd, deps, 'config', '--get', 'remote.origin.url')).out);
  if (!repo) throw new PrError('not_github', 'the "origin" remote is not a GitHub repository');
  let base = (await git(cwd, deps, 'symbolic-ref', '--short', 'refs/remotes/origin/HEAD')).out.replace(/^origin\//, '');
  if (!base)
    base =
      /^ref: refs\/heads\/(\S+)\s+HEAD/m.exec(
        (await git(cwd, deps, 'ls-remote', '--symref', 'origin', 'HEAD')).out,
      )?.[1] ?? '';
  const baseRev = await git(cwd, deps, 'rev-parse', '--verify', `refs/remotes/origin/${base}^{commit}`);
  const branchRev = await git(cwd, deps, 'rev-parse', '--verify', `refs/heads/${branch}^{commit}`);
  if (!base || !baseRev.ok)
    throw new PrError('not_github', 'the default branch of "origin" is not known (run git fetch)');
  if (!branchRev.ok) throw new PrError('not_worktree', 'could not read the worktree branch');
  const head = branchRev.out;
  const baseHead = baseRev.out;
  const log = await git(cwd, deps, 'log', '--format=%s (%an)', `${baseHead}..${head}`);
  const diff = await git(cwd, deps, 'diff', '--stat=100', `${baseHead}...${head}`);
  if (!log.ok || !diff.ok) throw new PrError('not_worktree', 'could not preview the commits and changed files');
  if (!log.out) throw new PrError('nothing_to_push', 'no commits to open a pull request for');
  return {
    review: { repo, branch, base, head, baseHead },
    commits: log.out.split('\n'),
    files: diff.out,
    uncommitted: (await git(cwd, deps, 'status', '--porcelain')).out.split('\n').filter(Boolean).length,
  };
}

export async function openPr(cwd: string, title: string, confirmed: PrReview, deps: PrDeps): Promise<{ url: string }> {
  const { review } = await prPreview(cwd, deps);
  const { repo, branch, base, head, baseHead } = review;
  if (
    repo !== confirmed.repo ||
    branch !== confirmed.branch ||
    base !== confirmed.base ||
    head !== confirmed.head ||
    baseHead !== confirmed.baseHead
  )
    throw new PrError('pr_preview_changed', 'The pull request preview changed. Review it and confirm again.');
  const gh = deps.gh ?? 'gh';
  // Before pushing, so a missing login does not leave a pushed branch without a pull request.
  const auth = await run(gh, cwd, ['auth', 'status'], deps);
  if (auth.missing) throw new PrError('gh_missing', 'gh is not installed');
  if (!auth.ok) throw new PrError('gh_auth', 'gh is not signed in');
  const ref = `refs/heads/${branch}`;
  const push = await git(cwd, deps, 'push', '--no-follow-tags', '--recurse-submodules=no', 'origin', `${head}:${ref}`);
  if (!push.ok) throw new PrError('push_failed', 'git push failed', lastLine(push.err));
  const body = 'Opened from TeamHouse.';
  const pr = await run(
    gh,
    cwd,
    ['pr', 'create', '--repo', repo, '--head', branch, '--base', base, '--title', title, '--body', body],
    deps,
  );
  // "already exists" also prints the address: the push has updated that pull request.
  const url = /https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+/.exec(`${pr.out}\n${pr.err}`)?.[0];
  if (!url) throw new PrError('pr_failed', 'gh pr create failed', lastLine(pr.err));
  return { url };
}
