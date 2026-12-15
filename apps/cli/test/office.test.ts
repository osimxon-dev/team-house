import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { main } from '../src/cli.js';
import { AMBER, DANGER, MUTED, PROVIDER_COLOR } from '../src/brand.js';
import { renderOffice } from '../src/office.js';
import { json, makeRig, worker, type Rig } from './helpers.js';

const plain = { home: '/home/me', color: false, width: 0 };
const w = (name: string, status: string, provider?: string, activity?: { tool: string; target?: string }) => ({
  ...worker(name.padEnd(8, '0') + '-1111-4222-8333-444455556666', name, status, '/home/me/proj'),
  ...(provider ? { provider } : {}),
  ...(activity ? { activity } : {}),
});

describe('renderOffice', () => {
  it('lists who works on what, with which AI tool, and counts', () => {
    const lines = renderOffice(
      [
        w('Nur', 'thinking'),
        w('Ali', 'typing', 'claude', { tool: 'Write', target: 'src/App.tsx' }),
        w('Sara', 'reading', 'codex', { tool: 'Read', target: 'server/db.ts' }),
        w('Dilya', 'idle', 'gemini'),
        w('Vali', 'waiting_permission', 'agy', { tool: 'Bash', target: 'pnpm test' }),
      ],
      plain,
    );
    expect(lines[0]).toBe('TeamHouse office  5 workers · 3 working · 1 waiting for you');
    const text = lines.join('\n');
    expect(text).toMatch(/Ali\s+Claude\s+typing\s+Write src\/App\.tsx/);
    expect(text).toMatch(/Sara\s+Codex\s+reading\s+Read server\/db\.ts/);
    expect(text).toMatch(/Dilya\s+Gemini\s+idle\s+~\/proj/);
    expect(text).toMatch(/Vali\s+Antigravity\s+waiting for permission\s+Bash pnpm test/);
    expect(text).toMatch(/Nur\s+Claude\s+thinking/); // no provider = Claude
  });

  it('says how to start a worker when there is none', () => {
    expect(renderOffice([], plain).join('\n')).toContain('teamhouse claude');
  });

  it('colours the tool in its own accent and waiting in amber, errors in red; plain text has no escapes', () => {
    const coloured = renderOffice([w('Sara', 'idle', 'codex'), w('Vali', 'error', 'agy')], {
      ...plain,
      color: true,
    }).join('\n');
    expect(coloured).toContain('\x1b[38;2;245;245;245mCodex'); // #f5f5f5
    expect(coloured).toContain('\x1b[38;2;111;211;166mAntigravity'); // #6fd3a6
    expect(coloured).toContain('\x1b[38;2;255;154;145m!'); // the error mark
    expect(renderOffice([w('Sara', 'idle', 'codex')], plain).join('')).not.toContain('\x1b');
  });

  it("keeps a worker's own text from reaching the terminal as commands, and fits the width", () => {
    const lines = renderOffice(
      [w('Ali', 'running', 'claude', { tool: 'Bash', target: 'echo \x1b]0;pwned\x07 ' + 'x'.repeat(200) })],
      { ...plain, width: 60 },
    );
    // eslint-disable-next-line no-control-regex
    expect(lines.join('')).not.toMatch(/[\x00-\x08\x0b-\x1f]/);
    expect(lines[2]!.length).toBeLessThanOrEqual(60);
  });
});

describe('brand colours', () => {
  it('equal the design tokens of the app', () => {
    const css = readFileSync(new URL('../../../packages/tokens/src/tokens.css', import.meta.url), 'utf8');
    const token = (n: string): string => new RegExp(`--${n}:\\s*(#[0-9a-f]{6})`, 'i').exec(css)![1]!.toLowerCase();
    for (const p of ['claude', 'codex', 'gemini', 'agy']) expect(PROVIDER_COLOR[p]).toBe(token(`color-provider-${p}`));
    expect(AMBER).toBe(token('color-accent'));
    expect(MUTED).toBe(token('color-text-muted'));
    expect(DANGER).toBe(token('color-danger'));
  });
});

describe('teamhouse office', () => {
  let rig: Rig;
  beforeEach(async () => {
    rig = await makeRig();
    rig.setHandler((req, _b, res) =>
      req.url === '/v1/agents'
        ? json(res, 200, {
            agents: [w('Ali', 'typing', 'claude', { tool: 'Write', target: 'a.ts' }), w('Sara', 'idle', 'codex')],
          })
        : json(res, 404, {}),
    );
    await rig.writeControl();
  });
  afterEach(() => rig.close());

  it('prints one snapshot without a terminal, and JSON with --json', async () => {
    expect(await main(['office'], rig.env, '0.3.0')).toBe(0);
    expect(rig.out.join('\n')).toMatch(/Ali\s+Claude\s+typing\s+Write a\.ts/);
    rig.out.length = 0;
    expect(await main(['office', '--json'], rig.env, '0.3.0')).toBe(0);
    expect((JSON.parse(rig.out.join('')) as unknown[]).length).toBe(2);
  });

  it('refuses --once on other commands, and says the app is not running (exit 3)', async () => {
    expect(await main(['list', '--once'], rig.env, '0.3.0')).toBe(2);
    await rig.writeControl({ pid: 1 });
    expect(await main(['office'], { ...rig.env, isAlive: () => false }, '0.3.0')).toBe(3);
  });
});
