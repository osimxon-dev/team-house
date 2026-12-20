import type { AgentCommandOutput } from '@teamhouse/shared';
import { providerBadge } from '../agents/providerBadge';
import { statusLabel, t } from '../i18n';
import { errorText } from '../ipc/errors';
import { button, el } from '../utils/dom';
import type { PanelContext } from './context';
import { formatTokens } from './usage';

type Changes = AgentCommandOutput<'change.list'>['changes'];

export function createInspectorView(ctx: PanelContext, back: () => void) {
  const { store, bridge, title, body } = ctx;
  let id = '';
  let changeVersion = -1;
  let files: Changes | undefined;
  let error = '';
  let reviewNote = '';
  let reviewing = false;

  function refresh(): void {
    const version = store.changeVersion();
    if (store.get(id) && (store.get(id)?.provider ?? 'claude') === 'claude' && changeVersion !== version) {
      changeVersion = version;
      const sessionId = id;
      void bridge.invoke('change.list', { sessionId }).then((r) => {
        if (ctx.kind() !== 'inspector' || id !== sessionId || changeVersion !== version) return;
        files = r.ok ? r.data.changes : undefined;
        error = r.ok ? '' : errorText(r.error);
        render();
      });
    }
    render();
  }

  function render(): void {
    const worker = store.get(id);
    title.textContent = worker?.name ?? t('inspector.open');
    const wrap = el('div', 'panel-section');
    if (!worker) {
      body.replaceChildren(wrap);
      return;
    }
    const summary = el('p', 'row-head');
    summary.append(providerBadge(worker.provider), el('span', 'muted', statusLabel(worker.status)));
    const usage = store.workerUsages().find((entry) => entry.sessionId === id);
    const total =
      usage && !usage.usageUnknown ? formatTokens(usage.inputTokens + usage.outputTokens) : t('usage.unknown');
    wrap.append(summary, el('code', 'path', worker.worktreePath ?? worker.projectPath));
    wrap.append(el('h3', undefined, t('inspector.tokens')), el('p', 'muted', total));

    const tasks = store.tasks().filter((task) => task.assigneeId === id);
    wrap.append(el('h3', undefined, t('inspector.tasks')));
    if (tasks.length) {
      const rows = el('ul', 'plain-list');
      rows.append(...tasks.map((task) => el('li', undefined, `${task.title} · ${t(`task.${task.status}`)}`)));
      wrap.append(rows);
    } else wrap.append(el('p', 'muted', t('inspector.noTasks')));

    wrap.append(el('h3', undefined, t('inspector.files')));
    if (files?.length) {
      const rows = el('ul', 'plain-list');
      rows.append(...files.map((file) => el('li', 'path', file.path)));
      wrap.append(rows);
    } else {
      const hint =
        (worker.provider ?? 'claude') !== 'claude'
          ? t('inspector.untrackedFiles')
          : error || t(files ? 'inspector.noFiles' : 'inspector.loadingFiles');
      wrap.append(el('p', 'muted', hint));
    }
    if (files?.length && !bridge.demo) {
      const reviewers = store
        .list()
        .filter(
          (other) =>
            other.id !== id &&
            other.projectPath === worker.projectPath &&
            other.role === 'reviewer' &&
            (other.provider ?? 'claude') === 'claude' &&
            other.status !== 'exited' &&
            other.status !== 'error',
        );
      if (reviewers.length) {
        wrap.append(el('h3', undefined, t('review.title')));
        const actions = el('div', 'row-actions');
        for (const reviewer of reviewers) {
          const request = button(t('review.ask', { name: reviewer.name }), '', () => {
            if (reviewing) return;
            const authorId = id;
            reviewing = true;
            reviewNote = '';
            render();
            void bridge.invoke('review.request', { authorId, reviewerId: reviewer.id }).then((r) => {
              reviewing = false;
              if (id === authorId) reviewNote = r.ok ? t('review.sent') : errorText(r.error);
              if (ctx.kind() === 'inspector') render();
            });
          });
          request.disabled = reviewing;
          actions.append(request);
        }
        wrap.append(actions);
      }
    }
    const status = el('p', 'muted', reviewNote);
    status.setAttribute('role', 'status');
    wrap.append(status, button(t('inspector.terminal'), '', back));
    body.replaceChildren(wrap);
  }

  return {
    select(sessionId: string) {
      id = sessionId;
      changeVersion = -1;
      files = undefined;
      error = '';
      reviewNote = '';
    },
    render: refresh,
    refresh,
  };
}
