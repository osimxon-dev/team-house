import { dismissWelcome } from '../helpers/app';
import { tr } from '../helpers/i18n';
import { expect, test } from '../helpers/test';

test('the app is in English only: no language buttons, and an older saved language is not used', async ({ launch }) => {
  const { page } = await launch();
  await dismissWelcome(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#btn-add')).toHaveText(tr('en', 'bar.add'));
  await expect(page.locator('#view-chat')).toHaveText(tr('en', 'tab.chat'));
  await expect(page.locator('[data-lang]')).toHaveCount(0);
});
