// "Open PR" confirmation inside the Changes view: shows exactly what would be published, then asks once.
import type { AgentCommandOutput } from '@teamhouse/shared';
import { errorText } from '../ipc/errors';
import { t } from '../i18n';
import { button, el } from '../utils/dom';
import type { PanelContext } from './context';

type Preview = AgentCommandOutput<'change.prPreview'>;

export function createPrView(ctx: PanelContext) {
  const { body, bridge } = ctx;
  let session: string | null = null;
  let preview: Preview | null = null;
  let error = '';
  let url = '';
  let title = '';
  let busy = false;

  const redraw = (): void => {
    if (ctx.kind() === 'changes') ctx.render();
  };
  const close = (): void => {
    session = null;
    redraw();
  };

  function open(sessionId: string, notice = ''): void {
    session = sessionId;
    preview = null;
    error = notice;
    url = '';
    busy = false;
    redraw();
    void bridge.invoke('change.prPreview', { sessionId }).then((r) => {
      if (session !== sessionId) return;
      if (r.ok) {
        preview = r.data;
        title = r.data.commits[0]!.replace(/ \([^)]*\)$/, '');
      } else error = errorText(r.error);
      redraw();
    });
  }

  function send(): void {
    const sessionId = session;
    if (!sessionId || !preview || busy) return;
    const { review } = preview;
    busy = true;
    error = '';
    redraw();
    void bridge.invoke('change.openPr', { sessionId, title: title.trim(), review }).then((r) => {
      if (session !== sessionId) return;
      busy = false;
      if (r.ok) url = r.data.url;
      else if (r.error.reason === 'pr_preview_changed') {
        open(sessionId, errorText(r.error));
        return;
      } else error = errorText(r.error);
      redraw();
    });
  }

  function render(): void {
    const wrap = el('div', 'panel-section');
    wrap.append(el('h3', undefined, t('pr.title')));
    if (url) {
      const link = el('input');
      link.readOnly = true;
      link.value = url;
      link.setAttribute('aria-label', t('pr.done'));
      link.addEventListener('focus', () => link.select());
      wrap.append(el('p', 'notice', t('pr.done')), link);
    } else if (preview) {
      wrap.append(
        el('p', undefined, t('pr.where', preview.review)),
      );
      const list = el('ul', 'plain-list');
      for (const c of preview.commits.slice(0, 20)) list.append(el('li', undefined, c));
      if (preview.commits.length > 20) list.append(el('li', 'muted', `+${preview.commits.length - 20}`));
      wrap.append(list, el('pre', 'diff', preview.files));
      if (preview.uncommitted) wrap.append(el('p', 'warn', t('pr.uncommitted', { n: preview.uncommitted })));
      wrap.append(el('p', 'warn', t('pr.public')));
      const label = el('label', 'field');
      const input = el('input');
      input.value = title;
      input.maxLength = 200;
      input.addEventListener('input', () => {
        title = input.value;
      });
      label.append(el('span', 'field-label', t('pr.name')), input);
      wrap.append(label);
    } else if (!error) wrap.append(el('p', 'muted', t('pr.loading')));
    if (error) {
      const p = el('p', 'form-error', error);
      p.setAttribute('role', 'alert');
      wrap.append(p);
    }
    const actions = el('div', 'row-actions');
    actions.append(button(t(url ? 'panel.close' : 'changes.cancel'), '', close));
    if (preview && !url) {
      const go = button(t('pr.confirm'), 'primary', send);
      go.disabled = busy;
      actions.append(go);
    }
    wrap.append(actions);
    body.replaceChildren(wrap);
  }

  return { open, render, close: () => (session = null), active: () => session !== null };
}
