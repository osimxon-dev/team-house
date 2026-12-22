import { describe, expect, it } from 'vitest';
import { DEFAULT_ARRANGEMENT } from '@teamhouse/world';
import { arrangementFrom } from '../src/renderer/office/arrangement';

describe('the stored office layout', () => {
  it('a layout saved by 1.0 still loads', () => {
    expect(arrangementFrom({ desks: 'aligned', rooms: 'kitchen', coffee: 'center' })).toEqual({
      desks: 'aligned',
      rooms: 'kitchen',
      coffee: 'center',
      moved: {},
    });
  });
  it('keeps moved desks and drops anything else', () => {
    const moved = { desk0: [4, -2], desk1: ['4', 0], desk2: [1e99, 1], desk3: [1], __proto__x: [1, 1], cat: [1, 1] };
    expect(arrangementFrom({ moved }).moved).toEqual({ desk0: [4, -2] });
  });
  it.each([null, 3, 'x', [], { desks: 'round', moved: 'far' }])('falls back to the default for %j', (v) => {
    expect(arrangementFrom(v)).toEqual({ ...DEFAULT_ARRANGEMENT, moved: {} });
  });
});
