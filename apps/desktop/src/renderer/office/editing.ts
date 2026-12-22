import {
  DEFAULT_ARRANGEMENT,
  computeLayout,
  deskKey,
  dropDesk,
  type Layout,
  type OfficeArrangement,
  type PieceName,
  type Scene,
} from '@teamhouse/world';

/** Something the editor can move: a desk (`slot`, and who sits there) or a piece of furniture. */
export interface EditableItem {
  key: string;
  slot?: number;
  worker?: string;
  /** Its box in CSS pixels of the canvas. */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface OfficeEditing {
  arrangement(): OfficeArrangement;
  setArrangement(value: OfficeArrangement): void;
  /** Everything on the floor that can be moved. */
  items(): EditableItem[];
  /** Puts an empty desk away; `bringBack` returns the last one. */
  putAway(slot: number): void;
  bringBack(): void;
  awayCount(): number;
  /** The item follows the pointer: its corner at (x, y) in CSS pixels. */
  hold(key: string, x: number, y: number): void;
  /** Lets it go there. Returns the key of the desk it changed places with, 'moved', or null when it went back. */
  drop(key: string, x: number, y: number): string | null;
  /** Lets go without moving anything. */
  release(): void;
  /** Who sits where; `restoreSeats` puts them back (Cancel). */
  seats(): ReadonlyMap<string, number>;
  restoreSeats(seats: ReadonlyMap<string, number>): void;
}

export function createOfficeEditing(
  scene: Scene,
  layout: () => Layout,
  guests: () => ReadonlySet<string>,
): OfficeEditing {
  let arrangement = DEFAULT_ARRANGEMENT;
  let held: OfficeArrangement['held'];
  const toLogical = (v: number): number => (v * layout().dpr) / layout().k;
  const toCss = (v: number): number => (v * layout().k) / layout().dpr;
  const box = (x: number, y: number, w: number, h: number): Pick<EditableItem, 'x' | 'y' | 'w' | 'h'> => ({
    x: toCss(x),
    y: toCss(y),
    w: toCss(w),
    h: toCss(h),
  });
  const sitting = (slot: number): string | undefined => scene.list().find((p) => p.slot === slot)?.agent.id;
  const awayNow = (): number[] =>
    layout()
      .slots.filter((s) => s.away)
      .map((s) => s.index);
  // Newcomers sit at a desk that is on the floor while there is one.
  scene.pickSlot = (used) =>
    layout().slots.find((s) => !arrangement.away?.includes(s.index) && !used.has(s.index))?.index;

  const move = (key: string, dx: number, dy: number): 'moved' => {
    arrangement = { ...arrangement, moved: { ...arrangement.moved, [key]: [dx, dy] } };
    return 'moved';
  };
  const dropAt = (slot: number, x: number, y: number): string | null => {
    const L = layout();
    const s = L.slots[slot];
    const to = s && dropDesk(L.slots, L.deskArea, slot, x, y);
    if (!to) return null;
    if ('at' in to) return move(deskKey(slot), to.at.x - s.homeX, to.at.y - s.homeY);
    // Desks look alike, so the two workers change seats and the desks keep their places.
    const [mover, other] = [sitting(slot), sitting(to.swap)];
    if (guests().has(mover ?? '') || guests().has(other ?? '')) return null;
    const ok = mover ? scene.moveSeat(mover, to.swap) : !!other && scene.moveSeat(other, slot);
    return ok ? deskKey(to.swap) : null;
  };
  const dropPiece = (key: PieceName, x: number, y: number): string | null => {
    const L = layout();
    const home = L.pieces[key]?.home;
    if (!home) return null;
    const before = arrangement;
    move(key, Math.round(x - home.x), Math.round(y - home.y));
    const now = computeLayout(L.width, L.height, L.slots.length, L.dpr, arrangement).pieces[key]!.box;
    const was = computeLayout(L.width, L.height, L.slots.length, L.dpr, before).pieces[key]!.box;
    if (now.x === was.x && now.y === was.y) {
      arrangement = before; // another piece is there
      return null;
    }
    return move(key, now.x - home.x, now.y - home.y);
  };

  return {
    arrangement: () => (held ? { ...arrangement, held } : arrangement),
    setArrangement: (value) => {
      arrangement = value;
    },
    items: () => {
      const L = layout();
      const names = new Map(
        scene
          .list()
          .filter((p) => p.leavingAt === undefined)
          .map((p) => [p.slot, p.agent.name]),
      );
      const desks = L.slots
        .filter((s) => !s.away)
        .map((s) => {
          const worker = names.get(s.index);
          const who = worker === undefined ? {} : { worker };
          return { key: deskKey(s.index), slot: s.index, ...who, ...box(s.ox, s.oy, 40, 41) };
        });
      const pieces = Object.entries(L.pieces).map(([key, { box: b }]) => ({ key, ...box(b.x, b.y, b.w, b.h) }));
      return [...desks, ...pieces];
    },
    awayCount: () => awayNow().length,
    putAway: (slot) => {
      if (!sitting(slot)) arrangement = { ...arrangement, away: [...(arrangement.away ?? []), slot] };
    },
    bringBack: () => {
      const last = arrangement.away?.filter((s) => awayNow().includes(s)).at(-1);
      arrangement = { ...arrangement, away: (arrangement.away ?? []).filter((s) => s !== last) };
    },
    hold: (key, x, y) => {
      held = { key, x: toLogical(x), y: toLogical(y) };
    },
    release: () => {
      held = undefined;
    },
    drop: (key, x, y) => {
      held = undefined;
      const slot = layout().slots.find((s) => deskKey(s.index) === key)?.index;
      const [lx, ly] = [toLogical(x), toLogical(y)];
      return slot === undefined ? dropPiece(key as PieceName, lx, ly) : dropAt(slot, lx, ly);
    },
    seats: () => new Map(scene.list().map((p) => [p.agent.id, p.slot])),
    restoreSeats: (seats) => {
      for (const [id, slot] of seats) scene.moveSeat(id, slot);
    },
  };
}
