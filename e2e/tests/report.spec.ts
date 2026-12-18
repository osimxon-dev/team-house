import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('settings: the permission mode is saved, and "Report a problem" opens a filled-in GitHub issue', async ({
  launch,
}) => {
  const { page, app: electron } = await launch();
  await dismissWelcome(page);
  // Record the address instead of opening a browser.
  await electron.evaluate(({ shell }) => {
    (globalThis as { opened?: string[] }).opened = [];
    shell.openExternal = async (url: string) => {
      (globalThis as { opened?: string[] }).opened!.push(url);
    };
  });
  await page.locator('#btn-menu').click();
  await page.locator('#menu-settings').click();
  await page.locator('#settings-permission').selectOption('plan');
  await expect
    .poll(() =>
      page.evaluate(
        async () =>
          ((await window.teamhouse!.agents.invoke('settings.get', {})) as { data?: { permissionMode?: string } }).data
            ?.permissionMode,
      ),
    )
    .toBe('plan');
  await page.locator('#settings-report-name').fill('Mic does nothing');
  await page.locator('#settings-report-text').fill('I pressed it twice');
  await page.locator('#settings-report-send').click();
  await expect(page.locator('.settings-report [role="status"]')).not.toBeEmpty();
  const opened = await electron.evaluate(() => (globalThis as { opened?: string[] }).opened);
  expect(opened).toHaveLength(1);
  const url = new URL(opened![0]!);
  expect(url.origin + url.pathname).toBe('https://github.com/osimxon-dev/team-house/issues/new');
  expect(url.searchParams.get('title')).toBe('Mic does nothing');
  expect(url.searchParams.get('body')).toContain('I pressed it twice');
});
