// The window opens where and as large as it was last time. Pure: the saved value and the screens in, the options out.
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface WindowState extends Rect {
  maximized: boolean;
}

export const MIN_WIDTH = 375;
/** Lower than this the message box and a plan no longer fit together. */
export const MIN_HEIGHT = 600;
const FIRST = { width: 1280, height: 800 };
/** This much of the window has to be on a screen, so the title bar can still be grabbed. */
const GRIP = 100;

/** `saved` may be anything (an older version, a hand edit). The place counts only while a screen is still there. */
export function openWith(
  saved: unknown,
  screens: readonly Rect[],
): { width: number; height: number; x?: number; y?: number } {
  const s = (typeof saved === 'object' && saved !== null ? saved : {}) as Partial<Record<keyof Rect, unknown>>;
  const [x, y, w, h] = [s.x, s.y, s.width, s.height].map((v) =>
    Number.isFinite(v) ? Math.round(v as number) : undefined,
  );
  if (w === undefined || h === undefined || screens.length === 0) return FIRST;
  const fit = (size: number, min: number, side: 'width' | 'height'): number =>
    Math.max(min, Math.min(size, Math.max(...screens.map((d) => d[side]))));
  const width = fit(w, MIN_WIDTH, 'width');
  const height = fit(h, MIN_HEIGHT, 'height');
  if (x === undefined || y === undefined) return { width, height };
  const seen = screens.some(
    (d) => x + width >= d.x + GRIP && x <= d.x + d.width - GRIP && y >= d.y && y <= d.y + d.height - GRIP,
  );
  return seen ? { width, height, x, y } : { width, height };
}
