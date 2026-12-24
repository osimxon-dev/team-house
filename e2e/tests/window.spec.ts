import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('the window opens as large as it was last time', async ({ launch, close }) => {
  const first = await launch();
  await dismissWelcome(first.page);
  const size = (running: typeof first) =>
    running.app.evaluate(({ BrowserWindow }) => {
      const { width, height } = BrowserWindow.getAllWindows()[0]!.getBounds();
      return { width, height };
    });
  // Asked again and again: a window that is not on the screen yet drops a new size.
  await expect
    .poll(async () => {
      await first.app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.setSize(1010, 720));
      return size(first);
    })
    .toEqual({ width: 1010, height: 720 });
  await close(first);
  expect(await size(await launch())).toEqual({ width: 1010, height: 720 });
});

test('a window that is closed and opened again (macOS) shows the workers', async ({ launch, profile }) => {
  const { app, page } = await launch();
  await dismissWelcome(page);
  await page.evaluate(async (projectPath) => {
    const r = await window.teamhouse!.agents.invoke('agent.spawn', { projectPath, provider: 'codex', name: 'Ada' });
    if (!r.ok) throw new Error(r.error.message);
  }, profile.root);
  // On macOS the app outlives its window. The app is told it runs there; every handler is its own.
  const again = app.waitForEvent('window');
  await app.evaluate(({ app: electron, BrowserWindow }) => {
    Object.defineProperty(process, 'platform', { value: 'darwin' });
    BrowserWindow.getAllWindows()[0]!.once('closed', () => electron.emit('activate'));
    BrowserWindow.getAllWindows()[0]!.close();
  });
  const reopened = await again;
  await reopened.locator('#view-chat').click();
  await expect(reopened.locator('[data-list] .agent-row')).toContainText('Ada');
});

test('closing the window asks while a worker runs, and "Keep working" keeps it', async ({ launch, profile }) => {
  const { app, page } = await launch();
  await dismissWelcome(page);
  await page.evaluate(async (projectPath) => {
    const r = await window.teamhouse!.agents.invoke('agent.spawn', { projectPath, provider: 'codex', name: 'Ada' });
    if (!r.ok) throw new Error(r.error.message);
  }, profile.root);
  /** Presses the window's close button (or Quit in the menu) with this answer to the question, and returns what was asked. */
  const closeWith = (response: number, menu = false) =>
    app.evaluate(
      async ({ BrowserWindow, dialog, Menu }, { answer, viaMenu }) => {
        const asked: string[] = [];
        dialog.showMessageBox = (async (_window: unknown, options: { message: string }) => {
          asked.push(options.message);
          return { response: answer, checkboxChecked: false };
        }) as unknown as typeof dialog.showMessageBox;
        if (viaMenu) Menu.getApplicationMenu()!.items[0]!.submenu!.items.at(-1)!.click();
        else BrowserWindow.getAllWindows()[0]!.close();
        return asked;
      },
      { answer: response, viaMenu: menu },
    );
  expect(await closeWith(0)).toEqual(['1 worker is still running. Quit TeamHouse?']);
  expect(await closeWith(0, true)).toEqual(['1 worker is still running. Quit TeamHouse?']); // Ctrl+Q asks too
  await page.locator('#view-chat').click();
  await expect(page.locator('[data-list] .agent-row')).toContainText('Ada');
  const ended = app.waitForEvent('close');
  await closeWith(1).catch(() => undefined); // the app may be gone before it can reply
  await ended;
});
