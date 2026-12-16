import type { AgentEvent, AgentSession } from '@teamhouse/shared';
import { describe, expect, it } from 'vitest';
import { AgentStore } from '../src/renderer/state/store';

const makeAgent = (id: string, name: string, role = 'frontend'): AgentSession => ({
  id,
  name,
  role,
  projectPath: '/tmp/proj',
  spriteKey: 'worker-1',
  status: 'idle',
  isCoordinator: false,
  startedAt: '2026-12-16T00:00:00.000Z',
});

const ev = <T extends AgentEvent['type']>(
  seq: number,
  type: T,
  payload: Extract<AgentEvent, { type: T }>['payload'],
): AgentEvent => ({ v: 1, seq, ts: '2026-12-16T00:00:00.000Z', type, payload }) as AgentEvent;

describe('UsageTracker via AgentStore', () => {
  it('tracks per-worker usage and retains ended workers while preserving store.usage()', () => {
    const store = new AgentStore();
    const a1 = '00000000-0000-4000-8000-000000000001';
    const a2 = '00000000-0000-4000-8000-000000000002';

    store.apply(ev(1, 'agents.snapshot', { agents: [makeAgent(a1, 'Ali'), makeAgent(a2, 'Vali', 'backend')] }));
    store.apply(ev(2, 'usage.updated', { sessionId: a1, inputTokens: 1200, outputTokens: 300 }));
    store.apply(ev(3, 'usage.updated', { sessionId: a2, inputTokens: 4000, outputTokens: 800 }));

    expect(store.workerUsages()).toEqual([
      { sessionId: a2, name: 'Vali', role: 'backend', inputTokens: 4000, outputTokens: 800, active: true },
      { sessionId: a1, name: 'Ali', role: 'frontend', inputTokens: 1200, outputTokens: 300, active: true },
    ]);

    store.apply(ev(4, 'agent.removed', { id: a1, reason: 'session_end' }));
    // store.usage() drops removed workers as before, while workerUsages() retains history for the session.
    expect(store.usage()).toEqual({ inputTokens: 4000, outputTokens: 800 });
    expect(store.workerUsages().find((w) => w.sessionId === a1)?.active).toBe(false);
    expect(store.workerUsages().find((w) => w.sessionId === a1)?.inputTokens).toBe(1200);
  });

  it('attributes token deltas to the active task of that worker', () => {
    const store = new AgentStore();
    const a1 = '00000000-0000-4000-8000-000000000001';

    store.apply(ev(1, 'agents.snapshot', { agents: [makeAgent(a1, 'Ali')] }));
    store.apply(ev(2, 'usage.updated', { sessionId: a1, inputTokens: 1000, outputTokens: 200 }));
    store.apply(ev(3, 'task.updated', { id: 't1', title: 'Task 1', status: 'running', assigneeId: a1 }));
    store.apply(ev(4, 'usage.updated', { sessionId: a1, inputTokens: 2500, outputTokens: 700 }));
    store.apply(ev(5, 'task.updated', { id: 't1', title: 'Task 1', status: 'done', assigneeId: a1 }));
    store.apply(ev(6, 'task.updated', { id: 't2', title: 'Task 2', status: 'claimed', assigneeId: a1 }));
    store.apply(ev(7, 'usage.updated', { sessionId: a1, inputTokens: 3000, outputTokens: 900 }));

    expect(store.taskUsages()).toEqual([
      { id: 't1', title: 'Task 1', status: 'done', assigneeId: a1, inputTokens: 1500, outputTokens: 500 },
      { id: 't2', title: 'Task 2', status: 'claimed', assigneeId: a1, inputTokens: 500, outputTokens: 200 },
    ]);
  });
});
