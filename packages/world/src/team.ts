// The office's people: the five characters of the download page, as strips of 56x72 frames drawn by
// docs/design/site-characters.py. One art pixel is half a logical pixel, so the office canvas is drawn at twice the grid.
import type { Ctx } from './people.js';

export const TEAM = ['mia', 'kai', 'luna', 'amir', 'noa'] as const;
export type TeamName = (typeof TEAM)[number];
export type TeamArt = Readonly<Record<TeamName, CanvasImageSource>>;

export const FRAME_W = 56;
export const FRAME_H = 72;

/** For the arms the desk draws over the picture. */
export const TEAM_TONE: Record<TeamName, { skin: string; sleeve: string; pants: string }> = {
  mia: { skin: '#f4c7a1', sleeve: '#e8b454', pants: '#39435c' },
  kai: { skin: '#c98d62', sleeve: '#f1ede6', pants: '#4b4f5c' },
  luna: { skin: '#f7d3b5', sleeve: '#7aa7ff', pants: '#39435c' },
  amir: { skin: '#e2a97c', sleeve: '#6fd3a6', pants: '#3b3550' },
  noa: { skin: '#f0c19a', sleeve: '#f1ede6', pants: '#39435c' },
};

/** The character each AI tool starts with, as on the download page. */
export const TOOL_CHARACTER = { claude: 'mia', codex: 'noa', gemini: 'luna', agy: 'amir' } as const satisfies Record<
  string,
  TeamName
>;

/**
 * The character of a worker: the one picked in the add dialog (`spriteKey`), else the one named like the worker,
 * else the one of its AI tool (Claude when the tool is not recorded).
 */
export function teamOf(agent: { name: string; spriteKey?: string; provider?: keyof typeof TOOL_CHARACTER }): TeamName {
  const name = agent.name.trim().toLowerCase();
  return (
    TEAM.find((t) => t === agent.spriteKey) ??
    TEAM.find((t) => t === name) ??
    TOOL_CHARACTER[agent.provider ?? 'claude']
  );
}

/** The frame for a walker: from behind when going up; every other step a foot is lifted. */
export function walkFrame(dir: 'N' | 'S' | 'E' | 'W', step: number): number {
  const s = [0, 1, 0, 2][step % 4]!;
  if (dir === 'N') return 4 + s;
  return s === 0 ? 0 : 1 + s;
}

/** Draws one frame with its feet centred on (x, y). */
export function drawTeam(c: Ctx, img: CanvasImageSource, frame: number, x: number, y: number): void {
  c.drawImage(img, frame * FRAME_W, 0, FRAME_W, FRAME_H, x - 14, y - 34, 28, 36);
}
