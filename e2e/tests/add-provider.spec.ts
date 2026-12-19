import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('a worker can be added with another AI tool, which is never the coordinator', async ({ launch, profile }) => {
  const { page } = await launch();
  await dismissWelcome(page);
  await page.locator('#btn-add').click();
  const dlg = page.locator('#add-dialog');
  const provider = dlg.locator('[name=provider]');
  const role = dlg.locator('[name=role]');
  await expect(provider).toHaveValue('claude');
  await role.selectOption('coordinator');
  await provider.selectOption('codex');
  await expect(role).toHaveValue('developer');
  await expect(role.locator('option[value=coordinator]')).toBeDisabled();
  // The first worker of a tool gets that tool's character without being asked.
  await expect(dlg.locator('[data-sprites]')).toBeHidden();

  await page.locator('#add-folder').fill(profile.root);
  await dlg.locator('button[type=submit]').click();
  await expect(dlg).not.toHaveAttribute('open');
  const workers = await page.evaluate(() => window.teamhouse!.agents.invoke('agents.list', {}));
  expect(workers).toMatchObject({ ok: true, data: [{ provider: 'codex', role: 'developer', spriteKey: 'noa' }] });

  // A second worker of the same tool asks which character, by picture.
  await page.locator('#btn-add').click();
  await provider.selectOption('codex');
  await expect(dlg.locator('[data-sprites] button')).toHaveCount(5);
  await expect(dlg.locator('[data-sprites] button[aria-pressed=true]')).toHaveAttribute('data-sprite', 'mia');
  await provider.selectOption('gemini');
  await expect(dlg.locator('[data-sprites]')).toBeHidden();
});
