import { describe, expect, it } from 'vitest';
import { SqliteStore } from '../src/main/store.js';
import { MIN_HEIGHT, MIN_WIDTH, openWith } from '../src/main/windowState.js';

const laptop = { x: 0, y: 0, width: 1920, height: 1080 };
const second = { x: 1920, y: 0, width: 2560, height: 1440 };

describe('openWith', () => {
  it('opens the window as it was', () => {
    const saved = { x: 2000, y: 40, width: 1500, height: 900, maximized: false };
    expect(openWith(saved, [laptop, second])).toEqual({ x: 2000, y: 40, width: 1500, height: 900 });
  });

  it('forgets a place on a screen that is gone, and keeps the size', () => {
    expect(openWith({ x: 2000, y: 40, width: 1500, height: 900 }, [laptop])).toEqual({ width: 1500, height: 900 });
    expect(openWith({ x: 10, y: -300, width: 1500, height: 900 }, [laptop])).toEqual({ width: 1500, height: 900 });
    expect(openWith({ x: -1450, y: 10, width: 1500, height: 900 }, [laptop])).toEqual({ width: 1500, height: 900 });
  });

  it('is never larger than the screens nor smaller than the page needs', () => {
    expect(openWith({ x: 0, y: 0, width: 2560, height: 1440 }, [laptop])).toMatchObject({ width: 1920, height: 1080 });
    expect(openWith({ x: 0, y: 0, width: 10, height: 10 }, [laptop])).toMatchObject({
      width: MIN_WIDTH,
      height: MIN_HEIGHT,
    });
  });

  it.each([undefined, null, 'x', 7, {}, { width: 'wide', height: 5 }, { width: NaN, height: 900 }])(
    'starts at the first size for %j',
    (saved) => {
      expect(openWith(saved, [laptop])).toEqual({ width: 1280, height: 800 });
    },
  );
});

it('the store keeps it, and it never turns up among the settings', () => {
  const store = new SqliteStore(':memory:');
  expect(store.getWindowState()).toBeUndefined();
  const state = { x: 1, y: 2, width: 900, height: 700, maximized: true };
  const before = store.getSettings();
  store.setWindowState(state);
  expect(store.getWindowState()).toEqual(state);
  expect(store.getSettings()).toEqual(before);
});
