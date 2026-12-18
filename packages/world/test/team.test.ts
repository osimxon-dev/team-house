import { describe, expect, it } from 'vitest';
import { TEAM, teamOf, walkFrame } from '../src/team.js';

describe('team', () => {
  it('a worker named after a character is that character; others keep theirs', () => {
    expect(teamOf({ id: 'x', name: ' Kai ' })).toBe('kai');
    const a = teamOf({ id: 'w1', name: 'Nur' });
    expect(TEAM).toContain(a);
    expect(teamOf({ id: 'w1', name: 'Vali' })).toBe(a);
  });

  it('walks with steps, and shows the back when going up', () => {
    expect([0, 1, 2, 3].map((s) => walkFrame('S', s))).toEqual([0, 2, 0, 3]);
    expect([0, 1, 2, 3].map((s) => walkFrame('N', s))).toEqual([4, 5, 4, 6]);
  });
});
