// Display-only branding of the worker's terminal. The tool's own screen is streamed to the user's terminal; the welcome
// box of Claude Code (its crab, "Claude Code", its version) is swapped for TeamHouse's (Kai, "TeamHouse Code", our
// version); agy, codex and gemini get the same name and version, and Kai's cap in their own colour (rewriteTools.ts).
// Only exact, known shapes are touched; anything else passes through, so a changed Claude just looks like
// Claude. Nothing here changes what the worker does. `TEAMHOUSE_NO_BRAND=1` turns it off.
import { AMBER } from './brand.js';
import { toolRules } from './rewriteTools.js';

export interface Rule {
  /** Matches one piece of the screen and gives its replacement. */
  re: RegExp;
  to: (m: RegExpExecArray) => string;
  /** The literal beginning of what `re` matches: a stream cut inside it, or right after it, waits for the rest. */
  start: string;
  /** The longest piece this rule needs to see, when more than the default. */
  hold?: number;
}

const ESC = '\x1b';
const HOLD = 220; // the longest piece a rule needs to see, unless it says more

/** Applies the rules to a stream that arrives in pieces, never cutting a piece in two. */
export class Rewriter {
  private carry = '';
  private readonly hold: number;
  constructor(private readonly rules: Rule[]) {
    this.hold = Math.max(HOLD, ...rules.map((r) => r.hold ?? 0));
  }

  private apply(s: string): string {
    let out = s;
    for (const r of this.rules) out = out.replace(r.re, (...a) => r.to(a as unknown as RegExpExecArray));
    return out;
  }

  /** The text to show now. A tail that may be the start of a piece is kept back until the next push or flush. */
  push(chunk: string): string {
    const text = this.apply(this.carry + chunk);
    let hold = text.length;
    for (let j = text.lastIndexOf(ESC); j >= 0 && text.length - j <= this.hold; j = text.lastIndexOf(ESC, j - 1)) {
      const tail = text.slice(j);
      if (this.rules.some((r) => r.start.startsWith(tail) || tail.startsWith(r.start))) hold = j;
      if (j === 0) break;
    }
    this.carry = text.slice(hold);
    return text.slice(0, hold);
  }

  /** Whatever is still held (call after a short wait, and at the end). */
  flush(): string {
    const rest = this.carry;
    this.carry = '';
    return rest;
  }

  get waiting(): boolean {
    return this.carry.length > 0;
  }
}

// ---- Claude Code's welcome box (observed with 2.1.347, 100 columns) ----

const ORANGE = `${ESC}[38;2;215;119;87m`; // Claude's orange: every mascot row begins with it
const CRAB = `${ESC}\\[38;2;215;119;87m`;
const NAME_COL = 12;

/** Our logo for the mascot's slot, Kai in his cap: 9 cells wide, 3 rows, two pixels per cell. */
const KAI = ['..WWWWW..', '.WWWAWWG.', 'GGGGGGGG.', '.HKSSSKH.', '.SSSMSSS.', '..WWWWW..'];
/** W cap and hoodie, G brim, A the house on the cap, H hair, S skin, K eyes, M mouth. */
export type Palette = Record<'W' | 'G' | 'A' | 'H' | 'S' | 'K' | 'M', string>;
export const KAI_COLORS: Palette = {
  W: '#f1ede6',
  G: '#b3adae',
  A: AMBER,
  H: '#1f2530',
  S: '#c98d62',
  K: '#1c1420',
  M: '#5b2a33',
};
const rgb = (hex: string): string => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255};${(n >> 8) & 255};${n & 255}`;
};

/** One row of the logo (0..2). Ends with default colours: what follows sets its own. */
export function logoRow(i: number, palette: Palette = KAI_COLORS): string {
  const pixel: Record<string, string> = palette;
  let line = '';
  for (let x = 0; x < 9; x++) {
    const top = pixel[KAI[i * 2]![x]!];
    const bottom = pixel[KAI[i * 2 + 1]![x]!];
    if (top && bottom) line += `${ESC}[38;2;${rgb(top)};48;2;${rgb(bottom)}m▀`;
    else if (top) line += `${ESC}[49m${ESC}[38;2;${rgb(top)}m▀`;
    else if (bottom) line += `${ESC}[49m${ESC}[38;2;${rgb(bottom)}m▄`;
    else line += `${ESC}[49m `;
  }
  return `${line}${ESC}[39m${ESC}[49m`;
}

// A mascot row: Claude's orange, then only block characters and background changes, up to the name column.
const ROW = new RegExp(`${CRAB}((?:[ ▐▝▜▛▌▘▀▄█]|${ESC}\\[(?:48;2;0;0;0|49)m){2,30})(?=${ESC}\\[${NAME_COL}G)`, 'g');
const plain = (s: string): string => s.replace(/\x1b\[[0-9;]*m/g, ''); // eslint-disable-line no-control-regex

/** The three rows of the crab as drawn by 2.1.347. A row that is not exactly one of these is left alone. */
const CRAB_ROWS: Record<string, number> = { ' ▐▛███▛█': 0, '▝▜██████▀': 1, ' ▝▝   ▝▝ ': 2 };

const mascot = (m: RegExpExecArray): string => {
  const row = CRAB_ROWS[plain(m[1]!)];
  return row === undefined ? m[0] : logoRow(row);
};

/** The rules for Claude Code's welcome box. `version` is TeamHouse's own, without the `v`. */
export function claudeRules(version: string): Rule[] {
  return [
    {
      re: ROW,
      to: mascot,
      start: ORANGE,
    },
    {
      // bold "Claude Code", the column of the version, then the version in grey
      re: new RegExp(
        `${ESC}\\[1mClaude Code${ESC}\\[(\\d+)G((?:${ESC}\\[[0-9;]*m)+)v\\d+\\.\\d+\\.\\d+[^\\x1b\\r\\n]*(?=[\\x1b\\r\\n])`,
        'g',
      ),
      to: (m) => `${ESC}[1mTeamHouse Code${ESC}[${Number(m[1]) + 3}G${m[2]}v${version}`,
      start: `${ESC}[1mClaude Code`,
    },
  ];
}

/** The rewriter for a worker's tool, or null when there is nothing to swap (or branding is off). */
export function rewriterFor(
  provider: string,
  version: string,
  env: Record<string, string | undefined>,
): Rewriter | null {
  if (env['TEAMHOUSE_NO_BRAND'] || !version) return null;
  const rules = provider === 'claude' ? claudeRules(version) : toolRules(provider, version);
  return rules ? new Rewriter(rules) : null;
}
