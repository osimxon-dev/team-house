import { describe, expect, it } from 'vitest';
import { DEFAULT_ARRANGEMENT, DESK_W, computeLayout, routeTo, type Layout } from '../src/layout.js';
import { deskKey, dropDesk, type Moves } from '../src/place.js';
import { Scene } from '../src/scene.js';
import { hitTest, layoutFor } from '../src/draw.js';

const SIZES = [
  [1440, 794],
  [1920, 974],
  [900, 600],
  [375, 610],
] as const;
const at = (w: number, h: number, moved: Moves = {}, n = 7): Layout =>
  computeLayout(w, h, n, 1, { ...DEFAULT_ARRANGEMENT, moved });
const clash = (L: Layout): boolean =>
  L.slots.some((a) =>
    L.slots.some((b) => a.index < b.index && Math.abs(a.ox - b.ox) < 40 && Math.abs(a.oy - b.oy) < 42),
  );

describe('moved desks', () => {
  it.each(SIZES)('stay inside the work area and never overlap at %ix%i', (w, h) => {
    const wild: Moves = { desk0: [900, 900], desk1: [-900, 300], desk2: [3, -2], desk3: [-49, 0], desk5: [0, -54] };
    const L = at(w, h, wild);
    expect(clash(L)).toBe(false);
    for (const s of L.slots) {
      expect(s.ox).toBeGreaterThanOrEqual(0);
      expect(s.ox + DESK_W).toBeLessThan(L.lane);
      expect(s.oy + 40).toBeLessThanOrEqual(L.band ? L.band.y : Math.max(L.lh, s.homeY + 40));
    }
  });

  it('take their seat, their route and their click area along', () => {
    const base = at(1440, 794);
    const L = at(1440, 794, { desk4: [-5, 6] });
    const [a, b] = [base.slots[4]!, L.slots[4]!];
    expect([b.ox - a.ox, b.oy - a.oy]).toEqual([-5, 6]);
    expect([b.seatX - a.seatX, b.seatY - a.seatY, b.x - a.x, b.y - a.y]).toEqual([-5, 6, -5, 6]);
    expect(routeTo(L, b).at(-1)).toEqual({ x: b.seatX, y: b.seatY });
    const scene = new Scene();
    const agent = { id: 'a', name: 'A', status: 'typing' } as never;
    scene.setAgents([agent], 0, true);
    scene.moveSeat('a', 4);
    expect(hitTest(scene, L, b.cx, b.cy)).toBe('a');
  });

  it('a layout without moves is the old one', () => {
    for (const s of at(1440, 794).slots) expect([s.ox, s.oy]).toEqual([s.homeX, s.homeY]);
  });

  it('the desk in hand follows the pointer over the others', () => {
    const base = at(1440, 794);
    const t = base.slots[1]!;
    const L = computeLayout(1440, 794, 7, 1, { ...DEFAULT_ARRANGEMENT, held: { key: 'desk0', x: t.ox - 4, y: t.oy } });
    expect(L.slots[0]!.ox).toBe(t.ox - 4);
    expect(L.slots[1]!.ox).toBe(t.ox);
    expect(L.held).toBe(0);
  });
});

describe('desks put away', () => {
  const person = (id: string) => ({ id, name: id, status: 'typing' }) as never;

  it('free their floor for other desks', () => {
    const moved: Moves = { desk0: [49, 0] };
    const blocked = computeLayout(1440, 794, 1, 1, { ...DEFAULT_ARRANGEMENT, moved });
    const free = computeLayout(1440, 794, 1, 1, { ...DEFAULT_ARRANGEMENT, moved, away: [1] });
    expect(blocked.slots[0]!.ox).toBe(blocked.slots[0]!.homeX);
    expect(free.slots[0]!.ox).toBe(free.slots[1]!.homeX);
    expect(free.slots.map((s) => s.away)).toEqual([false, true, false, false, false, false, false, false]);
    expect(dropDesk(free.slots, free.deskArea, 2, free.slots[1]!.homeX, free.slots[1]!.homeY)).toEqual({ swap: 0 });
  });

  it('come back while somebody sits there, and newcomers take a desk on the floor', () => {
    const scene = new Scene();
    const arrangement = { ...DEFAULT_ARRANGEMENT, away: [0, 1] };
    scene.pickSlot = (used) => [2, 3].find((i) => !used.has(i));
    scene.setAgents([person('a'), person('b')], 0, true);
    expect(scene.list().map((p) => p.slot)).toEqual([2, 3]);
    scene.setAgents([person('a'), person('b'), person('c')], 0, true); // no desk left: one comes back
    expect(scene.get('c')!.slot).toBe(0);
    expect(
      layoutFor(scene, 1440, 794, 1, arrangement)
        .slots.map((s) => s.away)
        .slice(0, 3),
    ).toEqual([false, true, false]);
  });
});

describe('dropDesk', () => {
  const L = at(1440, 794);
  const drop = (slot: number, x: number, y: number) => dropDesk(L.slots, L.deskArea, slot, x, y);

  it('swaps on the middle of another desk', () => {
    const t = L.slots[5]!;
    expect(drop(0, t.ox + 4, t.oy - 3)).toEqual({ swap: 5 });
  });

  it('stands at the nearest free position, which the layout then accepts', () => {
    const s = L.slots[0]!;
    const r = drop(0, s.ox + 25, s.oy + 2)!;
    expect('at' in r).toBe(true);
    if (!('at' in r)) return;
    const next = at(1440, 794, { [deskKey(0)]: [r.at.x - s.homeX, r.at.y - s.homeY] });
    expect([next.slots[0]!.ox, next.slots[0]!.oy]).toEqual([r.at.x, r.at.y]);
    expect(next.slots[0]!.ox).toBeGreaterThan(s.ox);
  });
});

describe('moved furniture', () => {
  it.each(SIZES)('stays in its room at %ix%i, and the workers use it where it stands', (w, h) => {
    const names = ['coffee', 'fridge', 'table', 'tv', 'radio', 'sofa', 'plant', 'shelf'];
    for (const [dx, dy] of [
      [500, 500],
      [-500, -500],
      [9, -6],
    ] as const) {
      const L = at(w, h, Object.fromEntries(names.map((n) => [n, [dx, dy] as const])));
      for (const [name, p] of Object.entries(L.pieces)) {
        const room = ['coffee', 'fridge', 'table'].includes(name) ? L.rooms.kitchen : L.rooms.lounge;
        if (p.box.x === p.home.x && p.box.y === p.home.y) continue;
        expect(p.box.x, name).toBeGreaterThanOrEqual(Math.min(room.x, p.home.x));
        expect(p.box.x + p.box.w, name).toBeLessThanOrEqual(Math.max(room.x + room.w, p.home.x + p.box.w));
        expect(p.box.y, name).toBeGreaterThanOrEqual(Math.min(room.y, p.home.y));
        expect(p.box.y + p.box.h, name).toBeLessThanOrEqual(Math.max(room.y + room.h, p.home.y + p.box.h));
      }
      expect(L.spots[0]!.x).toBe(L.props.coffee.x + 7);
      expect(L.spots[3]!.x).toBe(L.pieces.sofa!.box.x + 13);
    }
  });

  it('the piece in hand follows the pointer, also over another one', () => {
    const { tv, radio } = at(1440, 794).props;
    const L = computeLayout(1440, 794, 7, 1, { ...DEFAULT_ARRANGEMENT, held: { key: 'tv', x: radio.x - 9, y: 0 } });
    expect(L.props.tv).toEqual({ ...tv, x: radio.x - 9 });
  });

  it('a piece pushed into another one stays where it was', () => {
    const L = at(1440, 794);
    const far = L.props.radio.x - L.props.tv.x;
    expect(at(1440, 794, { tv: [far, 0] }).props.tv).toEqual(L.props.tv);
    expect(at(1440, 794, { tv: [-6, 0] }).props.tv.x).toBe(L.props.tv.x - 6);
  });
});
