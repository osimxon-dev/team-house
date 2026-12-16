import { describe, expect, it } from 'vitest';
import { ContextAdvice } from '../src/main/agents/contextAdvice';

describe('ContextAdvice', () => {
  it('advises once when the context is large, and again only after it shrank', () => {
    const a = new ContextAdvice();
    expect(a.check('s', 40_000, 10)).toBe(false);
    expect(a.check('s', 160_000, 16)).toBe(true);
    expect(a.check('s', 170_000, 17)).toBe(false);
    expect(a.check('s', 140_000, 14)).toBe(false);
    expect(a.check('s', 160_000, 16)).toBe(false);
    expect(a.check('s', 30_000, 3)).toBe(false);
    expect(a.check('s', 160_000, 16)).toBe(true);
  });
  it('advises on a nearly full small window, and ignores unknown numbers', () => {
    const a = new ContextAdvice();
    expect(a.check('s', undefined, undefined)).toBe(false);
    expect(a.check('s', 100_000, 80)).toBe(true);
  });
});
