// A worker's face from the office (same character, hair and shirt), small enough for a list row or a chat message.
import { drawHead, lookOf, PAL } from '@teamhouse/world';

/** What is needed to draw and name a worker; workers of earlier runs come from the history. */
export interface Who {
  id: string;
  name: string;
  spriteKey?: string;
}

const SIZE = 20; // office pixels: the 14x12 head with room for hair and hats, and the shoulders under it

export function avatar(who: Who): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.className = 'avatar';
  el.width = el.height = SIZE;
  el.setAttribute('aria-hidden', 'true');
  const c = el.getContext('2d');
  if (c) {
    const look = lookOf(who);
    c.fillStyle = PAL[look.top];
    c.fillRect(4, 17, 12, 3);
    drawHead(c, look, 'none', 3, 5, 'S');
  }
  return el;
}
