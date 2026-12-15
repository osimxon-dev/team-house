// Terminal colours: the xterm theme built from the design tokens.
/**
 * xterm theme from the design tokens. The 16 ANSI colours are what programs get for "red", "bright blue" and so on
 * (Claude's `*-ansi` themes, git, test runners). Where a token exists it is used; green, blue and cyan have no token yet,
 * so they are fixed values: one set that reads on the dark background and one for the light theme. 256-colour and 24-bit colours (Claude's default
 * themes, including its orange) do not go through this table.
 * xterm's DOM renderer applies every colour (and its font, cursor and selection rules) through inline styles, so the
 * page CSP allows `style-src 'unsafe-inline'` (docs/reports/terminal-csp.md). Without it none of these colours shows.
 */
/** The colours with no token. Pale ones are for a dark ground; on the light theme they would vanish, so it gets dark ones. */
export const FIXED_ANSI = {
  dark: {
    brightRed: '#ffbdb7',
    green: '#8fd694',
    brightGreen: '#b6e8b9',
    brightYellow: '#f4cf86',
    blue: '#8fb4ff',
    brightBlue: '#b7cfff',
    brightMagenta: '#f7c8dc',
    cyan: '#7fd3d3',
    brightCyan: '#aee6e6',
  },
  light: {
    brightRed: '#b3261e',
    green: '#1b6b2a',
    brightGreen: '#14611f',
    brightYellow: '#6b4500',
    blue: '#1f4fb3',
    brightBlue: '#1a45a0',
    brightMagenta: '#8a2d5e',
    cyan: '#0c6672',
    brightCyan: '#085863',
  },
} as const;

/** Is this `#rgb` / `#rrggbb` colour light? Anything else (an empty token) counts as dark, the app's default. */
export function isLight(color: string): boolean {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return false;
  const h = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join('') : m[1]!;
  const lin = (i: number): number => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(0) + 0.7152 * lin(2) + 0.0722 * lin(4) > 0.4;
}

export function terminalTheme(token: (name: string) => string): Record<string, string> {
  const v = (name: string, fallback: string): string => token(name).trim() || fallback;
  const text = v('--color-text', '#f2f2f2');
  const light = isLight(token('--color-bg'));
  const fixed = FIXED_ANSI[light ? 'light' : 'dark'];
  return {
    background: v('--color-bg', '#000000'),
    foreground: text,
    cursor: text,
    cursorAccent: v('--color-bg', '#000000'),
    selectionBackground: v('--color-border-strong', '#767676'),
    black: v('--color-border', '#2a2a2a'),
    // Dim grey text: on the light theme the border token is too pale to read as text.
    brightBlack: light ? '#595959' : v('--color-border-strong', '#767676'),
    red: v('--color-danger', '#ff9a91'),
    brightRed: fixed.brightRed,
    green: fixed.green,
    brightGreen: fixed.brightGreen,
    yellow: v('--color-warning', '#e8b454'),
    brightYellow: fixed.brightYellow,
    blue: fixed.blue,
    brightBlue: fixed.brightBlue,
    magenta: v('--color-status-talking', '#f0a9c6'),
    brightMagenta: fixed.brightMagenta,
    cyan: fixed.cyan,
    brightCyan: fixed.brightCyan,
    white: v('--color-text-muted', '#b0b0b0'),
    brightWhite: text,
  };
}
