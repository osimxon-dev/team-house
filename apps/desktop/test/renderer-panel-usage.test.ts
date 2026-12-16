import type { AgentEvent, AgentSession } from '@teamhouse/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DICTS, setLocale } from '../src/renderer/i18n';
import type { Bridge } from '../src/renderer/ipc/bridge';
import type { PanelContext } from '../src/renderer/panels/context';
import { createUsageView, formatTokens } from '../src/renderer/panels/usage';
import { AgentStore } from '../src/renderer/state/store';

class FakeEl {
  tagName: string;
  className = '';
  textContent: string | null = null;
  style: Record<string, string> = {};
  children: FakeEl[] = [];

  constructor(tag: string) {
    this.tagName = tag.toUpperCase();
  }

  append(...nodes: FakeEl[]): void {
    this.children.push(...nodes);
  }

  replaceChildren(...nodes: FakeEl[]): void {
    this.children = [...nodes];
  }
}

function allText(node: FakeEl): string {
  const parts: string[] = [];
  if (node.textContent) parts.push(node.textContent);
  for (const c of node.children) parts.push(allText(c));
  return parts.join(' ');
}

afterEach(() => {
  setLocale('uz');
  vi.unstubAllGlobals();
});

describe('panels/usage', () => {
  it('formats token counts compactly', () => {
    expect(formatTokens(0)).toBe('0');
    expect(formatTokens(420)).toBe('420');
    expect(formatTokens(18_400)).toBe('18.4k');
    expect(formatTokens(1_250_000)).toBe('1.25M');
  });

  it('renders empty state when no usage was reported', () => {
    setLocale('en');
    vi.stubGlobal('document', { createElement: (tag: string) => new FakeEl(tag) });
    const title = new FakeEl('h2');
    const body = new FakeEl('div');
    const store = new AgentStore();
    const ctx: PanelContext = {
      title: title as unknown as HTMLElement,
      body: body as unknown as HTMLElement,
      bridge: {} as Bridge,
      store,
      nameOf: (id) => id,
      kind: () => 'usage',
      render: () => {},
    };

    createUsageView(ctx).render();
    expect(title.textContent).toBe(DICTS.en['usage.title']);
    expect(allText(body)).toContain(DICTS.en['usage.empty']);
  });

  it('renders worker and task usage breakdown', () => {
    setLocale('uz');
    vi.stubGlobal('document', { createElement: (tag: string) => new FakeEl(tag) });
    const title = new FakeEl('h2');
    const body = new FakeEl('div');
    const store = new AgentStore();
    const a1 = '00000000-0000-4000-8000-000000000001';
    const agent: AgentSession = {
      id: a1,
      name: 'Ali',
      role: 'frontend',
      projectPath: '/tmp/proj',
      spriteKey: 'worker-1',
      status: 'typing',
      isCoordinator: false,
      startedAt: '2026-12-16T00:00:00.000Z',
    };
    store.apply({
      v: 1,
      seq: 1,
      ts: '2026-12-16T00:00:00.000Z',
      type: 'agents.snapshot',
      payload: { agents: [agent] },
    });
    store.apply({
      v: 1,
      seq: 2,
      ts: '2026-12-16T00:00:00.000Z',
      type: 'task.updated',
      payload: { id: 't1', title: 'Landing', status: 'running', assigneeId: a1 },
    });
    store.apply({
      v: 1,
      seq: 3,
      ts: '2026-12-16T00:00:00.000Z',
      type: 'usage.updated',
      payload: {
        sessionId: a1,
        inputTokens: 80_604,
        outputTokens: 8,
        rawInputTokens: 4,
        cacheCreationTokens: 59_712,
        cacheReadTokens: 20_888,
      },
    } as AgentEvent);

    const ctx: PanelContext = {
      title: title as unknown as HTMLElement,
      body: body as unknown as HTMLElement,
      bridge: {} as Bridge,
      store,
      nameOf: (id) => (id === a1 ? 'Ali' : id),
      kind: () => 'usage',
      render: () => {},
    };

    createUsageView(ctx).render();
    const text = allText(body);
    expect(text).toContain('80.6k');
    expect(text).toContain('20.9k');
    expect(text).toContain('Ali');
    expect(text).toContain('Landing');
  });

  it('renders unknown label in uz, en, ru when transcript cannot be read', () => {
    vi.stubGlobal('document', { createElement: (tag: string) => new FakeEl(tag) });
    const title = new FakeEl('h2');
    const body = new FakeEl('div');
    const store = new AgentStore();
    const a1 = '00000000-0000-4000-8000-000000000001';
    store.apply({
      v: 1,
      seq: 1,
      ts: '2026-12-16T00:00:00.000Z',
      type: 'agents.snapshot',
      payload: {
        agents: [
          {
            id: a1,
            name: 'Ali',
            role: 'frontend',
            projectPath: '/tmp/proj',
            spriteKey: 'worker-1',
            status: 'idle',
            isCoordinator: false,
            startedAt: '2026-12-16T00:00:00.000Z',
          },
        ],
      },
    });
    store.apply({
      v: 1,
      seq: 2,
      ts: '2026-12-16T00:00:00.000Z',
      type: 'usage.updated',
      payload: { sessionId: a1, inputTokens: 0, outputTokens: 0, usageUnknown: true },
    } as AgentEvent);

    const ctx: PanelContext = {
      title: title as unknown as HTMLElement,
      body: body as unknown as HTMLElement,
      bridge: {} as Bridge,
      store,
      nameOf: (id) => id,
      kind: () => 'usage',
      render: () => {},
    };

    for (const locale of ['uz', 'en', 'ru'] as const) {
      setLocale(locale);
      createUsageView(ctx).render();
      expect(allText(body)).toContain(DICTS[locale]['usage.unknown']);
    }
  });
});
