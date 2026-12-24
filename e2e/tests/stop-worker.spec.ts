import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dismissWelcome } from '../helpers/app';
import { expect, test } from '../helpers/test';

test('a tool that ignores the hang-up is ended all the same, and leaves the list', async ({ launch, profile }) => {
  writeFileSync(join(profile.home, '.teamhouse-test-stubborn-codex'), '');
  const { page } = await launch();
  await dismissWelcome(page);
  await page.evaluate(async (projectPath) => {
    const r = await window.teamhouse!.agents.invoke('agent.spawn', { projectPath, provider: 'codex', name: 'Ada' });
    if (!r.ok) throw new Error(r.error.message);
  }, profile.root);
  await page.locator('#view-terminal').click();
  await page.getByRole('group', { name: 'Workers' }).getByRole('button', { name: 'Ada' }).click();
  await expect(page.locator('.xterm-rows')).toContainText('ready'); // the trap is set right after this line
  const stop = page.locator('#btn-stop');
  await stop.click();
  await stop.click(); // asked once
  await expect(page.locator('#terminal-empty')).toContainText('No workers yet');
});
