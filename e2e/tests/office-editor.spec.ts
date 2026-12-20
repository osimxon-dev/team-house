import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('office settings survive restart and live workers can swap desks', async ({ launch, close, profile }, info) => {
  const first = await launch();
  await dismissWelcome(first.page);
  await first.page.evaluate(async (projectPath) => {
    for (const name of ['Ada', 'Bo']) {
      const result = await window.teamhouse!.agents.invoke('agent.spawn', { projectPath, provider: 'codex', name });
      if (!result.ok) throw new Error(result.error.message);
    }
  }, profile.root);
  await first.page.locator('#view-office').click();
  await first.page.getByRole('button', { name: 'Edit office' }).click();
  const dialog = first.page.getByRole('dialog', { name: 'Office layout' });
  await expect(dialog.getByLabel('Worker to move').locator('option').first()).toHaveText('Ada · Desk 1');
  await dialog.getByLabel('Destination desk').selectOption('1');
  await dialog.getByRole('button', { name: 'Move worker' }).click();
  await expect(dialog.getByLabel('Worker to move').locator('option').first()).toHaveText('Bo · Desk 1');
  await dialog.getByLabel('Desk rows').selectOption('aligned');
  await dialog.getByLabel('Room sizes').selectOption('kitchen');
  await dialog.getByLabel('Coffee machine').selectOption('center');
  for (const width of [1440, 375]) {
    await first.page.setViewportSize({ width, height: 900 });
    await first.page.screenshot({ path: info.outputPath(`office-edit-${width}.png`) });
  }
  await dialog.getByRole('button', { name: 'Save layout' }).click();
  await close(first);

  const { page } = await launch();
  await page.getByRole('button', { name: 'Edit office' }).click();
  const next = page.getByRole('dialog', { name: 'Office layout' });
  await expect(next.getByLabel('Desk rows')).toHaveValue('aligned');
  await expect(next.getByLabel('Room sizes')).toHaveValue('kitchen');
  await expect(next.getByLabel('Coffee machine')).toHaveValue('center');
});
