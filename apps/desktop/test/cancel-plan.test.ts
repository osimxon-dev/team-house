import { join } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { runCleanups, setup } from './harness.js';

afterEach(runCleanups);

it('cancels an earlier draft without interrupting a newly started worker', async () => {
  const first = await setup();
  await first.manager.spawn({ projectPath: first.proj, role: 'coordinator' });
  expect((await first.call('chat.send', { text: 'First plan', mode: 'command' })).ok).toBe(true);
  const { id } = first.manager.currentPlan()!;
  await first.manager.dispose();
  first.store.close();

  const next = await setup(join(first.root, 'teamhouse.db'));
  await next.manager.spawn({ projectPath: next.proj, role: 'coordinator' });
  expect((await next.call('plan.cancel', { planId: id })).ok).toBe(true);
  expect(next.sp.ptys[0]!.written).toEqual([]);
  expect((await next.call('chat.send', { text: 'New plan', mode: 'command' })).ok).toBe(true);
  expect(next.manager.currentPlan()?.id).not.toBe(id);
  expect((await next.call('plan.cancel', { planId: id })).ok).toBe(false);
});
