// A worker's face from the office (the same character), small enough for a list row or a chat message.
import { drawHead, lookOf, PAL, teamOf } from '@teamhouse/world';
import { loadTeam } from '../office/assets';

/** What is needed to draw and name a worker; workers of earlier runs come from the history. */
export interface Who {
  id: string;
  name: string;
  spriteKey?: string;
  provider?: 'claude' | 'codex' | 'gemini' | 'agy';
}

const SIZE = 21; // two art pixels of the character for one canvas pixel: its head and the top of the shoulders

export function avatar(who: Who): HTMLCanvasElement {
  const el = document.createElement('canvas');
  el.className = 'avatar';
  el.width = el.height = SIZE;
  el.setAttribute('aria-hidden', 'true');
  const c = el.getContext('2d');
  if (c) {
    // Until the pictures are loaded (or if they cannot be) the head is drawn by code.
    const look = lookOf(who);
    c.fillStyle = PAL[look.top];
    c.fillRect(4, 17, 12, 3);
    drawHead(c, look, 'none', 3, 5, 'S');
    void loadTeam().then((art) => {
      if (!art) return;
      c.clearRect(0, 0, SIZE, SIZE);
      c.imageSmoothingEnabled = false;
      c.drawImage(art[teamOf(who)]!, 7, 2, 42, 42, 0, 0, SIZE, SIZE);
    });
  }
  return el;
}
