import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('Export chat saves the current conversation without keeping it across restart', async ({
  launch,
  close,
  profile,
}, info) => {
  const first = await launch();
  const { app, page } = first;
  await dismissWelcome(page);
  await page.locator('#view-chat').click();
  const save = page.getByRole('button', { name: 'Export chat' });
  await expect(save).toBeDisabled();
  const message = 'A note for the next run\nSecond line';
  expect(
    await page.evaluate((text) => window.teamhouse!.agents.invoke('chat.send', { text, mode: 'chat' }), message),
  ).toMatchObject({ ok: true });
  await expect(save).toBeEnabled();

  const file = join(profile.root, 'transcript.txt');
  await app.evaluate(({ dialog }) => {
    dialog.showSaveDialog = async () => ({ canceled: true, filePath: '' });
  });
  await save.click();
  await expect(save).toBeEnabled();
  expect(existsSync(file)).toBe(false);

  await app.evaluate(({ dialog }, filePath) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath });
  }, file);
  await save.click();
  await expect.poll(() => existsSync(file)).toBe(true);
  await expect(save).toBeEnabled();
  expect(readFileSync(file, 'utf8')).toContain(`You → Everyone\n${message}`);
  await save.click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Could not export chat. Choose a new filename' }),
  ).toBeVisible();
  expect(readFileSync(file, 'utf8')).toContain(message);
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(save).toBeInViewport();
    await page.screenshot({ path: info.outputPath(`export-${width}.png`) });
  }

  await close(first);
  const next = await launch();
  await next.page.locator('#view-chat').click();
  await expect(next.page.getByRole('button', { name: 'Export chat' })).toBeDisabled();
  expect(readFileSync(file, 'utf8')).toContain(message);
});
