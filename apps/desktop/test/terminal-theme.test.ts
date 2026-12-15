import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isLight, terminalTheme } from '../src/renderer/terminal/theme';

// The real token file: both themes, every ANSI colour a program can ask for, against the terminal's own background.
const css = readFileSync(new URL('../../../packages/tokens/src/tokens.css', import.meta.url), 'utf8');
const block = (selector: string): Record<string, string> => {
  const start = css.indexOf(selector);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
};
const themes = { dark: block(':root {'), light: { ...block(':root {'), ...block(':root[data-theme="light"]') } };

const lum = (hex: string): number => {
  const lin = (i: number): number => {
    const c = parseInt(hex.slice(1 + i, 3 + i), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(0) + 0.7152 * lin(2) + 0.0722 * lin(4);
};
const contrast = (a: string, b: string): number => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

describe('terminal colours in both themes', () => {
  for (const [name, tokens] of Object.entries(themes)) {
    it(`every colour but the dim black reads on the ${name} background (WCAG AA, 4.5:1)`, () => {
      const theme = terminalTheme((n) => tokens[n] ?? '');
      const bg = theme['background']!;
      for (const [key, color] of Object.entries(theme)) {
        if (['background', 'cursorAccent', 'selectionBackground', 'black'].includes(key)) continue;
        expect(contrast(color, bg), `${name} ${key} ${color} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  it('tells a light background from a dark one, and treats a missing token as dark', () => {
    expect(isLight('#f5f5f5')).toBe(true);
    expect(isLight('#fff')).toBe(true);
    expect(isLight('#15110d')).toBe(false);
    expect(isLight('')).toBe(false);
    expect(isLight('red')).toBe(false);
  });
});
