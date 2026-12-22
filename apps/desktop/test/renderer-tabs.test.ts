import { afterEach, describe, expect, it, vi } from 'vitest';
import { setupTabs, type Tab } from '../src/renderer/app/tabs';

interface FakeTabBtn {
  dataset: Record<string, string>;
  disabled: boolean;
  attrs: Record<string, string>;
  setAttribute(k: string, v: string): void;
  addEventListener(ev: string, fn: () => void): void;
  click(): void;
}

function makeTabBtn(tab: Tab): FakeTabBtn {
  const attrs: Record<string, string> = {};
  const handlers: Array<() => void> = [];
  return {
    dataset: { tabBtn: tab },
    disabled: false,
    attrs,
    setAttribute(k: string, v: string) {
      attrs[k] = v;
    },
    addEventListener(ev: string, fn: () => void) {
      if (ev === 'click') handlers.push(fn);
    },
    click() {
      for (const fn of handlers) fn();
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('app/tabs', () => {
  it('switches tabs on click and marks the current one; no tab is ever off', () => {
    const buttons = [makeTabBtn('office'), makeTabBtn('terminal'), makeTabBtn('chat')];
    vi.stubGlobal('document', { querySelectorAll: (sel: string) => (sel === '[data-tab-btn]' ? buttons : []) });
    const app = { dataset: { tab: 'office' } } as unknown as HTMLElement;
    const tabs = setupTabs(app);
    const current = (): (string | undefined)[] => buttons.map((b) => b.attrs['aria-selected']);

    tabs.syncTabs();
    expect(current()).toEqual(['true', 'false', 'false']);
    // The Terminal tab opens without a chosen worker: it shows the workers to choose from.
    buttons[1]!.click();
    expect(app.dataset['tab']).toBe('terminal');
    expect(current()).toEqual(['false', 'true', 'false']);
    buttons[2]!.click();
    expect(app.dataset['tab']).toBe('chat');
    tabs.setTab('office');
    expect(current()).toEqual(['true', 'false', 'false']);
    expect(buttons.some((b) => b.disabled)).toBe(false);
  });
});
