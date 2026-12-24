import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyLabels } from '../src/renderer/app/labels';
import { DICTS } from '../src/renderer/i18n';

interface FakeEl {
  textContent: string | null;
  attrs: Record<string, string>;
  dataset: Record<string, string>;
  setAttribute(k: string, v: string): void;
}

function makeFakeEl(dataset: Record<string, string> = {}): FakeEl {
  const attrs: Record<string, string> = {};
  return {
    textContent: null,
    attrs,
    dataset,
    setAttribute(k: string, v: string) {
      attrs[k] = v;
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('app/labels', () => {
  it('applies all localized labels, sets lang and aria attributes, relabels parts, and paints', () => {
    const ids = [
      '#room-name',
      '#btn-add',
      '#btn-saving',
      '#btn-stop',
      '[data-term-inspect]',
      '#menu-changes-label',
      '#menu-timeline-label',
      '#menu-usage-label',
      '#menu-history-label',
      '#menu-welcome-label',
      '#menu-doctor-label',
      '#menu-about-label',
      '#menu-settings-label',
      '#menu-worktrees-label',
      '#menu-worktrees-hint',
      '#settings-title',
      '#settings-close',
      '#settings-general',
      '#settings-workers',
      '#settings-report',
      '#settings-permission-label',
      '#settings-permission-hint',
      '#settings-permission option[value="default"]',
      '#settings-permission option[value="acceptEdits"]',
      '#settings-permission option[value="plan"]',
      '#settings-report-name-label',
      '#settings-report-text-label',
      '#settings-report-note',
      '#settings-report-send',
      '#btn-menu',
      '#menu-notifications-label',
      '#menu-sounds-label',
      '#menu-limit-guard-label',
      '#menu-saving-mode-label',
      '#menu-limit-heading',
      '#menu-saving-hint',
      '#menu-model-coordinator-label',
      '#menu-model-worker-label',
      '#menu-model-coordinator option[value="default"]',
      '#menu-model-worker option[value="default"]',
      '#view-office',
      '#view-terminal',
      '#view-chat',
      '#stale-note',
      '#pane-office',
    ];
    const elements = new Map(ids.map((id) => [id, makeFakeEl()]));
    const docEl = { lang: '' };

    vi.stubGlobal('document', {
      documentElement: docEl,
      querySelector: (sel: string) => elements.get(sel) ?? null,
      querySelectorAll: () => [],
    });

    const parts = {
      chat: { relabel: vi.fn() },
      addDialog: { relabel: vi.fn() },
      panels: { relabel: vi.fn() },
      welcome: { relabel: vi.fn() },
      term: { relabel: vi.fn() },
    };
    const paint = vi.fn();

    applyLabels(true, parts, paint);

    expect(docEl.lang).toBe('en');
    expect(elements.get('#room-name')!.textContent).toBe(`${DICTS.en['app.title']} · ${DICTS.en['app.demo']}`);
    expect(elements.get('#btn-add')!.textContent).toBe(DICTS.en['bar.add']);
    expect(elements.get('[data-term-inspect]')!.textContent).toBe(DICTS.en['inspector.open']);
    expect(elements.get('#btn-menu')!.attrs['aria-label']).toBe(DICTS.en['bar.menu']);
    expect(elements.get('#pane-office')!.attrs['aria-description']).toBe(DICTS.en['office.label']);

    for (const part of Object.values(parts)) expect(part.relabel).toHaveBeenCalledTimes(1);
    expect(paint).toHaveBeenCalledTimes(1);

    applyLabels(false, parts, paint);
    expect(elements.get('#room-name')!.textContent).toBe(DICTS.en['app.title']);
  });
});
