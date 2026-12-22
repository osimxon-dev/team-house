// One tab bar at every width: Office | Terminal | Chat. The chosen pane fills the window; the others stay in the page.
export type Tab = 'chat' | 'office' | 'terminal';

export interface Tabs {
  setTab(tab: Tab): void;
  /** Marks the current tab. */
  syncTabs(): void;
}

/** Wires the tab buttons. Nothing is drawn until `syncTabs` or `setTab` is called. */
export function setupTabs(app: HTMLElement): Tabs {
  for (const b of Array.from(document.querySelectorAll<HTMLButtonElement>('[data-tab-btn]'))) {
    b.addEventListener('click', () => {
      // The terminal of the selected worker stays open behind the other tabs; showing it again refits it (ResizeObserver).
      setTab(b.dataset['tabBtn'] as Tab);
    });
  }
  function setTab(tab: Tab): void {
    app.dataset['tab'] = tab;
    syncTabs();
  }
  function syncTabs(): void {
    for (const b of Array.from(document.querySelectorAll<HTMLButtonElement>('[data-tab-btn]'))) {
      b.setAttribute('aria-selected', String(b.dataset['tabBtn'] === app.dataset['tab']));
    }
  }
  return { setTab, syncTabs };
}
