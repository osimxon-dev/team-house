// A `claude` session started in a terminal is not shown in the app. A transcript file in the test's own HOME
// (~/.claude/projects) stands in for that session: no real claude runs and the real ~/.claude is never read.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AgentEvent } from '@teamhouse/shared';
import { dismissWelcome } from '../helpers/app';
import { tr } from '../helpers/i18n';
import { expect, test } from '../helpers/test';

const ID = '7c2e9b14-5a3d-4f60-8e21-9d0c4b7a1e90';
const SECRET = 'SECRET-e2e-guest-text';

test('a terminal session is not shown in the app', async ({ profile, launch }) => {
  const dir = join(profile.home, '.claude', 'projects', '-home-demo-site');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${ID}.jsonl`);
  const lines = [
    { type: 'summary', summary: `title ${SECRET}` },
    { type: 'user', cwd: '/home/demo/site', message: { role: 'user', content: `hello ${SECRET}` } },
  ];
  writeFileSync(file, lines.map((l) => JSON.stringify(l)).join('\n') + '\n');

  const { page } = await launch();
  await dismissWelcome(page);
  // Record every event the page gets from main, from the next load on.
  await page.addInitScript(() => {
    const w = window as unknown as { __events: unknown[] };
    w.__events = [];
    window.teamhouse?.agents.onEvent((e) => w.__events.push(e));
  });
  await page.reload();

  // The team list is in the Chat tab. Only workers TeamHouse started are there.
  await page.locator('#view-chat').click();
  await expect(page.locator('#team [data-summary-text]')).toHaveText(tr('en', 'summary.none'));
  await expect(page.locator(`#team [data-guest="${ID}"]`)).toHaveCount(0);
  const events = (await page.evaluate(() => (window as unknown as { __events: AgentEvent[] }).__events)) ?? [];
  expect(events.filter((e) => e.type === 'guests.updated')).toEqual([]);
});
