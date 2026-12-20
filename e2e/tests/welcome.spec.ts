import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { claudeCalls, storageGet } from '../helpers/app';
import { tr } from '../helpers/i18n';
import { expect, test } from '../helpers/test';

test('first open shows the welcome steps from the Claude check, "Later" closes it and it stays closed after a restart', async ({
  launch,
  close,
  profile,
}) => {
  const first = await launch();
  const dlg = first.page.locator('#welcome');
  await expect(dlg).toHaveAttribute('open', '');
  await expect(dlg.locator('[data-welcome-title]')).toHaveText(tr('welcome.title'));
  // The fake claude says "installed" and "logged in": all three steps turn ok and "Add worker" is enabled.
  const steps = dlg.locator('[data-welcome-steps] > li');
  await expect(steps).toHaveCount(3);
  await expect(steps.nth(0)).toContainText(tr('welcome.install'));
  for (let i = 0; i < 3; i++) await expect(steps.nth(i)).toHaveAttribute('data-state', 'ok');
  await expect(dlg.locator('[data-welcome-add]')).toBeEnabled();
  // The check asked the fake only for its version and login state, never for a session.
  expect(new Set(claudeCalls(profile))).toEqual(new Set(['--version', 'auth status']));

  await dlg.locator('[data-welcome-later]').click();
  await expect(dlg).not.toHaveAttribute('open');
  expect(await storageGet(first.page, 'teamhouse.welcomed')).toBe('1');
  await close(first);

  const second = await launch();
  await expect(second.page.locator('#welcome')).not.toHaveAttribute('open');
  await expect(second.page.locator('#btn-add')).toBeEnabled();
});

test('Escape closes the welcome dialog and counts as seen', async ({ launch }) => {
  const { page } = await launch();
  const dlg = page.locator('#welcome');
  await expect(dlg).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(dlg).not.toHaveAttribute('open');
  expect(await storageGet(page, 'teamhouse.welcomed')).toBe('1');
});

test('"Add worker" in the welcome dialog closes it and opens the add-worker form', async ({ launch }) => {
  const { page } = await launch();
  const dlg = page.locator('#welcome');
  await dlg.locator('[data-welcome-add]').click();
  await expect(dlg).not.toHaveAttribute('open');
  const add = page.locator('#add-dialog');
  await expect(add).toHaveAttribute('open', '');
  await expect(add.locator('[data-t=title]')).toHaveText(tr('add.title'));
  await expect(page.locator('#add-folder')).toBeFocused();
});

test('a new user can add Codex when the Claude check fails', async ({ launch, profile }, info) => {
  writeFileSync(join(profile.home, '.teamhouse-test-no-claude'), '');
  const { page } = await launch();
  await expect(page.locator('[data-welcome-steps] li').first()).toHaveAttribute('data-state', 'fail');
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: info.outputPath(`welcome-${width}.png`) });
  }
  await page.locator('[data-welcome-add]').click();
  const add = page.locator('#add-dialog');
  await add.locator('[name=provider]').selectOption('codex');
  await page.locator('#add-folder').fill(profile.root);
  await add.locator('button[type=submit]').click();
  await expect(add).not.toHaveAttribute('open');
  await expect
    .poll(() => page.evaluate(() => window.teamhouse!.agents.invoke('agents.list', {})))
    .toMatchObject({ ok: true, data: [{ provider: 'codex' }] });
});
