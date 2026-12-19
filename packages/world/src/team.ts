// The office's people: the five characters of the download page, as strips of 56x72 frames drawn by
// docs/design/site-characters.py. One art pixel is half a logical pixel, so the office canvas is drawn at twice the grid.
import { hash, type Ctx } from './people.js';
import cast from './cast.json' with { type: 'json' };

export type Tool = 'claude' | 'codex' | 'gemini' | 'agy';
/** The people are in cast.json, which docs/design/site-characters.py also reads to draw them: eight for each AI tool. */
export type TeamName = string;
export type TeamArt = Readonly<Record<TeamName, CanvasImageSource>>;

export const FRAME_W = 56;
export const FRAME_H = 72;

interface Person {
  id: string;
  skin: string;
  pants?: string;
}
const people = cast as unknown as Record<Tool, { cloth: string; people: Person[] }>;
export const TOOLS: readonly Tool[] = ['claude', 'codex', 'gemini', 'agy'];
/** The ids of each tool's eight, in the order they are offered. */
export const CAST: Readonly<Record<Tool, readonly TeamName[]>> = {
  claude: people.claude.people.map((p) => p.id),
  codex: people.codex.people.map((p) => p.id),
  gemini: people.gemini.people.map((p) => p.id),
  agy: people.agy.people.map((p) => p.id),
};
export const TEAM: readonly TeamName[] = TOOLS.flatMap((t) => CAST[t]);
/** The character each AI tool starts with. */
export const TOOL_CHARACTER: Readonly<Record<Tool, TeamName>> = {
  claude: CAST.claude[0]!,
  codex: CAST.codex[0]!,
  gemini: CAST.gemini[0]!,
  agy: CAST.agy[0]!,
};

/** For the arms the desk draws over the picture, and the colour of a name. */
export const TEAM_TONE: Readonly<Record<TeamName, { skin: string; sleeve: string; pants: string }>> =
  Object.fromEntries(
    TOOLS.flatMap((t) =>
      people[t].people.map(
        (p) => [p.id, { skin: p.skin, sleeve: people[t].cloth, pants: p.pants ?? '#39435c' }] as const,
      ),
    ),
  );

/** "mia" -> "Mia". */
export const characterName = (id: TeamName): string => id.charAt(0).toUpperCase() + id.slice(1);

/**
 * The character of a worker, always one of its AI tool's eight (Claude when the tool is not recorded): the one picked
 * in the add dialog (`spriteKey`), else the one named like the worker, else one of the eight picked from its id.
 */
export function teamOf(agent: { id: string; name: string; spriteKey?: string; provider?: Tool }): TeamName {
  const own = CAST[agent.provider ?? 'claude'];
  const name = agent.name.trim().toLowerCase();
  return own.find((c) => c === agent.spriteKey) ?? own.find((c) => c === name) ?? own[hash(agent.id) % own.length]!;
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
