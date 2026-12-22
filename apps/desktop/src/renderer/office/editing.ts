import {
  DEFAULT_ARRANGEMENT,
  deskKey,
  dropDesk,
  type Layout,
  type OfficeArrangement,
  type Scene,
} from '@teamhouse/world';

/** A desk as the editor shows it: its box in CSS pixels of the canvas, and who sits there. */
export interface EditableDesk {
  slot: number;
  worker?: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface OfficeEditing {
  arrangement(): OfficeArrangement;
  setArrangement(value: OfficeArrangement): void;
  /** The desks on the floor. */
  desks(): EditableDesk[];
  /** Puts an empty desk away; `bringBack` returns the last one. */
  putAway(slot: number): void;
  bringBack(): void;
  awayCount(): number;
  /** The desk follows the pointer: its corner at (x, y) in CSS pixels. */
  holdDesk(slot: number, x: number, y: number): void;
  /** Lets the desk go there. Returns the desk it changed places with, 'moved', or null when it went back. */
  dropDesk(slot: number, x: number, y: number): number | 'moved' | null;
  /** Lets go without moving anything. */
  releaseDesk(): void;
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
  const sitting = (slot: number): string | undefined => scene.list().find((p) => p.slot === slot)?.agent.id;
  const awayNow = (): number[] =>
    layout()
      .slots.filter((s) => s.away)
      .map((s) => s.index);
  // Newcomers sit at a desk that is on the floor while there is one.
  scene.pickSlot = (used) =>
    layout().slots.find((s) => !arrangement.away?.includes(s.index) && !used.has(s.index))?.index;
  return {
    arrangement: () => (held ? { ...arrangement, held } : arrangement),
    setArrangement: (value) => {
      arrangement = value;
    },
    desks: () => {
      const names = new Map(
        scene
          .list()
          .filter((p) => p.leavingAt === undefined)
          .map((p) => [p.slot, p.agent.name]),
      );
      return layout()
        .slots.filter((s) => !s.away)
        .map((s) => {
          const worker = names.get(s.index);
          const box = { x: toCss(s.ox), y: toCss(s.oy), w: toCss(40), h: toCss(41) };
          return { slot: s.index, ...(worker === undefined ? {} : { worker }), ...box };
        });
    },
    awayCount: () => awayNow().length,
    putAway: (slot) => {
      if (!sitting(slot)) arrangement = { ...arrangement, away: [...(arrangement.away ?? []), slot] };
    },
    bringBack: () => {
      const last = arrangement.away?.filter((s) => awayNow().includes(s)).at(-1);
      arrangement = { ...arrangement, away: (arrangement.away ?? []).filter((s) => s !== last) };
    },
    holdDesk: (slot, x, y) => {
      held = { slot, x: toLogical(x), y: toLogical(y) };
    },
    releaseDesk: () => {
      held = undefined;
    },
    dropDesk: (slot, x, y) => {
      held = undefined;
      const L = layout();
      const s = L.slots[slot];
      const to = s && dropDesk(L.slots, L.deskArea, slot, toLogical(x), toLogical(y));
      if (!to) return null;
      if ('swap' in to) {
        // Desks look alike, so the two workers change seats and the desks keep their places.
        const [mover, other] = [sitting(slot), sitting(to.swap)];
        if (guests().has(mover ?? '') || guests().has(other ?? '')) return null;
        const ok = mover ? scene.moveSeat(mover, to.swap) : !!other && scene.moveSeat(other, slot);
        return ok ? to.swap : null;
      }
      const move = [to.at.x - s.homeX, to.at.y - s.homeY] as const;
      arrangement = { ...arrangement, moved: { ...arrangement.moved, [deskKey(slot)]: move } };
      return 'moved';
    },
    seats: () => new Map(scene.list().map((p) => [p.agent.id, p.slot])),
    restoreSeats: (seats) => {
      for (const [id, slot] of seats) scene.moveSeat(id, slot);
    },
  };
}
