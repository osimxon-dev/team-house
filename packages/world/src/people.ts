// Characters: 8 silhouettes (hair, hat, glasses, clothes) plus role marks, in the style of the download page: a big
// round head, big eyes, a dark outline. About 2 heads tall, 4 directions, 4-frame walk.
// Everything is drawn with 1-pixel rectangles from the 32-colour palette.
import { PAL, type Col } from './palette.js';
import type { Dir } from './layout.js';

export type Ctx = CanvasRenderingContext2D;
export const px = (c: Ctx, col: Col, x: number, y: number, w = 1, h = 1): void => {
  c.fillStyle = PAL[col];
  c.fillRect(Math.round(x), Math.round(y), w, h);
};

export type HairStyle = 'short' | 'long' | 'bun' | 'curly' | 'pony' | 'crop';
export type Hat = 'none' | 'beret' | 'cap' | 'beanie';
export interface Look {
  skin: Col;
  hair: Col;
  style: HairStyle;
  hat: Hat;
  hatCol: Col;
  glasses: boolean;
  top: Col;
  pants: Col;
}

export const SPRITE_KEYS = [
  'lead',
  'worker-1',
  'worker-2',
  'worker-3',
  'worker-4',
  'worker-5',
  'worker-6',
  'worker-7',
] as const;

export const LOOKS: readonly Look[] = [
  {
    skin: 'skin1',
    hair: 'hairDk',
    style: 'short',
    hat: 'none',
    hatCol: 'red',
    glasses: true,
    top: 'white',
    pants: 'void2',
  },
  {
    skin: 'skin2',
    hair: 'hairBr',
    style: 'long',
    hat: 'beret',
    hatCol: 'red',
    glasses: false,
    top: 'blue',
    pants: 'rugA',
  },
  {
    skin: 'skin3',
    hair: 'hairDk',
    style: 'curly',
    hat: 'none',
    hatCol: 'red',
    glasses: false,
    top: 'green',
    pants: 'wallHi',
  },
  {
    skin: 'skin1',
    hair: 'hairBl',
    style: 'bun',
    hat: 'none',
    hatCol: 'red',
    glasses: true,
    top: 'orange',
    pants: 'void2',
  },
  {
    skin: 'skin2',
    hair: 'hairDk',
    style: 'short',
    hat: 'cap',
    hatCol: 'blue',
    glasses: false,
    top: 'purple',
    pants: 'wallHi',
  },
  {
    skin: 'skin1',
    hair: 'hairBr',
    style: 'pony',
    hat: 'none',
    hatCol: 'red',
    glasses: false,
    top: 'pink',
    pants: 'rugA',
  },
  {
    skin: 'skin3',
    hair: 'hairDk',
    style: 'crop',
    hat: 'beanie',
    hatCol: 'yellow',
    glasses: false,
    top: 'teal',
    pants: 'void2',
  },
  {
    skin: 'skin2',
    hair: 'hairBl',
    style: 'long',
    hat: 'none',
    hatCol: 'red',
    glasses: true,
    top: 'red',
    pants: 'wallHi',
  },
];

export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
export function lookFor(spriteKey: string): Look {
  const i = (SPRITE_KEYS as readonly string[]).indexOf(spriteKey);
  return LOOKS[i >= 0 ? i : hash(spriteKey) % LOOKS.length]!;
}

export type RoleMark = 'pointer' | 'hoodie' | 'lens' | 'none';
export function roleMark(role: string): RoleMark {
  if (role === 'coordinator') return 'pointer';
  if (role === 'frontend' || role === 'backend' || role === 'dev') return 'hoodie';
  if (role === 'reviewer' || role === 'tests') return 'lens';
  return 'none';
}

/** A rectangle with round corners: the shape of heads and hoodies. */
function blob(c: Ctx, col: Col, x: number, y: number, w: number, h: number): void {
  px(c, col, x + 2, y, w - 4, 1);
  px(c, col, x + 1, y + 1, w - 2, 1);
  px(c, col, x, y + 2, w, h - 4);
  px(c, col, x + 1, y + h - 2, w - 2, 1);
  px(c, col, x + 2, y + h - 1, w - 4, 1);
}

export const HEAD_W = 14;
export const HEAD_H = 12;

/** Head 14x12 at (x,y), with a 1 px outline around it. `dir` is the way the face points. */
export function drawHead(
  c: Ctx,
  look: Look,
  mark: RoleMark,
  x: number,
  y: number,
  dir: Dir,
  opts: { blink?: boolean } = {},
): void {
  const { skin, hair, style, hat, hatCol } = look;
  const side = dir === 'E' || dir === 'W';
  // Side views are drawn facing E and mirrored for W.
  const X = (dx: number, w = 1): number => (dir === 'W' ? x + HEAD_W - dx - w : x + dx);
  const part = (col: Col, dx: number, dy: number, w = 1, h = 1): void => px(c, col, X(dx, w), y + dy, w, h);

  blob(c, 'ink', x - 1, y - 1, HEAD_W + 2, HEAD_H + 2);
  blob(c, skin, x, y, HEAD_W, HEAD_H);
  if (dir === 'N') {
    blob(c, hair, x, y, HEAD_W, HEAD_H - 1);
  } else {
    // face
    for (const ex of side ? [9] : [3, 9]) {
      if (opts.blink) part('ink', ex, 7, 2);
      else {
        part('ink', ex, 5, 2, 3);
        part('white', ex, 5);
      }
      if (look.glasses) {
        part('ink', ex - 1, 8, 4); // the lower rim of the frame
      }
    }
    part('pink', side ? 11 : 1, 8, 2);
    if (!side) part('pink', 11, 8, 2);
    part('ink', side ? 11 : 6, 9, 2);
    // hair: the top of the head, a fringe, and the sides
    part(hair, 2, 0, 10);
    part(hair, 1, 1, 12);
    part(hair, 0, 2, 14, 1);
    if (style !== 'crop') {
      part(hair, 0, 3, side ? 10 : 14);
      part(hair, side ? 5 : 2, 4, 2);
      if (!side) part(hair, 7, 4, 3);
    }
    if (side) part(hair, 0, 3, 6, 6);
    else {
      part(hair, 0, 3, 1, 4);
      part(hair, 13, 3, 1, 4);
    }
  }

  if (style === 'long') {
    if (side) part(hair, -1, 6, 5, 8);
    else {
      part(hair, -1, 4, 2, 10);
      part(hair, 13, 4, 2, 10);
    }
  } else if (style === 'bun') {
    part('ink', side ? 1 : 4, -4, 6, 3);
    part(hair, side ? 2 : 5, -3, 4, 3);
  } else if (style === 'curly') {
    part(hair, -1, 3, 1, 3);
    if (!side) part(hair, 14, 3, 1, 3);
    for (const dx of [2, 6, 10]) part(hair, dx, -2, 3, 2);
  } else if (style === 'pony') {
    part(hair, side ? -4 : 14, 4, 3, 7);
  }

  if (hat === 'beret') {
    part(hatCol, 1, -1, 12, 3);
    part(hatCol, 3, -2, 8);
    part(hatCol, 3, -3);
  } else if (hat === 'cap') {
    part(hatCol, 2, -2, 10);
    part(hatCol, 0, -1, 14, 4);
    part('metal', side ? 7 : -1, 3, side ? 10 : 16);
    if (dir !== 'N') {
      part('yellow', side ? 9 : 6, -1, 2);
      part('yellow', side ? 8 : 5, 0, 4, 2);
    }
  } else if (hat === 'beanie') {
    part(hatCol, 2, -2, 10);
    part(hatCol, 0, -1, 14, 4);
    part('paper', 6, -4, 2, 2);
  }

  // role mark: developers wear headphones
  if (mark === 'hoodie') {
    part('ink', 1, -2, 12);
    for (const dx of side ? [3] : [-2, 13]) {
      part('ink', dx, 3, 3, 7);
      part(look.top, dx + 1, 4, 1, 5);
    }
  }
}

/** The hoodie from the shoulders down to the waist, 10x8 at (x,y), with its outline and strings. */
export function drawTorso(c: Ctx, look: Look, x: number, y: number, dir: Dir): void {
  blob(c, 'ink', x - 1, y - 1, 12, 10);
  px(c, look.top, x, y, 10, 8);
  px(c, 'ink', x, y + 7, 10, 1);
  if (dir === 'S') {
    px(c, look.top === 'white' || look.top === 'paper' ? 'metal' : 'white', x + 3, y + 1, 1, 3);
    px(c, look.top === 'white' || look.top === 'paper' ? 'metal' : 'white', x + 6, y + 1, 1, 3);
    px(c, 'ink', x + 2, y + 5, 6, 1);
  } else if (dir === 'N') px(c, 'ink', x + 3, y + 1, 4, 1);
}

export function drawCup(c: Ctx, x: number, y: number): void {
  px(c, 'white', x, y, 3, 1);
  px(c, 'orange', x, y + 1, 3, 2);
  px(c, 'wood', x, y + 3, 3, 1);
}

/** The cup a walker holds: same feet, direction and bob as drawWalker. */
export function drawHeldCup(c: Ctx, x: number, y: number, dir: Dir, frame: number): void {
  const dx = dir === 'W' ? -9 : 6;
  drawCup(c, Math.round(x) + dx, Math.round(y) - 11 + (frame % 2));
}

/** Standing / walking figure. (x,y) is the foot centre. */
export function drawWalker(
  c: Ctx,
  look: Look,
  mark: RoleMark,
  x: number,
  y: number,
  dir: Dir,
  frame: number,
  shadow = true,
): void {
  const bob = frame % 2 === 1 ? 1 : 0;
  const fx = Math.round(x),
    top = Math.round(y) - 24 + bob;
  if (shadow) for (let i = -5; i <= 5; i++) if ((i & 1) === 0) px(c, 'floorDk', fx + i, Math.round(y), 1, 1);
  const side = dir === 'E' || dir === 'W';
  const step = frame === 0 ? 1 : frame === 2 ? -1 : 0;
  // legs and shoes
  const legs = side ? [fx - 2 + step * 2, fx - 2 - step * 2] : [fx - 4, fx + 1];
  legs.forEach((lx, i) => {
    const up = !side && step !== 0 && (step > 0 ? i === 0 : i === 1) ? 1 : 0;
    px(c, 'ink', lx - 1, top + 19, 5, 6 - bob - up);
    px(c, look.pants, lx, top + 19, 3, 3 - bob - up);
    px(c, 'white', lx, top + 22 - bob - up, 3, 1);
  });
  drawTorso(c, look, fx - 5, top + 12, dir);
  // arms swing against the legs
  const arms: [number, number][] = side
    ? [[fx - 1 - step * 2, 0]]
    : [
        [fx - 7, step],
        [fx + 5, -step],
      ];
  for (const [ax, sw] of arms) {
    px(c, 'ink', ax - 1, top + 13 + sw, 4, 7);
    px(c, look.top, ax, top + 13 + sw, 2, 4);
    px(c, look.skin, ax, top + 17 + sw, 2, 2);
  }
  drawHead(c, look, mark, fx - 7, top, dir);
  if (mark === 'pointer') {
    px(c, 'woodHi', fx + (dir === 'W' ? -10 : 9), top + 8, 1, 14);
    px(c, 'red', fx + (dir === 'W' ? -10 : 9), top + 6, 1, 2);
  }
  if (mark === 'lens') {
    const lx = fx + (dir === 'W' ? -11 : 7);
    px(c, 'metal', lx, top + 14, 4, 4);
    px(c, 'sky', lx + 1, top + 15, 2, 2);
    px(c, 'woodDk', lx + (dir === 'W' ? -1 : 4), top + 18, 1, 3);
  }
}
