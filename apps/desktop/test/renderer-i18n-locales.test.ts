// The texts live in src/renderer/i18n/locales/en.json (the app is English only). This reads the file itself.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DICTS } from '../src/renderer/i18n';

const LOCALES = ['en'] as const;

const renderer = join(__dirname, '../src/renderer');
const dir = join(renderer, 'i18n/locales');
const read = (l: string): Record<string, unknown> =>
  JSON.parse(readFileSync(join(dir, `${l}.json`), 'utf8')) as Record<string, unknown>;
const sources = (d: string): string[] =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sources(join(d, e.name)) : e.name.endsWith('.ts') ? [join(d, e.name)] : [],
  );

describe('i18n locale files', () => {
  it('has the English file and nothing else', () => {
    expect(readdirSync(dir).sort()).toEqual(LOCALES.map((l) => `${l}.json`).sort());
  });

  it('every value is a non-empty string', () => {
    for (const l of LOCALES)
      for (const [k, v] of Object.entries(read(l))) {
        expect(typeof v, `${l}:${k}`).toBe('string');
        expect((v as string).trim(), `${l}:${k}`).not.toBe('');
      }
  });

  it('t() uses the files as they are', () => {
    for (const l of LOCALES) expect(DICTS[l]).toEqual(read(l));
  });

  it('every literal key the renderer passes to t() or data-t is in en.json', () => {
    const uz = read('en');
    const missing: string[] = [];
    let seen = 0;
    for (const f of sources(renderer)) {
      for (const m of readFileSync(f, 'utf8').matchAll(/\bt\(\s*'([\w.]+)'/g)) {
        seen++;
        if (!(m[1]! in uz)) missing.push(`${relative(renderer, f)}: ${m[1]}`);
      }
    }
    expect(seen).toBeGreaterThan(100); // the scan really found the calls
    // index.html: dotted data-t values are keys (the add dialog's plain names are mapped in addDialog.ts).
    for (const m of readFileSync(join(renderer, 'index.html'), 'utf8').matchAll(/data-t="(\w+\.[\w.]+)"/g))
      if (!(m[1]! in uz)) missing.push(`index.html: ${m[1]}`);
    expect(missing).toEqual([]);
  });
});
