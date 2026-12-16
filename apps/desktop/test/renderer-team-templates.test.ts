import type { AgentSession } from '@teamhouse/shared';
import { describe, expect, it } from 'vitest';
import { spawnTeam } from '../src/renderer/dialogs/teamTemplates';

type Spawn = { role: string; spriteKey: string };
const bridge = (limit: number, calls: Spawn[]) => ({
  invoke: (async (_cmd: string, input: Spawn) => {
    if (calls.length >= limit) return { ok: false, error: { code: 'conflict', message: 'full' } };
    calls.push(input);
    return { ok: true, data: { id: String(calls.length) } };
  }) as never,
});

describe('spawnTeam', () => {
  it('starts every role of the template with its own sprite', async () => {
    const calls: Spawn[] = [];
    const added: AgentSession[] = [];
    let n = 0;
    const r = await spawnTeam(
      bridge(9, calls),
      '/p',
      'build',
      () => `s${n++}`,
      (a) => added.push(a),
    );
    expect(r).toEqual({ added: 3 });
    expect(calls.map((c) => [c.role, c.spriteKey])).toEqual([
      ['developer', 's0'],
      ['reviewer', 's1'],
      ['tests', 's2'],
    ]);
    expect(added).toHaveLength(3);
  });

  it('stops at the first refusal and reports how many started', async () => {
    const calls: Spawn[] = [];
    const r = await spawnTeam(
      bridge(2, calls),
      '/p',
      'lead',
      () => 's',
      () => {},
    );
    expect(r.added).toBe(2);
    expect(r.error).toBeTruthy();
    expect(calls.map((c) => c.role)).toEqual(['coordinator', 'developer']);
  });
});
