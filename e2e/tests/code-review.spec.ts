import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('Inspector requests a review of the author’s tracked files from another worker', async ({
  launch,
  profile,
}, info) => {
  writeFileSync(join(profile.home, '.teamhouse-test-idle-claude'), '');
  const { page } = await launch();
  await dismissWelcome(page);
  const workers = await page.evaluate(async (projectPath) => {
    const invoke = window.teamhouse!.agents.invoke;
    return [
      await invoke('agent.spawn', { projectPath, name: 'Ada', role: 'developer' }),
      await invoke('agent.spawn', { projectPath, name: 'Bo', role: 'reviewer' }),
    ];
  }, profile.root);
  const [author, reviewer] = workers;
  if (!author?.ok || !reviewer?.ok) throw new Error('Fake workers did not start');
  const file = join(profile.root, 'example.ts');
  writeFileSync(file, 'export const example = 1;\n');
  const now = new Date().toISOString();
  const db = new DatabaseSync(join(profile.userData, 'teamhouse.db'));
  db.prepare(
    'INSERT INTO changes (session_id, path, existed, after_hash, first_at, last_at) VALUES (?, ?, 0, ?, ?, ?)',
  ).run(author.data.id, file, 'test', now, now);
  db.close();

  await page.locator('#view-chat').click();
  await page.getByRole('button', { name: /Ada.*Claude/ }).click();
  await page.getByRole('button', { name: 'Inspect worker' }).click();
  const button = page.getByRole('button', { name: 'Ask Bo to review' });
  await button.click();
  await expect(page.getByText('Review requested. Look for findings in Chat.')).toBeVisible();
  const history = await page.evaluate(() => window.teamhouse!.agents.invoke('chat.history', {}));
  expect(history).toMatchObject({
    ok: true,
    data: [{ to: reviewer.data.id, text: expect.stringContaining('example.ts') }],
  });
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.screenshot({ path: info.outputPath(`review-${width}.png`) });
  }
});
