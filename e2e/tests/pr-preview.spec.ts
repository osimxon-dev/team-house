import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

const git = (cwd: string, ...args: string[]) =>
  execFileSync('git', ['-C', cwd, '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', ...args]);

test('Open PR requires another confirmation when the worktree gains a commit', async ({ launch, profile }, info) => {
  const project = join(profile.root, 'project');
  mkdirSync(project);
  git(project, 'init', '-q', '-b', 'main');
  git(project, 'commit', '-qm', 'Base', '--allow-empty');
  git(project, 'remote', 'add', 'origin', 'https://github.com/example/project.git');
  git(project, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(project, 'symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main');

  const { page } = await launch();
  await dismissWelcome(page);
  const worker = await page.evaluate(async (projectPath) => {
    await window.teamhouse!.agents.invoke('settings.set', { worktrees: true });
    return window.teamhouse!.agents.invoke('agent.spawn', { projectPath, provider: 'codex' });
  }, project);
  if (!worker.ok || !worker.data.worktreePath) throw new Error('worker worktree was not created');
  const worktree = worker.data.worktreePath;
  git(worktree, 'commit', '-qm', 'First commit', '--allow-empty');

  await page.locator('#btn-menu').click();
  await page.locator('#menu-changes').click();
  await page.getByRole('button', { name: 'Open PR', exact: true }).click();
  const confirm = page.getByRole('button', { name: 'Push and open PR' });
  await expect(confirm).toBeVisible();
  git(worktree, 'commit', '-qm', 'Later commit', '--allow-empty');
  await confirm.click();

  await expect(page.getByRole('alert').filter({ hasText: 'The pull request changed' })).toBeVisible();
  await expect(page.getByText('Later commit (Test)', { exact: true })).toBeVisible();
  await expect(confirm).toBeEnabled();
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await confirm.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath(`pr-${width}.png`) });
  }
});
