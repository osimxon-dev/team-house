import { describe, expect, it } from 'vitest';
import type { PlanInfo } from '@teamhouse/shared';
import {
  dayOf,
  mentionOptions,
  mergeMessages,
  sameTurn,
  planCanApprove,
  sendPayload,
  formatChatMessageText,
  type ChatMsg,
} from '../src/renderer/chat/chatModel';
import { t } from '../src/renderer/i18n';
import { getBridge } from '../src/renderer/ipc/bridge';

const msg = (id: string, text = id): ChatMsg => ({ id, from: 'user', to: 'all', text, at: '2026-12-03T10:00:00.000Z' });

describe('chat messages', () => {
  it('history and live events overlap: each message is shown once, in arrival order', () => {
    const history = [msg('a'), msg('b')];
    const shown = mergeMessages(history, [msg('b'), msg('c')]);
    expect(shown.map((m) => m.id)).toEqual(['a', 'b', 'c']);
  });

  it('an event that arrives before the history keeps its place after the history', () => {
    const live = [msg('z')];
    expect(mergeMessages([msg('a')], live).map((m) => m.id)).toEqual(['a', 'z']);
  });

  it('messages of one sender within five minutes share a heading; others, notices and plan requests do not', () => {
    const at = (time: string, over: Partial<ChatMsg> = {}): ChatMsg => ({
      ...msg(time),
      from: 'w1',
      at: `2026-12-03T${time}:00`,
      ...over,
    });
    expect(sameTurn(at('10:00'), at('10:04'))).toBe(true);
    expect(sameTurn(at('10:00'), at('10:05'))).toBe(false);
    expect(sameTurn(at('10:00'), at('10:01', { from: 'w2' }))).toBe(false);
    expect(sameTurn(at('10:00', { from: 'user' }), at('10:01', { from: 'user', kind: 'command' }))).toBe(false);
    expect(sameTurn(at('10:00', { from: 'system' }), at('10:01', { from: 'system' }))).toBe(false);
    expect(sameTurn(at('23:59'), at('00:01', { at: '2026-12-04T00:01:00' }))).toBe(false);
    expect(sameTurn(undefined, at('10:00'))).toBe(false);
    expect(dayOf('not a date')).toBe('');
  });

  it('sendPayload trims the text and always targets everyone', () => {
    expect(sendPayload('  hello  ', 'chat')).toEqual({ text: 'hello', mode: 'chat', to: 'all' });
    expect(sendPayload(' plan it ', 'command')).toEqual({ text: 'plan it', mode: 'command', to: 'all' });
  });

  it('formatChatMessageText translates keyed system messages', () => {
    const m: ChatMsg = {
      id: 'sys-1',
      from: 'system',
      to: 'all',
      at: '2026-12-03T10:00:00.000Z',
      text: 'Ada has not started yet: fallback',
      key: 'chat.system.notStarted',
      params: { name: 'Ada' },
    };
    expect(formatChatMessageText(m, t)).toContain('Ada has not started yet');
  });

  it('formatChatMessageText falls back to text when key is absent or unknown', () => {
    const legacy: ChatMsg = {
      id: 'sys-old',
      from: 'system',
      to: 'all',
      text: 'Old plain text',
      at: '2026-12-03T10:00:00.000Z',
    };
    expect(formatChatMessageText(legacy, t)).toBe('Old plain text');
    const unknown: ChatMsg = {
      id: 'sys-unk',
      from: 'system',
      to: 'all',
      text: 'Fallback text',
      at: '2026-12-03T10:00:00.000Z',
      key: 'chat.system.nonexistent',
    };
    expect(formatChatMessageText(unknown, t)).toBe('Fallback text');
  });
});

describe('plan card', () => {
  const plan = (status: PlanInfo['status']): PlanInfo => ({
    id: 'p1',
    status,
    tasks: [],
    at: '2026-12-03T10:00:00.000Z',
  });

  it('only a proposed plan can be approved', () => {
    expect(planCanApprove(plan('proposed'))).toBe(true);
    for (const s of ['draft', 'approved', 'done', 'stopped', 'cancelled'] as const)
      expect(planCanApprove(plan(s))).toBe(false);
  });
});

describe('demo bridge: chat and plan commands', () => {
  it('a chat message is saved and returned by history', async () => {
    const b = getBridge();
    const before = await b.invoke('chat.history', {});
    expect(before.ok).toBe(true);
    const sent = await b.invoke('chat.send', { text: 'salom', mode: 'chat', to: 'all' });
    expect(sent.ok).toBe(true);
    const after = await b.invoke('chat.history', {});
    expect(after.ok && after.data.at(-1)?.text).toBe('salom');
    expect(after.ok && after.data.length).toBe((before.ok ? before.data.length : 0) + 1);
  });

  it('the demo starts with a proposed plan: a new command is refused until it is done; approve works once', async () => {
    const b = getBridge();
    // The demo starts with a proposed plan already; a new command while it is active is refused (as the real manager does).
    const again = await b.invoke('chat.send', { text: 'second', mode: 'command', to: 'all' });
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.error.code).toBe('conflict');
    const approve = await b.invoke('plan.approve', { planId: 'demo-plan-1' });
    expect(approve.ok).toBe(true);
    const twice = await b.invoke('plan.approve', { planId: 'demo-plan-1' });
    expect(twice.ok).toBe(false);
    if (!twice.ok) expect(twice.error.code).toBe('conflict');
  });

  it('approving an unknown plan is not_found', async () => {
    const r = await getBridge().invoke('plan.approve', { planId: 'nope' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe('not_found');
  });
});

it('routes a leading mention by the longest full worker name and refuses ambiguous names', () => {
  const workers = [
    { id: 'short', name: 'Ada' },
    { id: 'long', name: 'Ada Test' },
  ];
  expect(sendPayload('@ADA TEST Run checks', 'chat', workers)).toEqual({
    text: 'Run checks',
    mode: 'chat',
    to: 'long',
  });
  for (const text of ['@Ada Test, run checks', '@ada test: run checks'])
    expect(sendPayload(text, 'chat', workers)).toMatchObject({ text: 'run checks' });
  expect(sendPayload('@Ada Test,', 'chat', workers)).toEqual({ error: 'chat.mentionEmpty' });
  expect(sendPayload('@Adaline hi', 'chat', workers)).toEqual({ error: 'chat.mentionUnknown' });
  expect(sendPayload('@Ada Test', 'chat', workers)).toEqual({ error: 'chat.mentionEmpty' });
  expect(sendPayload('@Ada hi', 'chat', [...workers, { id: 'other', name: 'Ada' }])).toEqual({
    error: 'chat.mentionAmbiguous',
  });
  expect(sendPayload('@Ada Test hi', 'command', workers)).toEqual({ text: '@Ada Test hi', mode: 'command', to: 'all' });
});

it('writes the time of day one way everywhere: 24 hours, no AM or PM', async () => {
  const { clockText } = await import('../src/renderer/agents/guests');
  expect(clockText(new Date(2026, 0, 2, 14, 5).toISOString())).toBe('14:05');
  expect(clockText('')).toBe('');
});

it('offers workers while an @name at the start is being typed', () => {
  const team = ['Ada', 'Agent 1', 'Agent 2', 'Bo'].map((name) => ({ name }));
  const names = (typed: string) => mentionOptions(typed, team).map((w) => w.name);
  expect(names('@')).toEqual(['Ada', 'Agent 1', 'Agent 2', 'Bo']);
  expect(names('@a')).toEqual(['Ada', 'Agent 1', 'Agent 2']);
  expect(names('@Agent ')).toEqual(['Agent 1', 'Agent 2']);
  for (const typed of ['', 'hi @a', '@ada run it', '@nobody', '@a\nb']) expect(names(typed)).toEqual([]);
});
