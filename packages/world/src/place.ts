// Where a desk stands once the user has dragged it. Pure: positions in, positions out. A desk (with its chair) never
// leaves the work area and never overlaps another one.
import type { Pt, Slot, Zone } from './layout.js';

/** Moves of single pieces, in logical pixels from the place the layout gives them. */
export type Moves = Readonly<Record<string, readonly [dx: number, dy: number]>>;

/** Floor a workstation takes: the art without the plant leaves, plus the line of its shadow. */
const W = 40;
const H = 42;

export const deskKey = (slot: number): string => `desk${slot}`;

const overlap = (a: Pt, b: Pt): boolean => Math.abs(a.x - b.x) < W && Math.abs(a.y - b.y) < H;

/** `area` is where the top left corner of a desk may be. */
export function clampTo(area: Zone, x: number, y: number): Pt {
  return {
    x: Math.round(Math.min(area.x + area.w, Math.max(area.x, x))),
    y: Math.round(Math.min(area.y + area.h, Math.max(area.y, y))),
  };
}

/** The corner of every desk after the saved moves. Desks put away take no floor. A move that no longer fits (a smaller window) is ignored. */
export function placeDesks(
  homes: readonly Pt[],
  area: Zone,
  moves: Moves,
  away: ReadonlySet<number> = new Set(),
): Pt[] {
  const out = homes.map((h, i) => {
    const m = moves[deskKey(i)];
    return m ? clampTo(area, h.x + m[0], h.y + m[1]) : h;
  });
  // Homes never overlap each other, so sending clashing desks home always ends.
  for (let again = true; again;) {
    again = false;
    out.forEach((p, i) => {
      if (p === homes[i] || away.has(i) || !out.some((q, j) => j !== i && !away.has(j) && overlap(p, q))) return;
      out[i] = homes[i]!;
      again = true;
    });
  }
  return out;
}

export type Drop = { at: Pt } | { swap: number };

/**
 * What happens when desk `slot` is let go with its corner at (x, y): dropped on the middle of another desk the two
 * change places, otherwise it stands at the nearest free position, or null when there is none close by.
 */
export function dropDesk(slots: readonly Slot[], area: Zone, slot: number, x: number, y: number): Drop | null {
  const others = slots.filter((s) => s.index !== slot && !s.away);
  const on = others.find((s) => Math.abs(s.ox - x) < W / 2 && Math.abs(s.oy - y) < H / 2);
  if (on) return { swap: on.index };
  const want = clampTo(area, x, y);
  let best: Pt | null = null;
  let bestD = W * W;
  for (let dy = -H; dy <= H; dy++)
    for (let dx = -W; dx <= W; dx++) {
      const d = dx * dx + dy * dy;
      if (d >= bestD) continue;
      const p = clampTo(area, want.x + dx, want.y + dy);
      if (others.some((s) => overlap(p, { x: s.ox, y: s.oy }))) continue;
      best = p;
      bestD = d;
    }
  return best && { at: best };
}

/** A piece of furniture in the kitchen or the lounge: its box now, its first place, and where its corner may be. */
export interface Piece {
  box: Zone;
  home: Pt;
  range: Zone;
}
export type PieceName = 'coffee' | 'fridge' | 'table' | 'tv' | 'radio' | 'sofa' | 'plant' | 'shelf';

const boxesMeet = (a: Zone, b: Zone): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Moves the furniture. A move that would push a piece into another one is ignored, unless they already met at home. */
export function placePieces(
  homes: Readonly<Partial<Record<PieceName, { box: Zone; range: Zone }>>>,
  moves: Moves,
): Partial<Record<PieceName, Piece>> {
  const names = Object.keys(homes) as PieceName[];
  const out: Partial<Record<PieceName, Piece>> = {};
  for (const n of names) {
    const { box, range: r } = homes[n]!;
    // The first place is always allowed, also in a room too small for the piece.
    const [x, y] = [Math.min(r.x, box.x), Math.min(r.y, box.y)];
    const range = { x, y, w: Math.max(r.x + r.w, box.x) - x, h: Math.max(r.y + r.h, box.y) - y };
    const m = moves[n];
    out[n] = { box: m ? { ...box, ...clampTo(range, box.x + m[0], box.y + m[1]) } : box, home: box, range };
  }
  for (let again = true; again;) {
    again = false;
    for (const n of names) {
      const p = out[n]!;
      const home = homes[n]!.box;
      if (p.box === home) continue;
      if (!names.some((o) => o !== n && boxesMeet(p.box, out[o]!.box) && !boxesMeet(home, homes[o]!.box))) continue;
      out[n] = { ...p, box: home };
      again = true;
    }
  }
  return out;
}
