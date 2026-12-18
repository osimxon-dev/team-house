import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rewriterFor } from '../src/rewrite.js';

// The real welcome screens, recorded from agy 1.5.32, codex-cli 0.178.0 and gemini 0.73.0 (folder path replaced).
const screen = (tool: string): string => readFileSync(new URL(`fixtures/${tool}-welcome.raw`, import.meta.url), 'utf8');
const run = (tool: string, parts: string[]): string => {
  const r = rewriterFor(tool, '0.6.0', {})!;
  return parts.map((p) => r.push(p)).join('') + r.flush();
};
// eslint-disable-next-line no-control-regex
const text = (s: string): string => s.replace(/\x1b\[[0-9;?<>]*[A-Za-z]/g, '');

describe('welcome screens of the other tools', () => {
  it('agy: TeamHouse Code and our logo with a green cap; the trust question still names Antigravity', () => {
    const out = run('agy', [screen('agy')]);
    expect(text(out)).toContain('Welcome to the TeamHouse Code.');
    expect(text(out)).toContain('Antigravity CLI requires permission');
    expect(out).toContain('38;2;111;211;166'); // #6fd3a6
    expect(text(out)).not.toContain('▀▀    ▀▀▄');
  });

  it('codex: TeamHouse Code with our version', () => {
    const out = run('codex', [screen('codex')]);
    expect(text(out)).toContain('>_ TeamHouse Code (v0.6.0)');
    expect(text(out)).not.toContain('OpenAI Codex');
  });

  it('gemini: TeamHouse Code with our version, our logo with a blue cap instead of the GEMINI letters', () => {
    const out = run('gemini', [screen('gemini')]);
    expect(text(out)).toContain('TeamHouse Code v0.6.0');
    expect(text(out)).not.toContain('Gemini CLI v0.73.0');
    expect(text(out)).not.toContain('▗█▀▀▜▙');
    expect(out).toContain('38;2;122;167;255'); // #7aa7ff
    expect(text(out)).toContain('Trusting a folder allows Gemini CLI'); // the tool's own messages stay
  });

  it('gives the same screen however the stream is cut', () => {
    for (const tool of ['agy', 'codex', 'gemini']) {
      const raw = screen(tool);
      const whole = run(tool, [raw]);
      for (let i = 1; i < raw.length; i += 13)
        expect(run(tool, [raw.slice(0, i), raw.slice(i)]), `${tool} at ${i}`).toBe(whole);
    }
  });

  it('leaves a logo it does not know exactly as it is', () => {
    const changed = screen('gemini').replace('▗█▀▀▜▙', '▗█▀▀▜█');
    expect(run('gemini', [changed])).toContain('▗█▀▀▜█');
    expect(rewriterFor('gemini', '0.6.0', { TEAMHOUSE_NO_BRAND: '1' })).toBeNull();
    expect(rewriterFor('aider', '0.6.0', {})).toBeNull();
  });
});
