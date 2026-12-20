import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('the plan shows a saved assignee, prerequisite title and result', async ({ launch, close, profile }, info) => {
  const first = await launch();
  await dismissWelcome(first.page);
  await close(first);

  const db = new DatabaseSync(join(profile.userData, 'teamhouse.db'));
  const worker = '00000000-0000-4000-8000-000000000042';
  const at = new Date().toISOString();
  db.prepare(
    'INSERT INTO sessions (id, name, role, project_path, sprite_key, started_at, active) VALUES (?, ?, ?, ?, ?, ?, 0)',
  ).run(worker, 'Ada', 'worker', profile.root, 'worker-1', at);
  db.prepare('INSERT INTO plans (id, status, created_at) VALUES (?, ?, ?)').run('project-plan', 'approved', at);
  const addTask =
    db.prepare(`INSERT INTO tasks (id, plan_id, pos, key, title, brief, acceptance, depends, assignee, status, result)
    VALUES (?, 'project-plan', ?, ?, ?, '', '', ?, ?, ?, ?)`);
  addTask.run('first', 0, 'prepare', 'Prepare build', '[]', worker, 'done', 'Build artifacts are ready.');
  addTask.run('second', 1, 'verify', 'Verify build', '["prepare"]', worker, 'claimed', null);
  db.close();

  const { page } = await launch();
  await page.locator('#view-chat').click();
  const tasks = page.locator('[data-plan-tasks] > li');
  await expect(tasks.nth(0)).toContainText('Assigned to: Ada');
  await expect(tasks.nth(0)).toContainText('Result: Build artifacts are ready.');
  await expect(tasks.nth(1)).toContainText('Depends on: Prepare build');
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(tasks.nth(1)).toBeInViewport();
    await page.screenshot({ path: info.outputPath(`tasks-${width}.png`) });
  }
});
