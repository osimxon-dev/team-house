import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('History identifies a saved Codex worker and keeps Remove available', async ({ launch, close, profile }, info) => {
  const first = await launch();
  await dismissWelcome(first.page);
  const worker = await first.page.evaluate(
    (projectPath) =>
      window.teamhouse!.agents.invoke('agent.spawn', { projectPath, name: 'Saved worker', provider: 'codex' }),
    profile.root,
  );
  expect(worker.ok).toBe(true);
  await close(first);

  const { page } = await launch();
  await page.locator('#btn-menu').click();
  await page.locator('#menu-history').click();
  const row = page.locator('.history-row').filter({ hasText: 'Saved worker' });
  await expect(row.getByText('Codex', { exact: true })).toBeVisible();
  await expect(row.getByRole('button', { name: 'Reopen' })).toHaveCount(0);
  await expect(row.getByRole('button', { name: 'Remove from history' })).toBeEnabled();
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: info.outputPath(`history-${width}.png`) });
  }
});
