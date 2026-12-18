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

  await page.locator('#add-folder').fill(profile.root);
  await dlg.locator('button[type=submit]').click();
  await expect(dlg).not.toHaveAttribute('open');
  const workers = await page.evaluate(() => window.teamhouse!.agents.invoke('agents.list', {}));
  expect(workers).toMatchObject({ ok: true, data: [{ provider: 'codex', role: 'developer' }] });
});
