import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { setupStopButton, STOP_CONFIRM_MS } from '../src/renderer/app/stopButton';

const on: Record<string, () => void> = {};
const btn = {
  textContent: '',
  dataset: {},
  addEventListener: (type: string, fn: () => void) => (on[type] = fn),
  removeAttribute: () => {},
} as unknown as HTMLButtonElement;
let worker = { id: 'a', name: 'Ada' };
const stop = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  worker = { id: 'a', name: 'Ada' };
  stop.mockClear();
  setupStopButton(
    btn,
    () => worker,
    stop,
    () => {},
  );
});
afterEach(() => vi.useRealTimers());

it('asks first and stops on the second press', () => {
  on['click']!();
  expect(stop).not.toHaveBeenCalled();
  expect(btn.textContent).toContain('Ada');
  on['click']!();
  expect(stop).toHaveBeenCalledExactlyOnceWith('a');
  expect(btn.textContent).toBe('Stop worker');
});

it('forgets the first press after a while, and when it loses focus', () => {
  on['click']!();
  vi.advanceTimersByTime(STOP_CONFIRM_MS);
  on['click']!();
  on['blur']!();
  on['click']!();
  expect(stop).not.toHaveBeenCalled();
});

it('never stops a worker it did not ask about', () => {
  on['click']!();
  worker = { id: 'b', name: 'Bo' };
  on['click']!();
  expect(stop).not.toHaveBeenCalled();
  expect(btn.textContent).toContain('Bo');
});
