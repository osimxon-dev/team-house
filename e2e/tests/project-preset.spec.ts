import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('a project preset restores worker choices after restarting', async ({ launch, close, profile }, info) => {
  const first = await launch();
  await dismissWelcome(first.page);
  await first.page.locator('#btn-add').click();
  const add = first.page.locator('#add-dialog');
  await add.locator('[name=folder]').fill(profile.root);
  await add.locator('[name=provider]').selectOption('codex');
  await add.locator('[name=role]').selectOption('reviewer');
  await add.locator('[name=name]').fill('Ada');
  await add.getByRole('button', { name: 'Save preset' }).click();
  await expect(add.getByRole('status')).toContainText('Preset saved');
  await close(first);

  const { page } = await launch();
  await page.locator('#btn-add').click();
  const reopened = page.locator('#add-dialog');
  await reopened.locator('[name=folder]').fill(profile.root);
  await reopened.getByRole('button', { name: 'Load preset' }).click();
  await expect(reopened.locator('[name=provider]')).toHaveValue('codex');
  await expect(reopened.locator('[name=role]')).toHaveValue('reviewer');
  await expect(reopened.locator('[name=name]')).toHaveValue('Ada');
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(reopened.getByRole('button', { name: 'Add', exact: true })).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: info.outputPath(`presets-${width}.png`) });
  }
});
