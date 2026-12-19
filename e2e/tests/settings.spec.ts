import { dismissWelcome, savedSettings } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('the header button turns saving mode on and off, and the settings show the same', async ({ launch }) => {
  const { page } = await launch();
  await dismissWelcome(page);
  const button = page.locator('#btn-saving');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => (await savedSettings(page)).savingMode).toBe(true);
  await page.locator('#btn-menu').click();
  await page.locator('#menu-settings').click();
  await expect(page.locator('#menu-saving-mode')).toBeChecked();
  await page.locator('#settings-close').click();
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(async () => (await savedSettings(page)).savingMode).toBe(false);
});
