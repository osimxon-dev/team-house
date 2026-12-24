// A test cannot click a system notification. What the click sends to the window is sent here by hand.
import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('a clicked notification leads to what it was about', async ({ launch, profile }) => {
  const { app, page } = await launch();
  await dismissWelcome(page);
  const clicked = (payload: { view: string; sessionId?: string }): Promise<void> =>
    app.evaluate(({ BrowserWindow }, p) => {
      const event = { v: 1, seq: 1_000_000, ts: new Date().toISOString(), type: 'notification.opened', payload: p };
      BrowserWindow.getAllWindows()[0]!.webContents.send('teamhouse:agent-event', event);
    }, payload);

  await page.locator('#btn-add').click();
  const add = page.locator('#add-dialog');
  await add.locator('[name=provider]').selectOption('codex');
  await add.locator('[name=folder]').fill(profile.root);
  await add.locator('button[type=submit]').click();
  await expect(page.locator('#view-terminal')).toHaveAttribute('aria-selected', 'true');
  const id = await page.evaluate(async () => {
    const r = await window.teamhouse!.agents.invoke('agents.list', {});
    return r.ok ? r.data[0]!.id : '';
  });

  await clicked({ view: 'chat' });
  await expect(page.locator('#view-chat')).toHaveAttribute('aria-selected', 'true');
  await clicked({ view: 'terminal', sessionId: id });
  await expect(page.locator('#view-terminal')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('#btn-stop')).toBeVisible();
  await clicked({ view: 'permissions' });
  const requests = page.getByRole('dialog', { name: 'Permissions' });
  await expect(requests).toBeVisible();
  await clicked({ view: 'chat' }); // the open window would hide what the click leads to
  await expect(requests).toBeHidden();
  await expect(page.locator('#view-chat')).toHaveAttribute('aria-selected', 'true');
});
