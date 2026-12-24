import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('a leading @mention routes chat to one worker and labels the recipient', async ({ launch, profile }, info) => {
  writeFileSync(join(profile.home, '.teamhouse-test-idle-claude'), '');
  const { page } = await launch();
  await dismissWelcome(page);
  const worker = await page.evaluate(
    (projectPath) => window.teamhouse!.agents.invoke('agent.spawn', { projectPath, name: 'Ada Test' }),
    profile.root,
  );
  if (!worker.ok) throw new Error('The fake Claude worker did not start.');
  await page.locator('#view-chat').click();
  await expect(page.locator('#team').getByText('Ada Test', { exact: false })).toBeVisible();
  const box = page.locator('[data-composer] textarea');
  await box.fill('@Nobody Test message');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.locator('[data-composer-error]')).toContainText('No active worker');
  // The name comes from the list, so nobody has to type it right. Escape closes the list without a word.
  await box.fill('');
  await box.pressSequentially('@a');
  const offered = page.getByRole('listbox', { name: 'Workers to write to' });
  await expect(offered.getByRole('option')).toHaveText(/Ada Test/);
  await page.screenshot({ path: info.outputPath('mention-list.png') });
  await box.press('Escape');
  await expect(offered).toBeHidden();
  await box.pressSequentially('d');
  await box.press('Enter');
  await expect(box).toHaveValue('@Ada Test ');
  await box.pressSequentially('Run checks');
  await box.press('Enter');
  await expect(page.getByText('To Ada Test', { exact: true })).toBeVisible();
  const history = await page.evaluate(() => window.teamhouse!.agents.invoke('chat.history', {}));
  expect(history).toMatchObject({ ok: true, data: [{ to: worker.data.id, text: 'Run checks' }] });
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: info.outputPath(`mention-${width}.png`) });
  }
});
