// A worker's face from the office (same character, hair and shirt), small enough for a list row or a chat message.
import { drawHead, lookOf, PAL } from '@teamhouse/world';

/** What is needed to draw and name a worker; workers of earlier runs come from the history. */
export interface Who {
  id: string;
  name: string;
  spriteKey?: string;
}

const SIZE = 14; // office pixels: the 8x8 head with room for hair and hats, and the shoulders under it

export function avatar(who: Who): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.className = 'avatar';
  el.width = el.height = SIZE;
  el.setAttribute('aria-hidden', 'true');
  const c = el.getContext('2d');
  if (c) {
    const look = lookOf(who);
    c.fillStyle = PAL[look.top];
    c.fillRect(2, 12, 10, 2);
    drawHead(c, look, 'none', 3, 4, 'S');
  }
  return el;
}
