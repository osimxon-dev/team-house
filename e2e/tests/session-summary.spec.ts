import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('a finished plan exports its results and files tracked during its run', async ({
  launch,
  close,
  profile,
}, info) => {
  const first = await launch();
  await dismissWelcome(first.page);
  await close(first);
  const db = new DatabaseSync(join(profile.userData, 'teamhouse.db'));
  const start = '2026-01-01T10:00:00.000Z';
  const end = '2026-01-01T10:10:00.000Z';
  const workerId = '00000000-0000-4000-8000-000000000042';
  db.prepare('INSERT INTO plans (id, status, created_at, ended_at) VALUES (?, ?, ?, ?)').run(
    'finished',
    'done',
    start,
    end,
  );
  db.prepare(
    `INSERT INTO tasks (id, plan_id, pos, key, title, brief, acceptance, depends, assignee, status, result)
    VALUES ('verify', 'finished', 0, 'verify', 'Verify build', '', '', '[]', ?, 'done', 'All checks passed.')`,
  ).run(workerId);
  db.prepare(
    `INSERT INTO sessions (id, name, role, project_path, sprite_key, started_at, active)
    VALUES (?, 'Ada', 'developer', ?, 'worker-1', ?, 0)`,
  ).run(workerId, profile.root, start);
  const add = db.prepare(
    'INSERT INTO changes (session_id, path, existed, after_hash, first_at, last_at) VALUES (?, ?, 1, ?, ?, ?)',
  );
  add.run(workerId, 'during.ts', 'test', start, end);
  add.run(workerId, 'later.ts', 'test', '2026-01-01T11:00:00.000Z', '2026-01-01T11:01:00.000Z');
  db.close();

  const { app, page } = await launch();
  await page.locator('#view-chat').click();
  const exportButton = page.getByRole('button', { name: 'Export session summary' });
  await expect(exportButton).toBeVisible();
  const output = join(profile.root, 'summary.txt');
  await app.evaluate(({ dialog }, filePath) => {
    dialog.showSaveDialog = async () => ({ canceled: false, filePath });
  }, output);
  await exportButton.click();
  await expect.poll(() => existsSync(output)).toBe(true);
  await expect(exportButton).toBeEnabled();
  const summary = readFileSync(output, 'utf8');
  expect(summary).toContain('Verify build [done] — Ada');
  expect(summary).toContain('All checks passed.');
  expect(summary).toContain('Ada — during.ts');
  expect(summary).not.toContain('later.ts');
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: info.outputPath(`summary-${width}.png`) });
  }
});
