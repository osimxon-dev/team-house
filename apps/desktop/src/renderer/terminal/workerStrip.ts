// The row of workers over the terminal: one press opens that worker's terminal. Without a chosen worker a line below
// says what to do.
import type { AgentSession } from '@teamhouse/shared';
import { avatar } from '../agents/avatar';
import { statusBadge } from '../agents/statusBadge';
import { statusLabel, t } from '../i18n';
import { el } from '../utils/dom';
import { fillEmpty } from '../utils/emptyState';

export interface WorkerStrip {
  render(agents: readonly AgentSession[], selectedId: string | null): void;
}

export function createWorkerStrip(strip: HTMLElement, open: (id: string) => void): WorkerStrip {
  const rows = new Map<string, { button: HTMLButtonElement; shown: string }>();
  const empty = el('p');
  empty.id = 'terminal-empty';
  strip.after(empty);
  let emptyText = '';
  return {
    render(agents, selectedId) {
      strip.setAttribute('aria-label', t('terminal.workers'));
      strip.hidden = agents.length === 0;
      for (const [id, { button }] of rows) {
        if (agents.some((a) => a.id === id)) continue;
        button.remove();
        rows.delete(id);
      }
      for (const a of agents) {
        let row = rows.get(a.id);
        if (!row) {
          const button = el('button', 'worker-tab');
          button.type = 'button';
          button.addEventListener('click', () => open(a.id));
          strip.append(button);
          row = { button, shown: '' };
          rows.set(a.id, row);
        }
        row.button.setAttribute('aria-pressed', String(a.id === selectedId));
        const shown = `${a.name}\n${a.status}`;
        if (row.shown === shown) continue; // keeps the pictures, and the focus, while others change
        row.shown = shown;
        row.button.title = statusLabel(a.status);
        row.button.replaceChildren(avatar(a), el('span', undefined, a.name), statusBadge(a.status));
      }
      empty.hidden = selectedId !== null;
      const text = t(agents.length ? 'terminal.choose' : 'terminal.empty');
      if (!empty.hidden && text !== emptyText) fillEmpty(empty, 'office', text);
      emptyText = text;
    },
  };
}
