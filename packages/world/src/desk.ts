// One workstation in local 40x40 coordinates: the person behind the desk, facing us, and the screen beside them.
import { behaviorFor, monitorOn } from './behavior.js';
import { drawFrame, type Character } from './sprites.js';
import { drawTeam, TEAM_TONE, type TeamName } from './team.js';
import { px, hash, drawHead, drawTorso, type Ctx, type Look, type RoleMark } from './people.js';
import type { AgentSession } from '@teamhouse/shared';
import { PAL, type Col } from './palette.js';

const CODE: Col[] = ['green', 'teal', 'yellow', 'pink', 'sky', 'orange'];

function screen(c: Ctx, status: string | undefined, now: number, still: boolean, seed: number): void {
  const x = 23,
    y = 12,
    w = 11,
    h = 10;
  const t = still ? 0 : Math.floor(now / 260);
  const line = (row: number, len: number, col: Col): void => px(c, col, x + 1, y + 1 + row * 2, len, 1);
  switch (status) {
    case 'typing': {
      px(c, 'ink', x, y, w, h);
      for (let r = 0; r < 4; r++) {
        const k = hash(`${seed}:${r + t}`);
        line(r, 2 + (k % 7), CODE[k % CODE.length]!);
      }
      px(c, 'white', x + 1 + (hash(`${seed}:${3 + t}`) % 7) + 2, y + 7, still || t % 2 ? 1 : 0, 1);
      break;
    }
    case 'running': {
      px(c, 'ink', x, y, w, h);
      px(c, 'green', x + 1, y + 1, 1, 1);
      px(c, 'green', x + 2, y + 2, 1, 1);
      px(c, 'green', x + 1, y + 3, 1, 1);
      for (let r = 0; r < 3; r++) {
        const k = hash(`${seed}:r${r + t}`);
        px(c, r === 1 ? 'white' : 'green', x + 4, y + 1 + r * 2 + 1, 2 + (k % 5), 1);
      }
      px(c, 'green', x + 1, y + 8, t % 2 === 0 ? 2 : 0, 1);
      break;
    }
    case 'reading': {
      px(c, 'paper', x, y, w, h);
      for (let r = 0; r < 4; r++) {
        const k = hash(`${seed}:p${(r + t) % 8}`);
        px(c, 'metal', x + 1, y + 1 + r * 2, 4 + (k % 5), 1);
      }
      px(c, 'wallHi', x + w - 1, y + (t % 8), 1, 2);
      break;
    }
    case 'thinking': {
      px(c, 'ink', x, y, w, h);
      for (let i = 0; i < 3; i++) if (still || (t + i) % 3 !== 0) px(c, 'teal', x + 2 + i * 3, y + 4, 2, 2);
      break;
    }
    case 'waiting_permission': {
      px(c, 'ink', x, y, w, h);
      px(c, 'paper', x + 1, y + 2, 9, 6);
      px(c, 'red', x + 1, y + 2, 9, 1);
      px(c, 'ink', x + 2, y + 4, 6, 1);
      px(c, 'green', x + 2, y + 6, 3, 1);
      px(c, 'red', x + 6, y + 6, 3, 1);
      break;
    }
    case 'waiting_input': {
      px(c, 'ink', x, y, w, h);
      px(c, 'yellow', x + 4, y + 2, 3, 1);
      px(c, 'yellow', x + 6, y + 3, 1, 2);
      px(c, 'yellow', x + 5, y + 5, 1, 1);
      px(c, 'yellow', x + 5, y + 7, 1, 1);
      break;
    }
    case 'error': {
      px(c, 'ink', x, y, w, h);
      for (let i = 0; i < 6; i++) {
        px(c, 'red', x + 2 + i, y + 2 + i);
        px(c, 'red', x + 7 - i, y + 2 + i);
      }
      break;
    }
    case 'starting':
    case 'idle': {
      // Monitor off: a dead dark glass and a dim standby light.
      px(c, 'ink', x, y, w, h);
      px(c, 'void2', x + 1, y + 1, 2, 1);
      px(c, 'wallHi', x + w - 2, y + h - 2);
      break;
    }
    default: {
      px(c, 'ink', x, y, w, h);
      px(c, 'wallLo', x + 1, y + 1, 3, 1);
    }
  }
}

export interface DeskArgs {
  agent?: AgentSession;
  look?: Look;
  /** Layered sprite character. When present it replaces the code-drawn person. */
  character?: Character;
  /** One of our own five, as a picture. It goes before the sprite pack and the code-drawn person. */
  team?: { name: TeamName; img: CanvasImageSource };
  mark?: RoleMark;
  seated: boolean;
  now: number;
  still: boolean;
  /** Pose fields derived from the real status. */
}

export function drawDesk(c: Ctx, a: DeskArgs): void {
  const { agent, look, character, team, mark = 'none', seated, now, still } = a;
  const status = agent?.status;
  const seed = agent ? hash(agent.id) : 1;
  const beh = status ? behaviorFor(status) : undefined;
  const lit = status !== undefined && monitorOn(status);
  const tone = (team && TEAM_TONE[team.name]) || {
    skin: character?.skin ?? (look ? PAL[look.skin] : '#c98f64'),
    sleeve: character?.sleeve ?? (look ? PAL[look.top] : '#888'),
    pants: character?.pants ?? (look ? PAL[look.pants] : '#333'),
  };
  const fill = (css: string, x: number, y: number, w = 1, h = 1): void => {
    c.fillStyle = css;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  // shadow on the floor, to the lower right
  for (let x = 14; x < 41; x++) if ((x & 1) === 0) px(c, 'floorDk', x, 39);
  for (let x = 15; x < 40; x++) if ((x & 1) === 1) px(c, 'floorDk', x, 40);
  // the back of the chair, behind the person
  px(c, 'ink', 6, 17, 12, 1);
  px(c, 'ink', 4, 18, 16, 11);
  px(c, 'void2', 6, 18, 12, 10);
  px(c, 'void2', 5, 19, 14, 9);
  px(c, 'metal', 7, 19, 10, 1);

  // timing for poses
  const breathe = still ? 0 : now % 2200 < 1100 ? 0 : 1;
  const stretchT = still ? 99999 : (now + (seed % 9000)) % 9000;
  const stretching = status === 'idle' && stretchT < 1500;
  const wave = still ? 0 : Math.floor(now / 380) % 2;
  const typeFrame = still ? 0 : Math.floor(now / (status === 'running' ? 110 : 170)) % 2;

  if (seated && agent && look) {
    let hy = 0;
    if (status === 'reading') hy = 1;
    else if (status === 'error') hy = 3;
    else if (status === 'idle' || status === 'starting') hy = stretching ? -1 : breathe;
    else if (status === 'thinking') hy = -1;
    if (team) {
      const blink = !still && (status === 'idle' ? !stretching && breathe === 1 : (now + (seed % 4000)) % 4000 < 150);
      drawTeam(c, team.img, blink || status === 'error' ? 1 : 0, 12, 34 + hy);
    } else if (character) {
      fill(tone.pants, 6, 28, 11, 3);
      fill(tone.pants, 14, 31, 3, 6);
      px(c, 'ink', 13, 37, 5, 2);
      // Layered sprite: torso (rows 17-26) stays put, head (rows 0-16) follows the pose offsets. Frames 0/2 swing the arm while typing.
      const f = still ? 0 : status === 'typing' || status === 'running' ? typeFrame * 2 : 0;
      drawFrame(c, character, 'E', f, -7, 5, 17, 10);
      drawFrame(c, character, 'E', f, -7, 5 + hy, 0, 17);
    } else {
      drawTorso(c, look, 7, 20, 'S');
      const blink = !still && (status === 'idle' ? !stretching && breathe === 1 : (now + (seed % 4000)) % 4000 < 150);
      drawHead(c, look, mark, 5, 7 + hy, 'S', { blink: blink || status === 'error' });
    }
    if (mark === 'pointer') {
      px(c, 'woodHi', 1, 12, 1, 16);
      px(c, 'red', 1, 10, 1, 2);
    } // pointer leaning on the chair
  }

  // desk
  px(c, 'ink', 0, 26, 38, 11);
  px(c, 'woodHi', 1, 27, 36, 1);
  px(c, 'wood', 1, 28, 36, 3);
  px(c, 'woodDk', 1, 31, 36, 5);
  px(c, 'wood', 1, 31, 36, 1);
  px(c, 'metal', 27, 33, 3, 1);
  px(c, 'woodDk', 2, 36, 3, 3);
  px(c, 'woodDk', 33, 36, 3, 3);
  // the house on the front of the desk, as on the download page
  px(c, 'yellow', 12, 32, 2, 1);
  px(c, 'yellow', 11, 33, 4, 2);
  // monitor and keyboard
  px(c, 'metal', 27, 26, 6, 1);
  px(c, 'metal', 29, 24, 2, 2);
  px(c, 'ink', 22, 11, 13, 13);
  px(c, 'wallHi', 22, 11, 13, 1);
  screen(c, status, now, still, seed);
  if (lit) for (let x = 23; x < 34; x += 2) px(c, status === 'error' ? 'red' : 'teal', x, 27); // monitor light on the desk
  px(c, 'void2', 8, 27, 9, 2);
  for (let x = 9; x < 17; x += 2) px(c, 'metal', x, 27);
  // desk objects: notebook, mug
  px(c, 'paper', 30, 29, 5, 2);
  px(c, 'red', 30, 29, 1, 2);
  px(c, 'white', 36, 24, 2, 3);
  px(c, 'wood', 36, 24, 2, 1);
  if (!still && lit) px(c, 'sky', 36, 22 - (Math.floor(now / 500) % 2));
  // floor plant beside the desk
  px(c, 'woodDk', 37, 34, 4, 5);
  px(c, 'wood', 37, 34, 4, 1);
  px(c, 'green', 36, 29, 3, 5);
  px(c, 'teal', 39, 27, 2, 7);
  px(c, 'green', 38, 30, 2, 4);

  if (seated && agent && look && beh) {
    // arms and hands, drawn after the desk so they rest on it
    const sleeve = tone.sleeve;
    const arm = (css: string, x: number, y: number, w: number, h: number): void => {
      fill(PAL.ink, x - 1, y - 1, w + 2, h + 2);
      fill(css, x, y, w, h);
    };
    const hand = (x: number, y: number): void => arm(tone.skin, x, y, 3, 2);
    const rest = (left: boolean, dy = 0): void => {
      arm(sleeve, left ? 5 : 17, 21, 2, 4);
      hand(left ? 7 : 14, 25 + dy);
    };
    if (status === 'waiting_permission') {
      rest(true);
      arm(sleeve, 18, 18, 3, 4);
      arm(sleeve, 20, 12 + wave, 2, 7);
      hand(19 + wave, 9 + wave);
    } else if (status === 'thinking' || status === 'waiting_input') {
      rest(true);
      arm(sleeve, 17, 22, 3, 4);
      arm(sleeve, 16, 21, 2, 3);
      hand(14, 18);
    } else if (stretching) {
      for (const left of [true, false]) {
        arm(sleeve, left ? 3 : 19, 12, 2, 10);
        hand(left ? 2 : 19, 9);
      }
    } else {
      const busy = status === 'typing' || status === 'running';
      rest(true, busy && typeFrame === 0 ? 1 : 0);
      rest(false, busy && typeFrame === 1 ? 1 : 0);
    }
    if (mark === 'lens' && (status === 'reading' || status === 'thinking' || status === 'idle')) {
      px(c, 'woodDk', 21, 20, 1, 5);
      px(c, 'metal', 19, 16, 4, 4);
      px(c, 'sky', 20, 17, 2, 2);
    }
  }
}
