import { describe, expect, it } from 'vitest';
import { Rewriter, claudeRules, houseRow, rewriterFor } from '../src/rewrite.js';

const ESC = '\x1b';
// The first rows of Claude Code 2.1.347's welcome box, as the terminal received them (recorded from the real program).
const BOX =
  `${ESC}[H\r${ESC}[1B${ESC}[38;2;215;119;87m ▐${ESC}[48;2;0;0;0m▛███▛█${ESC}[12G${ESC}[39m${ESC}[49m${ESC}[1mClaude Code${ESC}[24G${ESC}[22m${ESC}[38;2;153;153;153mv2.1.347\r` +
  `${ESC}[1B${ESC}[38;2;215;119;87m▝▜${ESC}[48;2;0;0;0m█████${ESC}[49m█▀${ESC}[12G${ESC}[38;2;153;153;153mSonnet 5.5 with medium effort · Claude Pro\r` +
  `${ESC}[1B${ESC}[38;2;215;119;87m ▝▝   ▝▝ ${ESC}[12G${ESC}[38;2;153;153;153m~/proj\r`;

const run = (parts: string[]): string => {
  const r = new Rewriter(claudeRules('0.3.0'));
  return parts.map((p) => r.push(p)).join('') + r.flush();
};
// eslint-disable-next-line no-control-regex
const text = (s: string): string => s.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');

describe('Claude Code welcome box', () => {
  it('becomes TeamHouse Code with our version and our house; the model and folder lines stay', () => {
    const out = run([BOX]);
    expect(out).toContain(`${ESC}[1mTeamHouse Code${ESC}[27G`); // the version moved with the longer name
    expect(out).toContain('v0.3.0');
    for (const gone of ['Claude Code', 'v2.1.347', '▐', '▝▜', '215;119;87']) expect(out, gone).not.toContain(gone);
    expect(out).toContain('Sonnet 5.5 with medium effort · Claude Pro');
    expect(out).toContain('~/proj');
    expect(text(out)).toContain('TeamHouse Code');
    // every mascot row still ends at the name column, and its colours are put back to the defaults
    for (const i of [0, 1, 2]) expect(out).toContain(`${houseRow(i)}${ESC}[12G`);
  });

  it('gives the same screen however the stream is cut', () => {
    const whole = run([BOX]);
    for (let i = 1; i < BOX.length; i++) expect(run([BOX.slice(0, i), BOX.slice(i)]), `cut at ${i}`).toBe(whole);
    expect(run(BOX.split(''))).toBe(whole); // one character at a time
  });

  it('draws the house in 9 cells of 3 rows', () => {
    for (const i of [0, 1, 2]) expect(text(houseRow(i))).toHaveLength(9);
  });

  it('leaves a mascot or title it does not know, and any other text, exactly as it is', () => {
    const unknown = `${ESC}[38;2;215;119;87m ▐▛███▜▌${ESC}[12G`; // a shape we have not seen
    const other = `${ESC}[1mClaude Code${ESC}[1m is a tool\r\nplain text ${ESC}[31mred${ESC}[39m`;
    expect(run([unknown, other])).toBe(unknown + other);
  });

  it('does not delay ordinary output, and flushes what it held back', () => {
    const r = new Rewriter(claudeRules('0.3.0'));
    expect(r.push('hello\r\n')).toBe('hello\r\n');
    expect(r.waiting).toBe(false);
    const part = `typed${ESC}[38;2;215;119;87m ▐`; // the start of a mascot row
    expect(r.push(part)).toBe('typed');
    expect(r.waiting).toBe(true);
    expect(r.flush()).toBe(`${ESC}[38;2;215;119;87m ▐`);
    expect(r.waiting).toBe(false);
  });

  it('is used for Claude only, and not when branding is off', () => {
    expect(rewriterFor('claude', '0.3.0', {})).not.toBeNull();
    expect(rewriterFor('aider', '0.3.0', {})).toBeNull();
    expect(rewriterFor('claude', '0.3.0', { TEAMHOUSE_NO_BRAND: '1' })).toBeNull();
    expect(rewriterFor('claude', '', {})).toBeNull();
  });
});
