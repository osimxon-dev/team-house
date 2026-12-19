import { describe, expect, it } from 'vitest';
import { characterQueue, freeCharacter } from '../src/renderer/dialogs/sprites';

describe('add dialog: the character it starts on', () => {
  it("starts on the tool's own first character", () => {
    expect(freeCharacter([])).toBe('mia');
    expect(freeCharacter([], 'codex')).toBe('noa');
    expect(freeCharacter([], 'agy')).toBe('amir');
  });

  it("skips characters other workers wear, in the tool's own order", () => {
    expect(freeCharacter(['mia'])).toBe('leo');
    expect(freeCharacter(['mia', 'leo', 'luna'])).toBe('zoe');
    expect(freeCharacter(['noa'], 'codex')).toBe('kai');
    expect(freeCharacter(['mia'], 'gemini')).toBe('luna'); // another tool's people do not count
  });

  it('repeats in order once all eight are taken, and a team takes them one after another', () => {
    const all = ['mia', 'leo', 'zoe', 'ravi', 'anya', 'tomas', 'yuki', 'omar'];
    expect(freeCharacter(all)).toBe('mia');
    expect(freeCharacter([...all, 'mia'])).toBe('leo');
    const next = characterQueue(['mia']);
    expect([next(), next(), next()]).toEqual(['leo', 'zoe', 'ravi']);
  });
});
