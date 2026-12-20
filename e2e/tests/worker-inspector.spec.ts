import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('inspect a worker from its terminal and return to the same terminal', async ({ launch, profile }, info) => {
  const { page } = await launch();
  await dismissWelcome(page);
  await page.locator('#btn-add').click();
  const add = page.locator('#add-dialog');
  await add.locator('[name=provider]').selectOption('codex');
  await page.locator('#add-folder').fill(profile.root);
  await add.locator('[name=name]').fill('Ada');
  await add.locator('button[type=submit]').click();
  await page.getByRole('button', { name: 'Inspect worker' }).click();

  const dialog = page.locator('#panel');
  await expect(dialog.getByRole('heading', { name: 'Ada' })).toBeVisible();
  await expect(dialog.getByText('Codex', { exact: true })).toBeVisible();
  await expect(dialog.getByText('No tasks assigned.')).toBeVisible();
  await expect(dialog.getByText('This tool does not report file changes to TeamHouse.')).toBeVisible();
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: info.outputPath(`inspector-${width}.png`) });
  }
  await dialog.getByRole('button', { name: 'Back to terminal' }).click();
  await expect(page.locator('[data-term-title]')).toContainText('Ada');
});
