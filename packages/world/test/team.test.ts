import { describe, expect, it } from 'vitest';
import { CAST, TEAM, TEAM_TONE, TOOLS, TOOL_CHARACTER, teamOf, walkFrame } from '../src/team.js';

describe('team', () => {
  it('each AI tool has eight people of its own, and nobody is in two tools', () => {
    for (const t of TOOLS) expect(CAST[t]).toHaveLength(8);
    expect(TEAM).toHaveLength(32);
    expect(new Set(TEAM).size).toBe(32);
    for (const id of TEAM) expect(TEAM_TONE[id]?.sleeve).toMatch(/^#/);
    expect(TOOL_CHARACTER).toEqual({ claude: 'mia', codex: 'noa', gemini: 'luna', agy: 'amir' });
  });

  it("the picked character first, then the one named like the worker, then the tool's first; never another tool's", () => {
    expect(teamOf({ id: 'w1', name: 'Nur', spriteKey: 'tomas', provider: 'claude' })).toBe('tomas');
    expect(teamOf({ id: 'w1', name: ' Zoe ' })).toBe('zoe');
    // no character picked (older workers): one of the tool's eight, the same one every time
    for (const [provider, tool] of [
      ['claude', 'claude'],
      ['codex', 'codex'],
      ['gemini', 'gemini'],
      ['agy', 'agy'],
    ] as const) {
      const c = teamOf({ id: 'w-123', name: 'Nur', spriteKey: 'worker-1', provider });
      expect(CAST[tool]).toContain(c);
      expect(teamOf({ id: 'w-123', name: 'Nur', provider })).toBe(c);
    }
    // a character of another tool is not used: kai is Codex's
    expect(CAST.claude).toContain(teamOf({ id: 'w1', name: 'Nur', spriteKey: 'kai', provider: 'claude' }));
    expect(CAST.agy).toContain(teamOf({ id: 'w1', name: 'Kai', provider: 'agy' }));
  });

  it('walks with steps, and shows the back when going up', () => {
    expect([0, 1, 2, 3].map((s) => walkFrame('S', s))).toEqual([0, 2, 0, 3]);
    expect([0, 1, 2, 3].map((s) => walkFrame('N', s))).toEqual([4, 5, 4, 6]);
  });
});
