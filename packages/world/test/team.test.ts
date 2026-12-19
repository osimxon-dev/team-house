import { describe, expect, it } from 'vitest';
import { teamOf, walkFrame } from '../src/team.js';

describe('team', () => {
  it('the picked character first, then the one named like the worker, then the one of the tool', () => {
    expect(teamOf({ name: 'Nur', spriteKey: 'kai', provider: 'codex' })).toBe('kai');
    expect(teamOf({ name: ' Luna ', spriteKey: 'blue' })).toBe('luna');
    expect(teamOf({ name: 'Nur', spriteKey: 'worker-1' })).toBe('mia');
    expect(teamOf({ name: 'Nur', provider: 'codex' })).toBe('noa');
    expect(teamOf({ name: 'Nur', provider: 'gemini' })).toBe('luna');
    expect(teamOf({ name: 'Nur', provider: 'agy' })).toBe('amir');
  });

  it('walks with steps, and shows the back when going up', () => {
    expect([0, 1, 2, 3].map((s) => walkFrame('S', s))).toEqual([0, 2, 0, 3]);
    expect([0, 1, 2, 3].map((s) => walkFrame('N', s))).toEqual([4, 5, 4, 6]);
  });
});
