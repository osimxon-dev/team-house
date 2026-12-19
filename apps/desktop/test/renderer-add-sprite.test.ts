import { describe, expect, it } from 'vitest';
import { characterQueue, freeCharacter } from '../src/renderer/dialogs/sprites';

describe('add dialog: the character it starts on', () => {
  it("starts on the tool's own character when nobody wears it", () => {
    expect(freeCharacter([], 'noa')).toBe('noa');
    expect(freeCharacter([])).toBe('mia');
  });

  it('skips characters other workers wear, in the order of the five', () => {
    expect(freeCharacter(['mia'], 'mia')).toBe('kai');
    expect(freeCharacter(['mia', 'kai', 'noa'], 'mia')).toBe('luna');
    expect(freeCharacter(['noa'], 'noa')).toBe('mia');
  });

  it('repeats in order once all five are taken, and a team takes them one after another', () => {
    expect(freeCharacter(['mia', 'kai', 'luna', 'amir', 'noa'])).toBe('mia');
    const next = characterQueue(['mia']);
    expect([next(), next(), next()]).toEqual(['kai', 'luna', 'amir']);
  });
});
