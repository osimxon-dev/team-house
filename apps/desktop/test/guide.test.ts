// The user guide (docs/guide) went stale once without anyone noticing. What a test can see: links that lead nowhere,
// a chapter missing in one language, and menu paths ("⋯ → Settings → Permissions") the app no longer has.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { expect, it } from 'vitest';
import en from '../src/renderer/i18n/locales/en.json';

const guide = join(__dirname, '../../../docs/guide');
const langs = ['en', 'uz', 'ru'];
const chapters = (l: string): string[] => readdirSync(join(guide, l)).sort();
const pages = [join(guide, 'README.md'), ...langs.flatMap((l) => chapters(l).map((c) => join(guide, l, c)))];
const read = (f: string): string => readFileSync(f, 'utf8');

it('has the same chapters in every language', () => {
  expect(chapters('en').length).toBeGreaterThan(10);
  for (const l of langs) expect(chapters(l), l).toEqual(chapters('en'));
});

it('every link to a file leads to one', () => {
  const broken = pages.flatMap((f) =>
    [...read(f).matchAll(/\]\((?!https?:)([^)#]+)(?:#[^)]*)?\)/g)]
      .filter((m) => !existsSync(join(dirname(f), m[1]!)))
      .map((m) => `${relative(guide, f)}: ${m[1]}`),
  );
  expect(broken).toEqual([]);
});

it('every menu path names things the app shows', () => {
  const texts = new Set<string>(Object.values(en));
  const paths = pages.flatMap((f) =>
    [...read(f).matchAll(/⋯(?:\*\*)? → (?:\*\*)?([^*|\n]+)\*\*/g)].map((m) => [relative(guide, f), m[1]!] as const),
  );
  expect(paths.length).toBeGreaterThan(10); // the scan really found them
  const unknown = paths.filter(([, path]) => path.split(' → ').some((name) => !texts.has(name)));
  expect(unknown).toEqual([]);
});
