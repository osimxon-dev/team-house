import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('an old draft can be cancelled from chat after reopening', async ({ launch, close, profile }, info) => {
  const first = await launch();
  await dismissWelcome(first.page);
  await close(first);

  // The interrupted run left a saved draft. No real AI session is needed.
  const db = new DatabaseSync(join(profile.userData, 'teamhouse.db'));
  db.prepare('INSERT INTO plans (id, status, created_at) VALUES (?, ?, ?)').run(
    'interrupted-draft',
    'draft',
    new Date().toISOString(),
  );
  db.close();

  const { page } = await launch();
  await page.locator('#view-chat').click();
  const cancel = page.getByRole('button', { name: 'Cancel plan' });
  await expect(cancel).toBeVisible();
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(cancel).toBeInViewport();
    await page.screenshot({ path: info.outputPath(`plan-${width}.png`) });
  }
  await cancel.click();
  await expect(page.locator('[data-plan-status]')).toHaveText('stopped');
  await expect(cancel).toBeHidden();
});
