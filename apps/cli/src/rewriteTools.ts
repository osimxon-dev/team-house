// The welcome screens of agy, codex and gemini (recorded with agy 1.5.32, codex-cli 0.178.0, gemini 0.73.0 at 100
// columns; the recordings are test/fixtures). The name and version become TeamHouse's; agy's and gemini's logos become
// the house, drawn in the tool's own colour (never TeamHouse's amber). Codex's logo is an animation: it is left alone.
import { houseRow, type Palette, type Rule } from './rewrite.js';

const ESC = '\x1b';
/** Text of a logo block without colours, column moves and carriage returns: the shape it draws. */
const flat = (s: string): string => s.replace(/\x1b\[[0-9;]*[mG]/g, '').replace(/\r/g, ''); // eslint-disable-line no-control-regex

const hex = (n: number): string => n.toString(16).padStart(2, '0');
const shade = (color: string, f: number): string =>
  `#${[1, 3, 5].map((i) => hex(Math.round(parseInt(color.slice(i, i + 2), 16) * f))).join('')}`;
const palette = (accent: string): Palette => ({
  R: accent,
  W: shade(accent, 0.55),
  L: '#f5f5f5',
  D: shade(accent, 0.3),
});
const house = (p: Palette): string[] => [0, 1, 2].map((i) => houseRow(i, p));

/** A logo block replaced by the house only when it draws exactly `shape`. */
const logo = (re: RegExp, start: string, shape: string, draw: (rows: string[]) => string, p: Palette): Rule => ({
  re,
  start,
  hold: 1500,
  to: (m) => (flat(m[0]) === shape ? draw(house(p)) : m[0]),
});

const AGY_LOGO = '▄▀▀▄\n▀▀▀▀▀▀\n▀▀▀▀▀▀▀▀\n  ▄▀▀    ▀▀▄\n ▄▀▀      ▀▀▄';
const GEMINI_LOGO = [
  '▝▜▄      ▗█▀▀▜▙▝█▛▀▀▌▜██▖▟██▘▜█▘▜██▖▝█▛▝█▛',
  '   ▝▜▄    █▌     █▙▟  ▐█▝█▛▐█ ▐█ ▐█▝█▖█▌ █▌',
  '  ▗▟▀     ▜▙ ▝█▛ █▌▝ ▖▐█   ▐█ ▐█ ▐█ ▝██▌ █▌',
  ' ▝▀        ▀▀▀▀▘▝▀▀▀▀▘▀▀▘  ▀▀▘▀▀▘▀▀▘ ▝▀▀▝▀▀',
].join('\n');
const BLOCKS = '[ ▀▄▖▗▘▙▚▛▜▝▞▟▌▐█\\r\\n]';

const RULES: Record<string, (version: string) => Rule[]> = {
  agy: () => [
    logo(
      new RegExp(
        `${ESC}\\[6G${ESC}\\[38;2;219;177;49m▄(?:${ESC}\\[[0-9;]*[mG]|${BLOCKS})*(?=\\r\\n\\n Welcome to the )`,
        'g',
      ),
      `${ESC}[6G${ESC}[38;2;219;177;49m▄`,
      AGY_LOGO,
      // five rows before: the house's three, then two empty ones
      (r) => `${ESC}[2G${r[0]}\r\n ${r[1]}\r\n ${r[2]}\r\n\r\n`,
      palette('#6fd3a6'),
    ),
    {
      // only the welcome line ("Welcome to the Antigravity CLI."), not the trust question, which names the tool asking
      re: new RegExp(`${ESC}\\[([0-9;]*)mAntigravity CLI(?=${ESC}\\[m\\.)`, 'g'),
      to: (m) => `${ESC}[${m[1]}mTeamHouse Code`,
      start: `${ESC}[38;2;66;133;244mAntigravity CLI`,
    },
  ],
  codex: (version) => [
    {
      re: new RegExp(
        `(${ESC}\\[1m${ESC}\\[39;49m)OpenAI Codex(${ESC}\\[22m${ESC}\\[2m) \\(v\\d+\\.\\d+\\.\\d+[^)]*\\)`,
        'g',
      ),
      to: (m) => `${m[1]}TeamHouse Code${m[2]} (v${version})`,
      start: `${ESC}[1m${ESC}[39;49mOpenAI Codex`,
    },
  ],
  gemini: (version) => [
    logo(
      new RegExp(`${ESC}\\[38;2;71;150;228m▝(?:${ESC}\\[[0-9;]*m|${BLOCKS})*(?=\\r\\n\\r\\n ${ESC}\\[1m)`, 'g'),
      `${ESC}[38;2;71;150;228m▝`,
      GEMINI_LOGO,
      // four rows (each line starts after one space): the house's three, then an empty one
      (r) => `${r[0]}\r\n ${r[1]}\r\n ${r[2]}\r\n`,
      palette('#7aa7ff'),
    ),
    {
      re: new RegExp(
        `(${ESC}\\[1m${ESC}\\[38;2;255;255;255m)Gemini CLI(${ESC}\\[22m${ESC}\\[38;2;175;175;175m) v\\d+\\.\\d+\\.\\d+`,
        'g',
      ),
      to: (m) => `${m[1]}TeamHouse Code${m[2]} v${version}`,
      start: `${ESC}[1m${ESC}[38;2;255;255;255mGemini CLI`,
    },
  ],
};

/** The rules for a tool other than Claude, or null for one with no known welcome screen. */
export function toolRules(provider: string, version: string): Rule[] | null {
  return RULES[provider]?.(version) ?? null;
}
