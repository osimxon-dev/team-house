import type { Page } from '@playwright/test';
import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

const box = async (page: Page, name: string) => (await page.getByRole('button', { name, exact: true }).boundingBox())!;
const drag = async (page: Page, name: string, dx: number, dy: number): Promise<void> => {
  const b = await box(page, name);
  const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 5 });
  await page.mouse.up();
};

test('desks are dragged in the office, workers swap, and the layout survives a restart', async ({
  launch,
  close,
  profile,
}, info) => {
  const first = await launch();
  const { page } = first;
  await dismissWelcome(page);
  await page.evaluate(async (projectPath) => {
    for (const name of ['Ada', 'Bo']) {
      const result = await window.teamhouse!.agents.invoke('agent.spawn', { projectPath, provider: 'codex', name });
      if (!result.ok) throw new Error(result.error.message);
    }
  }, profile.root);
  await page.locator('#view-office').click();
  await page.getByRole('button', { name: 'Edit office' }).click();
  const tray = page.getByRole('region', { name: 'Office layout' });
  await expect(tray).toBeVisible();

  // Ada's desk dropped on Bo's: they change places.
  const [ada, bo] = [await box(page, 'Move Ada'), await box(page, 'Move Bo')];
  await drag(page, 'Move Ada', bo.x - ada.x, bo.y - ada.y);
  await expect(tray.getByRole('status')).toHaveText('Swapped: Ada and Bo.');
  await expect.poll(async () => (await box(page, 'Move Ada')).x).toBeCloseTo(bo.x, 0);

  // A short drag down moves the desk itself; a drag never opens the worker's card or terminal.
  await drag(page, 'Move empty desk 5', -200, 300);
  await expect(tray.getByRole('status')).toHaveText('Moved: empty desk 5.');
  await expect(page.locator('#app')).toHaveAttribute('data-tab', 'office');
  const moved = await box(page, 'Move empty desk 5');

  // Furniture moves too, but not into another piece.
  await drag(page, 'Move sofa', 0, -30);
  await expect(tray.getByRole('status')).toHaveText('Moved: sofa.');
  await page.getByRole('button', { name: 'Move coffee machine' }).press('ArrowRight');
  await expect(tray.getByRole('status')).toHaveText('Moved: coffee machine.');

  // Empty desks can be put away and brought back.
  await page.getByRole('button', { name: 'Put away empty desk 3' }).click();
  await page.getByRole('button', { name: 'Put away empty desk 4' }).click();
  await expect(page.getByRole('button', { name: 'Move empty desk 4' })).toHaveCount(0);
  await tray.getByRole('button', { name: 'Add desk (2)' }).click();
  await expect(page.getByRole('button', { name: 'Move empty desk 4' })).toBeVisible();

  await tray.getByRole('radio', { name: 'Aligned' }).check({ force: true });
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: info.outputPath(`office-edit-${width}.png`) });
  }
  await tray.getByRole('button', { name: 'Save' }).click();
  await expect(tray).toBeHidden();
  await close(first);

  const next = (await launch()).page;
  await next.getByRole('button', { name: 'Edit office' }).click();
  await expect(next.getByRole('radio', { name: 'Aligned' })).toBeChecked();
  const saved = await next.evaluate(() => localStorage.getItem('teamhouse.officeArrangement'));
  expect(Object.keys(JSON.parse(saved!).moved)).toEqual(['desk4', 'sofa', 'coffee']);
  expect(JSON.parse(saved!).away).toEqual([2]);
  await expect(next.getByRole('button', { name: 'Move empty desk 3' })).toHaveCount(0);
  expect(moved.width).toBeGreaterThan(0);

  // Escape puts everything back.
  await next.getByRole('radio', { name: 'Staggered' }).check({ force: true });
  await next.keyboard.press('Escape');
  await next.getByRole('button', { name: 'Edit office' }).click();
  await expect(next.getByRole('radio', { name: 'Aligned' })).toBeChecked();
});
