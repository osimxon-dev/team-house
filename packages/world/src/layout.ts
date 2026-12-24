// One shared room, drawn on a small logical pixel grid and scaled by an integer. It is split into zones, not mirrored:
// the desk area on the left (rows are staggered), the common zone on the right (meeting table, coffee, lounge), a corridor
// between them that leads to the door. The floor always fills the canvas.
import { clampTo, deskKey, placeDesks, placePieces, type Moves, type Piece, type PieceName } from './place.js';

export const CELL_W = 46;
export const CELL_H = 50;
export const WALL_H = 40;
export const MARGIN = 4;
export const MIN_ROWS = 2;
/** Art width of one workstation. */
export const DESK_W = 40;

export interface Slot {
  index: number;
  row: number;
  col: number;
  /** Cell rectangle in logical pixels. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Where the 40x40 desk art starts. */
  ox: number;
  oy: number;
  /** Where it would start if the user had not moved the desk. */
  homeX: number;
  homeY: number;
  /** Put away by the user: not drawn, and its floor is free. */
  away: boolean;
  /** Seated feet position and the row corridor used to walk in, in logical pixels. */
  seatX: number;
  seatY: number;
  corridorY: number;
  /** Centre of the cell in CSS px (for hit testing). */
  cx: number;
  cy: number;
}

export interface Zone {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Layout {
  /** CSS size of the canvas. */
  width: number;
  height: number;
  dpr: number;
  /** Device pixels per logical pixel (integer). */
  k: number;
  lw: number;
  lh: number;
  cols: number;
  rows: number;
  slots: Slot[];
  /** Where the top left corner of a desk may be. */
  deskArea: Zone;
  /** Index of the desk in the user's hand. */
  held?: number;
  /** Right-hand common zone (meeting table, coffee, lounge), without the corridor. */
  zone: Zone;
  /** Strip under the desk rows (reading corner, lounge), or null when the rows use all the height. */
  band: Zone | null;
  /** x of the corridor between the desks and the zone; the door is at its bottom. */
  lane: number;
  door: { x: number; y: number };
  /** The common zone cut into two rooms by walls: kitchen at the top, lounge below. */
  rooms: Record<RoomName, Zone>;
  /** Wall pieces between the rooms (door gaps are the space between pieces). Nobody walks through these. */
  walls: Zone[];
  /** Middle of each door gap in the wall between the corridor and a room. */
  doors: Record<RoomName, Pt>;
  /** Where idle workers stand or sit on a break. */
  spots: Spot[];
  /** Furniture that reacts to a click, in logical pixels. */
  props: Record<PropName, Zone>;
  /** Everything in the two rooms that the user can move. */
  pieces: Partial<Record<PieceName, Piece>>;
}

export type RoomName = 'kitchen' | 'lounge';
export type PropName = 'coffee' | 'tv' | 'radio';
export interface Spot {
  room: RoomName;
  x: number;
  y: number;
  /** The way the worker faces once there. */
  dir: Dir;
  /** Seated spots (sofa, stool) draw the worker sitting. */
  sit: boolean;
}

/** Thickness of the wall between the corridor and the rooms, and depth of the wall between kitchen and lounge. */
export const WALL_T = 3;
export const PARTITION_H = 6;
/** Half the width of a door gap. */
export const DOOR_HALF = 7;

function zoneWidth(lw: number): number {
  return lw >= 300 ? 96 : lw >= 220 ? 82 : 66;
}

function fits(lw: number, lh: number, n: number): { cols: number; rows: number } | null {
  const cols = Math.floor((lw - zoneWidth(lw) - 2 * MARGIN) / CELL_W);
  if (cols < 1) return null;
  const rows = Math.max(MIN_ROWS, Math.ceil(n / cols));
  // The rows start 2 px under the wall. Without them the names of the last row were cut off at the window's edge.
  return WALL_H + 2 + rows * CELL_H <= lh ? { cols, rows } : null;
}

export interface OfficeArrangement {
  desks: 'staggered' | 'aligned';
  rooms: 'balanced' | 'kitchen' | 'lounge';
  coffee: 'left' | 'center';
  /** Pieces the user has dragged. */
  moved?: Moves;
  /** Empty desks the user has put away. One comes back while a worker needs it. */
  away?: readonly number[];
  /** What the user has in hand (`desk0`, `sofa`, ...): it follows the pointer and may cover others until it is let go. */
  held?: { key: string; x: number; y: number };
}
export const DEFAULT_ARRANGEMENT: OfficeArrangement = { desks: 'staggered', rooms: 'balanced', coffee: 'left' };

export function computeLayout(
  width: number,
  height: number,
  slotCount: number,
  dpr = 1,
  arrangement = DEFAULT_ARRANGEMENT,
): Layout {
  const devW = Math.max(1, Math.round(width * dpr));
  const devH = Math.max(1, Math.round(height * dpr));
  const n = Math.max(1, slotCount);
  let k = 1;
  let grid = { cols: 1, rows: Math.max(MIN_ROWS, n) };
  for (let c = 8; c >= 1; c--) {
    const f = fits(Math.ceil(devW / c), Math.ceil(devH / c), n);
    if (f) {
      k = c;
      grid = f;
      break;
    }
  }
  const lw = Math.ceil(devW / k);
  const lh = Math.ceil(devH / k);
  const zw = zoneWidth(lw);
  const regionW = lw - zw - 2 * MARGIN;
  const cellW = Math.max(CELL_W, Math.min(CELL_W + 10, Math.floor(regionW / grid.cols)));
  const cellH = Math.max(CELL_H, Math.min(CELL_H + 4, Math.floor((lh - WALL_H - 2) / grid.rows)));
  const zx = lw - zw;
  const bandY = WALL_H + 2 + grid.rows * cellH + 2;
  const band = lh - bandY >= 44 ? { x: MARGIN, y: bandY, w: zx - 2 * MARGIN, h: lh - bandY } : null;
  const homes: Pt[] = [];
  // Odd rows sit to the right of their cell, so neighbouring rows do not line up.
  const slack = Math.max(0, cellW - DESK_W);
  for (let i = 0; i < grid.cols * grid.rows; i++) {
    const row = Math.floor(i / grid.cols);
    homes.push({
      x:
        MARGIN +
        (i % grid.cols) * cellW +
        (arrangement.desks === 'staggered' && row % 2 === 1 ? slack : Math.floor(slack / 4)),
      y: WALL_H + 4 + row * cellH,
    });
  }
  const top = WALL_H + 4;
  // Down to the reading corner (or the window's edge), but never above the last row.
  const bottom = Math.max(top + (grid.rows - 1) * cellH, (band ? band.y : lh) - 50);
  const deskArea = { x: MARGIN, y: top, w: Math.max(0, zx - MARGIN - DESK_W - MARGIN), h: bottom - top };
  const away = new Set(arrangement.away);
  const placed = placeDesks(homes, deskArea, arrangement.moved ?? {}, away);
  const held = arrangement.held;
  const heldDesk = placed.findIndex((_, i) => held?.key === deskKey(i));
  if (held && heldDesk >= 0) placed[heldDesk] = clampTo(deskArea, held.x, held.y);
  const slots = placed.map(({ x: ox, y: oy }, i): Slot => {
    const home = homes[i]!;
    const row = Math.floor(i / grid.cols);
    // The cell moves with its desk.
    const x = MARGIN + (i % grid.cols) * cellW + ox - home.x;
    const y = WALL_H + 2 + row * cellH + oy - home.y;
    return {
      index: i,
      row,
      col: i % grid.cols,
      x,
      y,
      w: cellW,
      h: cellH,
      ox,
      oy,
      homeX: home.x,
      homeY: home.y,
      away: away.has(i),
      seatX: ox + 9,
      seatY: oy + 37,
      corridorY: oy + 41,
      cx: ((x + cellW / 2) * k) / dpr,
      cy: ((y + cellH / 2) * k) / dpr,
    };
  });
  const zone = { x: zx + 14, y: WALL_H + 2, w: zw - 14 - MARGIN, h: lh - WALL_H - 2 };
  return {
    width,
    height,
    dpr,
    k,
    lw,
    lh,
    cols: grid.cols,
    rows: grid.rows,
    slots,
    ...(heldDesk >= 0 ? { held: heldDesk } : {}),
    deskArea,
    band,
    zone,
    lane: zx + 6,
    door: { x: zx + 6, y: lh - 3 },
    ...rooms(zx, zone, lw, lh, arrangement),
  };
}

/**
 * Cuts the common zone into a kitchen (top) and a lounge (bottom). A wall runs down the right side of the corridor with
 * one door gap per room; a thicker wall separates the two rooms. Every position is derived from the zone, so it scales.
 */
function rooms(
  zx: number,
  z: Zone,
  lw: number,
  lh: number,
  arrangement: OfficeArrangement,
): Pick<Layout, 'rooms' | 'walls' | 'doors' | 'spots' | 'props' | 'pieces'> {
  const wx = zx + 11; // vertical wall, WALL_T wide, ends 0..2 px before the zone
  const share = arrangement.rooms === 'kitchen' ? 0.54 : arrangement.rooms === 'lounge' ? 0.4 : 0.46;
  const split = z.y + Math.max(30, Math.round(z.h * (z.h < 90 ? 0.46 : share)));
  const kitchen = { x: z.x, y: z.y, w: Math.max(0, z.w), h: Math.max(0, split - z.y) };
  const ly = split + PARTITION_H;
  const lounge = { x: z.x, y: ly, w: Math.max(0, z.w), h: Math.max(0, lh - ly) };
  const kd = { x: wx + 1, y: Math.max(kitchen.y + DOOR_HALF + 14, split - DOOR_HALF - 3) };
  const ld = { x: wx + 1, y: Math.min(lh - DOOR_HALF - 4, ly + DOOR_HALF + 16) };
  const walls: Zone[] = [
    { x: wx, y: WALL_H, w: WALL_T, h: kd.y - DOOR_HALF - WALL_H },
    { x: wx, y: kd.y + DOOR_HALF, w: WALL_T, h: ld.y - DOOR_HALF - (kd.y + DOOR_HALF) },
    { x: wx, y: ld.y + DOOR_HALF, w: WALL_T, h: lh - (ld.y + DOOR_HALF) },
    { x: wx + WALL_T, y: split, w: lw - wx - WALL_T, h: PARTITION_H },
  ].filter((r) => r.w > 0 && r.h > 0);
  const kx = kitchen.x,
    kw = kitchen.w;
  const right = kx + kw;
  // Kitchen: counter along the back wall (coffee machine on it, fridge at the end), a small round table in the middle.
  // Lounge: TV and radio on the wall, the sofa before them, a plant and a bookcase at the bottom.
  const lx = lounge.x,
    lw2 = lounge.w;
  const tvHome = { x: lx + Math.round(lw2 * 0.3), y: ly + 1, w: 20, h: 13 };
  /** Along the wall: only sideways. */
  const along = (box: Zone, x0: number, x1: number) => ({ box, range: { x: x0, y: box.y, w: x1 - x0 - box.w, h: 0 } });
  /** Anywhere on the floor of a room, below `top`. */
  const floor = (box: Zone, r: Zone, top: number) => ({
    box,
    range: { x: r.x, y: r.y + top, w: r.w - box.w, h: r.h - top - box.h },
  });
  const pieces = placePieces(
    {
      coffee: along(
        {
          x: kx + (arrangement.coffee === 'center' ? Math.max(3, Math.floor((kw - 18) / 2)) : 3),
          y: kitchen.y - 8,
          w: 14,
          h: 22,
        },
        kx,
        right,
      ),
      fridge: along({ x: right - 11, y: kitchen.y - 8, w: 10, h: 21 }, kx, right),
      table: floor(
        { x: kx + Math.round(kw * 0.5) - 12, y: kitchen.y + Math.round(kitchen.h * 0.6) - 2, w: 25, h: 11 },
        kitchen,
        18,
      ),
      tv: along(tvHome, lx, lx + lw2),
      radio: along({ x: Math.max(lx + lw2 - 13, tvHome.x + tvHome.w + 2), y: ly + 4, w: 10, h: 8 }, lx, lx + lw2),
      sofa: floor({ x: tvHome.x - 10, y: Math.min(lh - 8, tvHome.y + tvHome.h + 20) - 12, w: 40, h: 20 }, lounge, 14),
      plant: floor({ x: wx + WALL_T + 3, y: lh - 16, w: 9, h: 14 }, lounge, 10),
      ...(lw2 >= 40
        ? {
            shelf: floor(
              { x: Math.min(lx + lw2 - 16, wx + WALL_T + 16), y: Math.max(ly + 40, lh - 26), w: 14, h: 22 },
              lounge,
              10,
            ),
          }
        : {}),
    },
    arrangement.moved ?? {},
  );
  const { held } = arrangement;
  const inHand = pieces[held?.key as PieceName];
  if (held && inHand) inHand.box = { ...inHand.box, ...clampTo(inHand.range, held.x, held.y) };
  const at = (name: PieceName): Zone => pieces[name]!.box;
  const coffee = at('coffee'),
    tv = at('tv'),
    radio = at('radio'),
    sofa = at('sofa');
  const tableX = at('table').x + 12;
  const tableY = at('table').y + 2;
  const spots: Spot[] = [
    { room: 'kitchen', x: coffee.x + 7, y: kitchen.y + 22, dir: 'N', sit: false },
    { room: 'kitchen', x: tableX - 9, y: tableY + 3, dir: 'E', sit: true },
    { room: 'kitchen', x: Math.min(right - 6, tableX + 10), y: tableY + 3, dir: 'W', sit: true },
    { room: 'lounge', x: sofa.x + 13, y: sofa.y + 12, dir: 'N', sit: true },
    { room: 'lounge', x: sofa.x + 26, y: sofa.y + 12, dir: 'N', sit: true },
    { room: 'lounge', x: Math.min(lx + lw2 - 6, tvHome.x + 34), y: ld.y + 4, dir: 'E', sit: false },
  ];
  return {
    rooms: { kitchen, lounge },
    walls,
    doors: { kitchen: kd, lounge: ld },
    spots,
    props: { coffee, tv, radio },
    pieces,
  };
}

/** The desk a new worker should get, or undefined to take the lowest free one. */
export type PickSlot = (used: ReadonlySet<number>) => number | undefined;

/** Keeps every agent in the slot it already has; new agents take the preferred or else the lowest free one. */
export function assignSlots(
  previous: ReadonlyMap<string, number>,
  ids: readonly string[],
  prefer?: PickSlot,
): Map<string, number> {
  const next = new Map<string, number>();
  const used = new Set<number>();
  for (const id of ids) {
    const slot = previous.get(id);
    if (slot !== undefined && !used.has(slot)) {
      next.set(id, slot);
      used.add(slot);
    }
  }
  for (const id of ids) {
    if (next.has(id)) continue;
    let free = prefer?.(used) ?? 0;
    while (used.has(free)) free++;
    next.set(id, free);
    used.add(free);
  }
  return next;
}

export interface Pt {
  x: number;
  y: number;
}
export type Dir = 'N' | 'S' | 'E' | 'W';

/** Walking route from the door to a seat: up the corridor to the row, along the row corridor, then onto the seat. */
export function routeTo(L: Layout, s: Slot): Pt[] {
  return [L.door, { x: L.lane, y: s.corridorY }, { x: s.seatX, y: s.corridorY }, { x: s.seatX, y: s.seatY }];
}

/**
 * Walking route from a seat to a break spot: out of the desk row, along the corridor, through the room's door gap,
 * then straight to the spot. Only axis-aligned segments, and none of them crosses a wall piece.
 */
export function routeToSpot(L: Layout, s: Slot, spot: Spot): Pt[] {
  const d = L.doors[spot.room];
  return [
    { x: s.seatX, y: s.seatY },
    { x: s.seatX, y: s.corridorY },
    { x: L.lane, y: s.corridorY },
    { x: L.lane, y: d.y },
    { x: spot.x, y: d.y },
    { x: spot.x, y: spot.y },
  ];
}

/** From a break spot straight out of the office: through the room's door, down the corridor to the front door. */
export function routeSpotToExit(L: Layout, spot: Spot): Pt[] {
  const d = L.doors[spot.room];
  return [{ x: spot.x, y: spot.y }, { x: spot.x, y: d.y }, { x: L.lane, y: d.y }, L.door];
}

export function routeLength(r: readonly Pt[]): number {
  let d = 0;
  for (let i = 1; i < r.length; i++) d += Math.abs(r[i]!.x - r[i - 1]!.x) + Math.abs(r[i]!.y - r[i - 1]!.y);
  return d;
}

/** Position and facing after walking `dist` logical pixels along the route (clamped to the ends). */
export function walkAlong(r: readonly Pt[], dist: number): { x: number; y: number; dir: Dir; done: boolean } {
  let left = Math.max(0, dist);
  let dir: Dir = 'N';
  for (let i = 1; i < r.length; i++) {
    const a = r[i - 1]!,
      b = r[i]!;
    const len = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    if (len === 0) continue;
    dir = b.x > a.x ? 'E' : b.x < a.x ? 'W' : b.y > a.y ? 'S' : 'N';
    if (left <= len) {
      const f = left / len;
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, dir, done: false };
    }
    left -= len;
  }
  const last = r[r.length - 1]!;
  return { x: last.x, y: last.y, dir, done: true };
}
