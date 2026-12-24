// "Worker finished": said once after a long turn, and only when the worker really waits for the person.
import { afterEach, expect, it } from 'vitest';
import { idle, runCleanups, setup, wait } from './harness.js';

afterEach(runCleanups);

async function office() {
  const t = await setup(undefined, { timing: { longTurnMs: 80 } });
  const w = await t.manager.spawn({ projectPath: t.proj, name: 'Ada' });
  const pty = t.sp.ptys[0]!;
  await idle(t, pty, w.id);
  t.notified.length = 0;
  const turn = async (ms: number, meanwhile?: () => Promise<unknown>): Promise<void> => {
    await t.hook(pty, w.id, 'UserPromptSubmit');
    await meanwhile?.();
    await wait(ms);
    await t.hook(pty, w.id, 'Stop');
  };
  return { t, w, turn };
}

it('tells that a long turn is over, and says nothing after a short one', async () => {
  const { t, w, turn } = await office();
  await turn(0);
  expect(t.notified).toEqual([]);
  await turn(100);
  expect(t.notified).toEqual([{ kind: 'turn_done', workerId: w.id, workerName: 'Ada' }]);
});

it('waits while a message makes the worker go on', async () => {
  const { t, turn } = await office();
  await turn(100, () => t.call('chat.send', { text: 'one more thing', mode: 'chat' }));
  expect(t.notified).toEqual([]);
});

it('leaves it to the terminal of whoever is attached to the worker', async () => {
  const { t, w, turn } = await office();
  const detach = t.manager.attachTerminal(w.id);
  await turn(100);
  expect(t.notified).toEqual([]);
  detach();
  await turn(100);
  expect(t.notified).toHaveLength(1);
});

it('a click tells the window what to show', async () => {
  const { t, w } = await office();
  t.manager.notificationOpened({ kind: 'turn_done', workerId: w.id, workerName: 'Ada' });
  expect(t.events.at(-1)).toMatchObject({
    type: 'notification.opened',
    payload: { view: 'terminal', sessionId: w.id },
  });
});
