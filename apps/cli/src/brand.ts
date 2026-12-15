// TeamHouse's colours in the terminal. The values are the app's own tokens (packages/tokens); a test keeps them equal.
export const AMBER = '#e8b454';
export const MUTED = '#c2b6a3';
export const DANGER = '#ff9a91';
export const PROVIDER_COLOR: Record<string, string> = {
  claude: '#e0896a',
  codex: '#f5f5f5',
  gemini: '#7aa7ff',
  agy: '#6fd3a6',
};
export const PROVIDERS = ['claude', 'codex', 'gemini', 'agy'] as const;
export const PROVIDER_LABEL: Record<string, string> = {
  claude: 'Claude',
  codex: 'Codex',
  gemini: 'Gemini',
  agy: 'Antigravity',
};

/** 24-bit foreground colour around a text; plain text when colour is off (NO_COLOR, a pipe). */
export function paint(hex: string, text: string, color: boolean): string {
  if (!color) return text;
  const n = parseInt(hex.slice(1), 16);
  return `\x1b[38;2;${(n >> 16) & 255};${(n >> 8) & 255};${n & 255}m${text}\x1b[39m`;
}
export const bold = (text: string, color: boolean): string => (color ? `\x1b[1m${text}\x1b[22m` : text);
export const dim = (text: string, color: boolean): string => (color ? `\x1b[2m${text}\x1b[22m` : text);
