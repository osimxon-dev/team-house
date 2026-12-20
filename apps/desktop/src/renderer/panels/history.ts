// History view: workers that are not running (earlier app runs, or ended in this one). The app always starts with an
// empty office. Saved Claude conversations can be reopened; any row can be removed.
import type { AgentErrorInfo, HistoryEntry } from '@teamhouse/shared';
import { providerBadge } from '../agents/providerBadge';
import { errorText } from '../ipc/errors';
import { t } from '../i18n';
import { button, el } from '../utils/dom';
import { fillEmpty } from '../utils/emptyState';
import type { PanelContext } from './context';

export interface HistoryView {
  /** Loads the list again (when the view opens, and after a worker was added or removed). */
  open(): void;
  render(): void;
}

/** "12.12.2026 14:05" (the same in every language, ICU month names are unreliable in uz): a worker may be days old, so the date is always shown. */
export function whenText(iso: string): string {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return '';
  const two = (n: number): string => String(n).padStart(2, '0');
  return `${two(at.getDate())}.${two(at.getMonth() + 1)}.${at.getFullYear()} ${two(at.getHours())}:${two(at.getMinutes())}`;
}

export function createHistoryView(ctx: PanelContext): HistoryView {
  const { title, body, bridge } = ctx;
  let entries: HistoryEntry[] | null = null;
  let loadError: AgentErrorInfo | null = null;
  const rowError = new Map<string, AgentErrorInfo>();
  const busy = new Set<string>();
  let note = '';

  function load(): void {
    void bridge.invoke('history.list', {}).then((r) => {
      if (r.ok) {
        entries = r.data;
        loadError = null;
      } else loadError = r.error;
      if (ctx.kind() === 'history') ctx.render();
    });
  }

  function act(h: HistoryEntry, kind: 'resume' | 'remove'): void {
    busy.add(h.id);
    rowError.delete(h.id);
    note = '';
    ctx.render();
    const done = (r: { ok: true } | { ok: false; error: AgentErrorInfo }): void => {
      busy.delete(h.id);
      if (r.ok) {
        entries = (entries ?? []).filter((x) => x.id !== h.id);
        note = t(kind === 'resume' ? 'history.resumed' : 'history.removed', { name: h.name });
      } else rowError.set(h.id, r.error);
      if (ctx.kind() === 'history') ctx.render();
    };
    if (kind === 'resume') void bridge.invoke('agent.resume', { sessionId: h.id }).then(done);
    else void bridge.invoke('history.remove', { sessionId: h.id }).then(done);
  }

  function render(): void {
    title.textContent = t('history.title');
    const wrap = el('div', 'panel-section history');
    wrap.append(el('p', 'muted', t('history.hint')));
    if (note) {
      const p = el('p', undefined, note);
      p.setAttribute('role', 'status');
      wrap.append(p);
    }
    if (loadError) {
      const p = el('p', 'form-error', errorText(loadError));
      p.setAttribute('role', 'alert');
      wrap.append(p);
    } else if (entries === null) wrap.append(el('p', 'muted', t('history.loading')));
    else if (entries.length === 0) {
      const p = el('p', 'muted');
      fillEmpty(p, 'history', t('history.empty'));
      wrap.append(p);
    }
    const ul = el('ul', 'plain-list');
    for (const h of entries ?? []) {
      const li = el('li', 'history-row');
      li.dataset['id'] = h.id;
      const head = el('div', 'row-head');
      head.append(el('strong', undefined, h.name), el('span', 'muted', ` · ${h.role}`), providerBadge(h.provider));
      const last = h.endedAt ?? h.startedAt;
      li.append(
        head,
        el('code', 'path', h.projectPath),
        el('p', 'muted', t('history.lastActive', { when: whenText(last) })),
      );
      const actions = el('div', 'row-actions');
      const remove = button(t('history.remove'), '', () => act(h, 'remove'));
      remove.dataset['historyRemove'] = '';
      remove.disabled = busy.has(h.id);
      actions.append(remove);
      if (h.provider === undefined || h.provider === 'claude') {
        const resume = button(t('history.resume'), 'primary', () => act(h, 'resume'));
        resume.dataset['historyResume'] = '';
        resume.disabled = busy.has(h.id);
        actions.append(resume);
      } else {
        li.append(el('p', 'muted', t('history.resumeUnavailable')));
      }
      li.append(actions);
      const err = rowError.get(h.id);
      if (err) {
        const p = el('p', 'form-error', errorText(err));
        p.setAttribute('role', 'alert');
        li.append(p);
      }
      ul.append(li);
    }
    wrap.append(ul);
    body.replaceChildren(wrap);
  }

  return {
    open() {
      entries = null;
      loadError = null;
      note = '';
      rowError.clear();
      load();
    },
    render,
  };
}
