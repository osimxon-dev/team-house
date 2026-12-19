import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('starting in the original folder requires confirmation when a worktree fails', async ({
  launch,
  profile,
}, info) => {
  const { page } = await launch();
  await dismissWelcome(page);
  expect(await page.evaluate(() => window.teamhouse!.agents.invoke('settings.set', { worktrees: true }))).toMatchObject(
    { ok: true },
  );
  await page.locator('#btn-add').click();
  const dialog = page.locator('#add-dialog');
  await dialog.locator('[name=provider]').selectOption('codex');
  await page.locator('#add-folder').fill(profile.root);
  const submit = dialog.locator('button[type=submit]');

  const declined = page.waitForEvent('dialog').then(async (prompt) => {
    const message = prompt.message();
    await prompt.dismiss();
    expect(message).toContain('Start this worker in the original folder anyway?');
  });
  await Promise.all([declined, submit.click()]);
  await expect(dialog.getByText(/Could not create a separate Git worktree/)).toBeVisible();
  expect(await page.evaluate(() => window.teamhouse!.agents.invoke('agents.list', {}))).toMatchObject({
    ok: true,
    data: [],
  });

  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(submit).toBeInViewport();
    await page.screenshot({ path: info.outputPath(`worktree-${width}.png`) });
  }

  const accepted = page.waitForEvent('dialog').then((prompt) => prompt.accept());
  await Promise.all([accepted, submit.click()]);
  await expect(dialog).not.toHaveAttribute('open');
  const workers = await page.evaluate(() => window.teamhouse!.agents.invoke('agents.list', {}));
  expect(workers).toMatchObject({ ok: true, data: [{ provider: 'codex', projectPath: profile.root }] });
});
