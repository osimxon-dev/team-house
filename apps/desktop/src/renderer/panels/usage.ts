// Usage view: token usage per worker and per task, plus current limit windows. Flat lists, no nested cards.
import { t } from '../i18n';
import { el } from '../utils/dom';
import type { PanelContext } from './context';

export interface UsageView {
  render(): void;
}

export function formatTokens(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return '0';
  if (n < 1000) return String(Math.round(n));
  if (n < 1_000_000) return `${(n / 1000).toFixed(1)}k`;
  return `${(n / 1_000_000).toFixed(2)}M`;
}

function formatInOut(inputTokens: number, outputTokens: number, cacheReadTokens: number): string {
  const base = t('usage.inOut', { in: formatTokens(inputTokens), out: formatTokens(outputTokens) });
  return `${base} · ${t('usage.cacheRead', { cacheRead: formatTokens(cacheReadTokens) })}`;
}

export function createUsageView(ctx: PanelContext): UsageView {
  const { title, body, store, nameOf } = ctx;

  function render(): void {
    title.textContent = t('usage.title');
    const wrap = el('div', 'panel-section usage');
    wrap.append(el('p', 'muted', t('usage.hint')));

    const workers = store.workerUsages();
    const tasks = store.taskUsages();
    const agg = store.usage();
    const workerTotal = workers.reduce((s, w) => s + w.inputTokens + w.outputTokens, 0);
    const totalIn = workers.length > 0 ? workers.reduce((s, w) => s + w.inputTokens, 0) : agg.inputTokens;
    const totalOut = workers.length > 0 ? workers.reduce((s, w) => s + w.outputTokens, 0) : agg.outputTokens;
    const totalCacheRead = workers.reduce((s, w) => s + w.cacheReadTokens, 0);
    const totalAll = totalIn + totalOut;
    const anyUnknown = workers.some((w) => w.usageUnknown);
    const allUnknown = workers.length > 0 && workers.every((w) => w.usageUnknown);

    const summary = el('div', 'usage-summary');
    summary.append(
      el('strong', undefined, t('usage.total', { total: allUnknown ? t('usage.unknown') : formatTokens(totalAll) })),
      el('span', 'muted', allUnknown ? t('usage.unknown') : formatInOut(totalIn, totalOut, totalCacheRead)),
    );
    const lim = store.limits();
    if (lim?.fiveHour || lim?.weekly) {
      const parts: string[] = [];
      if (lim.fiveHour) parts.push(t('limit.fiveHour', { pct: Math.round(lim.fiveHour.leftPct) }));
      if (lim.weekly) parts.push(t('limit.weekly', { pct: Math.round(lim.weekly.leftPct) }));
      summary.append(el('span', 'usage-limits', parts.join(' · ')));
    }
    wrap.append(summary);

    if (workers.length === 0 && tasks.length === 0 && totalAll === 0 && !anyUnknown) {
      wrap.append(el('p', 'muted', t('usage.empty')));
      body.replaceChildren(wrap);
      return;
    }

    const wGroup = el('section', 'change-group');
    wGroup.append(el('h3', undefined, t('usage.workers')));
    if (workers.length === 0) {
      wGroup.append(el('p', 'muted', t('usage.noWorkers')));
    } else {
      const ul = el('ul', 'plain-list');
      for (const w of workers) {
        const sum = w.inputTokens + w.outputTokens;
        const pct = workerTotal > 0 ? Math.round((sum / workerTotal) * 100) : 0;
        const li = el('li', 'usage-row');
        const head = el('div', 'row-head');
        head.append(el('strong', undefined, w.name));
        if (w.role) head.append(el('span', 'muted', `· ${w.role}`));
        if (!w.active) head.append(el('span', 'muted', `(${t('usage.ended')})`));
        head.append(el('span', 'usage-total', w.usageUnknown ? t('usage.unknown') : `${formatTokens(sum)} (${pct}%)`));
        li.append(head);
        ul.append(li);
        if (w.usageUnknown) continue; // the row says so once; there is no number to split or draw
        const bar = el('div', 'usage-bar');
        const fill = el('span', 'usage-fill');
        fill.style.width = `${pct}%`;
        bar.append(fill);
        li.append(el('p', 'usage-meta muted', formatInOut(w.inputTokens, w.outputTokens, w.cacheReadTokens)), bar);
      }
      wGroup.append(ul);
    }
    wrap.append(wGroup);

    const tGroup = el('section', 'change-group');
    tGroup.append(el('h3', undefined, t('usage.tasks')));
    if (tasks.length === 0) {
      tGroup.append(el('p', 'muted', t('usage.noTasks')));
    } else {
      const ul = el('ul', 'plain-list');
      for (const task of tasks) {
        const sum = task.inputTokens + task.outputTokens;
        const li = el('li', 'usage-row');
        const head = el('div', 'row-head');
        head.append(el('strong', undefined, task.title));
        const who = task.assigneeId ? ` · ${nameOf(task.assigneeId)}` : '';
        head.append(el('span', 'muted', `${t(`task.${task.status}`)}${who}`));
        head.append(el('span', 'usage-total', formatTokens(sum)));
        const meta = el(
          'p',
          'usage-meta muted',
          formatInOut(task.inputTokens, task.outputTokens, task.cacheReadTokens),
        );
        li.append(head, meta);
        ul.append(li);
      }
      tGroup.append(ul);
    }
    wrap.append(tGroup);

    body.replaceChildren(wrap);
  }

  return { render };
}
