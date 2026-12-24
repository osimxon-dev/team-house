import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('the chat opens at the newest message, and reading older ones is not interrupted', async ({
  launch,
  profile,
}, info) => {
  const { page } = await launch();
  await dismissWelcome(page);
  const send = (text: string) =>
    page.evaluate((text) => window.teamhouse!.agents.invoke('chat.send', { text, mode: 'chat', to: 'all' }), text);
  for (let i = 1; i <= 30; i++) await send(`message ${i}`);
  const list = page.locator('#chat [data-messages]');
  const gap = () => list.evaluate((el) => Math.round(el.scrollHeight - el.scrollTop - el.clientHeight));
  await page.locator('#view-chat').click();
  await expect(page.getByText('message 30', { exact: true })).toBeInViewport();
  await expect.poll(gap).toBeLessThan(5);

  await list.evaluate((el) => (el.scrollTop = 0));
  await expect(page.getByText('message 1', { exact: true })).toBeInViewport();
  await send('one more');
  await expect(page.getByText('one more', { exact: true })).toBeAttached();
  await expect(page.getByText('message 1', { exact: true })).toBeInViewport();

  // A worker's terminal output is not a lost event: no "may be out of date" note.
  const r = await page.evaluate(
    (projectPath) => window.teamhouse!.agents.invoke('agent.spawn', { projectPath, provider: 'codex', name: 'Kai' }),
    profile.root,
  );
  expect(r.ok).toBe(true);
  await page.evaluate((data) => window.teamhouse!.agents.invoke('terminal.input', data), {
    id: r.ok ? r.data.id : '',
    data: 'hello\r',
  });
  await send('after the terminal output');
  await expect(page.getByText('after the terminal output', { exact: true })).toBeAttached();
  await page.locator('#view-chat').click();
  await expect(page.locator('#team .agent-row .avatar')).toBeVisible();
  await expect(page.locator('#stale-note')).toBeHidden();
  await expect(page.getByRole('radio', { name: 'Chat (to team workers)' })).toBeVisible();
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: info.outputPath(`chat-${width}.png`) });
  }
});

test('Enter sends, Shift+Enter starts a new line, and an input method keeps its own Enter', async ({ launch }) => {
  const { page } = await launch();
  await dismissWelcome(page);
  await page.locator('#view-chat').click();
  const box = page.locator('[data-composer] textarea');
  await box.fill('first line');
  await box.press('Shift+Enter');
  await box.pressSequentially('second');
  await box.press('Enter');
  await expect(box).toHaveValue('');
  const history = await page.evaluate(() => window.teamhouse!.agents.invoke('chat.history', {}));
  expect(history).toMatchObject({ ok: true, data: [{ text: 'first line\nsecond' }] });
  await box.fill('half a word');
  await box.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
  await expect(box).toHaveValue('half a word');
});
