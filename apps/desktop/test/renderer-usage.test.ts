import type { AgentEvent, AgentSession } from '@teamhouse/shared';
import { describe, expect, it } from 'vitest';
import { AgentStore } from '../src/renderer/state/store';
import { UsageTracker } from '../src/renderer/state/usageTracker';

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
      {
        sessionId: a2,
        name: 'Vali',
        role: 'backend',
        inputTokens: 4000,
        outputTokens: 800,
        rawInputTokens: 4000,
        cacheCreationTokens: 0,
        cacheReadTokens: 0,
        usageUnknown: false,
        active: true,
      },
      {
        sessionId: a1,
        name: 'Ali',
        role: 'frontend',
        inputTokens: 1200,
        outputTokens: 300,
        rawInputTokens: 1200,
        cacheCreationTokens: 0,
        cacheReadTokens: 0,
        usageUnknown: false,
        active: true,
      },
    ]);

    store.apply(ev(4, 'agent.removed', { id: a1, reason: 'session_end' }));
    // store.usage() drops removed workers as before, while workerUsages() retains history for the session.
    expect(store.usage()).toEqual({ inputTokens: 4000, outputTokens: 800 });
    expect(store.workerUsages().find((w) => w.sessionId === a1)?.active).toBe(false);
    expect(store.workerUsages().find((w) => w.sessionId === a1)?.inputTokens).toBe(1200);
  });

  it('attributes cumulative transcript deltas (including cache tokens) to the active task of that worker', () => {
    const store = new AgentStore();
    const a1 = '00000000-0000-4000-8000-000000000001';

    store.apply(ev(1, 'agents.snapshot', { agents: [makeAgent(a1, 'Ali')] }));
    store.apply(ev(2, 'task.updated', { id: 't1', title: 'Task 1', status: 'running', assigneeId: a1 }));
    // Turn 1: [2, 40277, 0, 4] -> inputTokens 40279, outputTokens 4
    store.apply(
      ev(3, 'usage.updated', {
        sessionId: a1,
        inputTokens: 40279,
        outputTokens: 4,
        rawInputTokens: 2,
        cacheCreationTokens: 40277,
        cacheReadTokens: 0,
      }),
    );
    store.apply(ev(4, 'task.updated', { id: 't1', title: 'Task 1', status: 'done', assigneeId: a1 }));
    store.apply(ev(5, 'task.updated', { id: 't2', title: 'Task 2', status: 'claimed', assigneeId: a1 }));
    // Turn 2: [2, 19435, 20888, 4] -> cumulative inputTokens 80604, outputTokens 8
    store.apply(
      ev(6, 'usage.updated', {
        sessionId: a1,
        inputTokens: 80604,
        outputTokens: 8,
        rawInputTokens: 4,
        cacheCreationTokens: 59712,
        cacheReadTokens: 20888,
      }),
    );

    expect(store.taskUsages()).toEqual([
      {
        id: 't1',
        title: 'Task 1',
        status: 'done',
        assigneeId: a1,
        inputTokens: 40279,
        outputTokens: 4,
        rawInputTokens: 2,
        cacheCreationTokens: 40277,
        cacheReadTokens: 0,
      },
      {
        id: 't2',
        title: 'Task 2',
        status: 'claimed',
        assigneeId: a1,
        inputTokens: 40325,
        outputTokens: 4,
        rawInputTokens: 2,
        cacheCreationTokens: 19435,
        cacheReadTokens: 20888,
      },
    ]);
  });

  it('does not double-count on reload or resume snapshot and preserves usageUnknown', () => {
    const store = new AgentStore();
    const a1 = '00000000-0000-4000-8000-000000000001';

    store.apply(ev(1, 'agents.snapshot', { agents: [makeAgent(a1, 'Ali')] }));
    store.apply(ev(2, 'usage.updated', { sessionId: a1, inputTokens: 0, outputTokens: 0, usageUnknown: true }));
    expect(store.workerUsages()[0]?.usageUnknown).toBe(true);

    store.apply(ev(3, 'task.updated', { id: 't1', title: 'Task 1', status: 'running', assigneeId: a1 }));
    store.apply(
      ev(4, 'usage.updated', {
        sessionId: a1,
        inputTokens: 80604,
        outputTokens: 8,
        rawInputTokens: 4,
        cacheCreationTokens: 59712,
        cacheReadTokens: 20888,
      }),
    );
    // Replaying identical cumulative snapshot (e.g. after resume) must not add a second delta.
    store.apply(
      ev(5, 'usage.updated', {
        sessionId: a1,
        inputTokens: 80604,
        outputTokens: 8,
        rawInputTokens: 4,
        cacheCreationTokens: 59712,
        cacheReadTokens: 20888,
      }),
    );
    expect(store.workerUsages()[0]?.inputTokens).toBe(80604);
    expect(store.taskUsages()[0]?.inputTokens).toBe(80604);
  });
});

it('shows the usage of a tool that does not report it as unknown, not as 0', () => {
  const tracker = new UsageTracker();
  const agent = (id: string, provider?: 'codex') => ({
    id,
    name: id,
    role: 'developer',
    projectPath: '/p',
    spriteKey: 'mia',
    status: 'idle' as const,
    isCoordinator: false,
    startedAt: '2026-12-21T00:00:00.000Z',
    ...(provider ? { provider } : {}),
  });
  tracker.apply({
    v: 1,
    seq: 1,
    ts: '2026-12-21T00:00:00.000Z',
    type: 'agents.snapshot',
    payload: { agents: [agent('claude-one'), agent('codex-one', 'codex')] },
  });
  expect(tracker.workerUsages().map((w) => [w.sessionId, !!w.usageUnknown])).toEqual(
    expect.arrayContaining([
      ['claude-one', false],
      ['codex-one', true],
    ]),
  );
});
