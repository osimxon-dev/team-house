import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('the last completed plan and its progress remain available after restart', async ({
  launch,
  close,
  profile,
}, info) => {
  const first = await launch();
  await dismissWelcome(first.page);
  await close(first);
  const db = new DatabaseSync(join(profile.userData, 'teamhouse.db'));
  db.prepare('INSERT INTO plans (id, status, created_at) VALUES (?, ?, ?)').run(
    'finished',
    'done',
    new Date().toISOString(),
  );
  db.prepare(
    `INSERT INTO tasks (id, plan_id, pos, key, title, brief, acceptance, depends, status, result)
    VALUES ('verify', 'finished', 0, 'verify', 'Verify build', '', '', '[]', 'done', 'All checks passed.')`,
  ).run();
  db.close();

  const { page } = await launch();
  await page.locator('#view-chat').click();
  await expect(page.locator('[data-plan-status]')).toHaveText('done');
  await expect(page.getByText('Tasks completed: 1 of 1')).toBeVisible();
  await expect(page.getByText('Result: All checks passed.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Stop team' })).toHaveCount(0);
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: info.outputPath(`progress-${width}.png`) });
  }
});
