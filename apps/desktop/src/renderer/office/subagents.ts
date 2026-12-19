// Sub-agents drawn as small copies of their worker in front of its desk, after the office itself is drawn.
// At most SUBAGENTS_SHOWN stand there; the rest are a "+N" tag. Hover or click shows the description.
import {
  PAL,
  Wardrobe,
  characterFor,
  drawFrame,
  drawHead,
  drawTeam,
  drawTorso,
  lookFor,
  teamOf,
  type AssetPack,
  type Layout,
  type Scene,
  type TeamArt,
} from '@teamhouse/world';
import type { SubAgent } from '@teamhouse/shared';
import { visibleSubagents } from '../agents/subagents';

/** One thing under the pointer: a sub-agent, or the "+N" tag standing for the hidden ones. CSS pixels. */
export interface SubagentHit {
  x: number;
  y: number;
  w: number;
  h: number;
  parentId: string;
  items: readonly SubAgent[];
  more: boolean;
}

export interface PaintOptions {
  subagents: ReadonlyMap<string, readonly SubAgent[]>;
  assets: AssetPack | null;
  team: TeamArt | null;
  reducedMotion: boolean;
  font: string;
}

/** Logical pixels between two small characters, and where the first one stands (feet) relative to the desk. */
const STEP = 5;
const FIRST_X = 27; // right of the person at the desk, under the screen
const FEET_Y = 40;

/**
 * Keeps the same looks as OfficeRenderer. Its Wardrobe is private and hands out looks in the order it first meets
 * each worker (slot order, only once the art is loaded), so asking in that same order gives the same answers.
 */
export function createSubagentPainter(): {
  paint(c: CanvasRenderingContext2D, scene: Scene, L: Layout, now: number, o: PaintOptions): SubagentHit[];
} {
  const wardrobe = new Wardrobe();
  return {
    paint(c, scene, L, now, o) {
      const people = scene.list();
      if (o.assets) for (const p of people) wardrobe.get(p.agent.id, p.agent.role);
      const hits: SubagentHit[] = [];
      if (o.subagents.size === 0) return hits;
      const sk = Math.max(1, Math.round(L.k / 2)); // device pixels per art pixel: about half the worker's size
      const css = L.k / L.dpr;
      c.save();
      c.imageSmoothingEnabled = false;
      for (const p of people) {
        const list = o.subagents.get(p.agent.id);
        const s = L.slots[p.slot];
        if (!list?.length || !s || p.leavingAt !== undefined || scene.progress(p, now) < 1) continue;
        const { shown, hidden } = visibleSubagents(list);
        shown.forEach((sub, i) => {
          const fx = s.ox + FIRST_X + i * STEP;
          const fy = s.oy + FEET_Y;
          const frame = o.reducedMotion || sub.status !== 'running' ? 0 : Math.floor(now / 160 + i * 2);
          c.globalAlpha = sub.status === 'starting' ? 0.55 : 1;
          c.setTransform(sk, 0, 0, sk, Math.round(fx * L.k), Math.round(fy * L.k));
          // A sub-agent is a small copy of its own worker.
          if (o.team) drawTeam(c, o.team[teamOf(p.agent)]!, 0, 0, 0);
          else if (o.assets)
            drawFrame(c, characterFor(o.assets, wardrobe.get(p.agent.id, p.agent.role)), 'S', frame, -16, -31);
          else drawMini(c, p.agent.id, frame);
          const h = (31 * sk) / L.k; // art height in logical pixels
          hits.push({
            x: (fx - STEP / 2) * css,
            y: (fy - h) * css,
            w: STEP * css,
            h: h * css,
            parentId: p.agent.id,
            items: [sub],
            more: false,
          });
        });
        c.globalAlpha = 1;
        if (hidden.length > 0)
          hits.push(drawMore(c, L, s.ox + FIRST_X + shown.length * STEP, s.oy, hidden, o.font, p.agent.id));
      }
      c.restore();
      return hits;
    },
  };
}

/** The "+N" tag after the last small character (text at screen resolution, like the names). */
function drawMore(
  c: CanvasRenderingContext2D,
  L: Layout,
  lx: number,
  oy: number,
  hidden: readonly SubAgent[],
  font: string,
  parentId: string,
): SubagentHit {
  c.setTransform(1, 0, 0, 1, 0, 0);
  const fs = Math.max(9 * L.dpr, Math.round(L.k * 2.6));
  c.font = `${fs}px ${font}`;
  c.textBaseline = 'bottom';
  c.textAlign = 'left';
  const text = `+${hidden.length}`;
  const x = (lx - STEP / 2) * L.k;
  const y = (oy + FEET_Y) * L.k;
  c.fillStyle = PAL.ink;
  c.fillText(text, x + 1, y + 1);
  c.fillStyle = PAL.yellow;
  c.fillText(text, x, y);
  const w = c.measureText(text).width;
  return { x: x / L.dpr, y: (y - fs) / L.dpr, w: w / L.dpr, h: fs / L.dpr, parentId, items: hidden, more: true };
}

/** Without the art: a small copy of the office character in the worker's own look. Feet at (0, 0). */
function drawMini(c: CanvasRenderingContext2D, id: string, frame: number): void {
  const look = lookFor(id);
  const bob = frame % 2;
  const box = (k: keyof typeof PAL, x: number, y: number, w: number, h: number): void => {
    c.fillStyle = PAL[k];
    c.fillRect(x, y - bob, w, h);
  };
  for (const x of [-4, 1]) {
    box('ink', x - 1, -6, 5, 6);
    box(look.pants, x, -6, 3, 4);
    box('white', x, -2, 3, 1);
  }
  drawTorso(c, look, -5, -13 - bob, 'S');
  drawHead(c, look, 'none', -7, -25 - bob, 'S');
}

/** The topmost thing under a CSS-pixel point, or null. */
export function subagentAt(hits: readonly SubagentHit[], x: number, y: number): SubagentHit | null {
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i]!;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
