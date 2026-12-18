// The TeamHouse welcome box shown when a worker's terminal opens: our logo, "TeamHouse Code", our own version, the AI
// tool in its own accent colour, the folder. What follows below is that tool's own screen.
import { AMBER, MUTED, PROVIDER_COLOR, PROVIDER_LABEL, bold, dim, paint } from './brand.js';
import { shortPath } from './format.js';

/** Our logo, 12 x 8: Kai in his cap. `.` is empty. W cap and hoodie, G brim, A the house on the cap, H hair, S skin. */
const KAI = [
  '...WWWWWW...',
  '..WWWAAWWG..',
  '..WWAAAAWG..',
  '.GGGGGGGGG..',
  '..HSSSSSSH..',
  '..SEKSSEKS..',
  '..SSSMMSSS..',
  '...WWWWWW...',
];
const PIXEL: Record<string, string> = {
  W: '#f1ede6',
  G: '#b3adae',
  A: AMBER,
  H: '#1f2530',
  S: '#c98d62',
  E: '#ffffff',
  K: '#1c1420',
  M: '#5b2a33',
};

const rgb = (hex: string): string => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255};${(n >> 8) & 255};${n & 255}`;
};

/** The logo as terminal rows: two pixels per character (upper half block, foreground over background). */
export function logoRows(color: boolean): string[] {
  const rows: string[] = [];
  for (let y = 0; y < KAI.length; y += 2) {
    let line = '';
    for (let x = 0; x < KAI[y]!.length; x++) {
      const top = PIXEL[KAI[y]![x]!];
      const bottom = PIXEL[KAI[y + 1]![x]!];
      if (!color) line += top && bottom ? '█' : top ? '▀' : bottom ? '▄' : ' ';
      else if (top && bottom) line += `\x1b[38;2;${rgb(top)};48;2;${rgb(bottom)}m▀\x1b[0m`;
      else if (top) line += `\x1b[38;2;${rgb(top)}m▀\x1b[39m`;
      else if (bottom) line += `\x1b[38;2;${rgb(bottom)}m▄\x1b[39m`;
      else line += ' ';
    }
    rows.push(line);
  }
  return rows;
}

export interface BannerInput {
  version: string;
  provider: string;
  name: string;
  folder: string;
  home: string;
  color: boolean;
}

/** Four rows: the logo on the left, the words on the right. */
export function bannerLines(b: BannerInput): string[] {
  const tool = PROVIDER_LABEL[b.provider] ?? b.provider;
  const accent = PROVIDER_COLOR[b.provider] ?? MUTED;
  const text = [
    bold(paint(AMBER, 'TeamHouse Code', b.color), b.color) + dim(` v${b.version}`, b.color),
    paint(accent, `${tool} worker ${b.name}`, b.color),
    dim(shortPath(b.folder, b.home), b.color),
    dim(`Ctrl+] leaves · teamhouse office shows the team`, b.color),
  ];
  const logo = logoRows(b.color);
  return logo.map((row, i) => `${row}  ${text[i] ?? ''}`);
}
