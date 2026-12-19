import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runCleanups, setup } from './harness.js';

afterEach(runCleanups);

describe('concurrent worker starts', () => {
  it.each([false, true])('honours the worker limit with saving mode = %s', async (savingMode) => {
    const t = await setup();
    await t.call('settings.set', { savingMode });
    const results = await Promise.all(
      Array.from({ length: 4 }, () => t.call('agent.spawn', { projectPath: t.proj })),
    );
    const max = savingMode ? 2 : 3;
    expect(results.filter((r) => r.ok)).toHaveLength(max);
    expect(t.sp.ptys).toHaveLength(max);
    expect(results.filter((r) => !r.ok).every((r) => r.error?.code === 'conflict')).toBe(true);
  });

  it('starts one process for concurrent resumes of the same session and releases failed reservations', async () => {
    const t = await setup();
    const w = await t.manager.spawn({ projectPath: t.proj });
    await t.manager.dispose();
    t.store.close();

    const next = await setup(join(t.root, 'teamhouse.db'), { maxWorkers: 2 });
    const results = await Promise.all([
      next.call('agent.resume', { sessionId: w.id }),
      next.call('agent.resume', { sessionId: w.id }),
      next.call('agent.resume', { sessionId: '00000000-0000-4000-8000-000000000000' }),
    ]);
    expect(results.map((r) => r.ok)).toEqual([true, false, false]);
    expect(next.sp.ptys).toHaveLength(1);
    expect((await next.call('agent.spawn', { projectPath: next.proj })).ok).toBe(true);
  });
});
