// The settings page: sections over the switches that index.html already holds, the workers' permission mode, and
// "Report a problem". Its texts come from applyLabels (the ids below).
import type { WorkerPermissionMode } from '@teamhouse/shared';
import type { Bridge } from '../ipc/bridge';
import { errorText } from '../ipc/errors';
import { t } from '../i18n';
import { $ } from '../utils/dom';

function make<K extends 'h3' | 'select' | 'label' | 'span' | 'input' | 'textarea' | 'p' | 'button' | 'div'>(
  tag: K,
  props: Record<string, unknown> = {},
): HTMLElementTagNameMap[K] {
  return Object.assign(document.createElement(tag), props);
}
const heading = (id: string): HTMLElement => make('h3', { id, className: 'settings-section' });

export function setupSettingsPage(bridge: Bridge): void {
  $('#menu-notifications').parentElement!.before(heading('settings-general'));
  const trees = $('#menu-worktrees').parentElement!;
  // Workers: how they ask for permission, then the worktree switch.
  const mode = make('select', { id: 'settings-permission' });
  for (const v of ['default', 'acceptEdits', 'plan'] as const) mode.add(new Option(v, v));
  const modeRow = make('label', { className: 'menu-model' });
  modeRow.append(make('span', { id: 'settings-permission-label' }), mode);
  trees.before(
    heading('settings-workers'),
    modeRow,
    make('span', { id: 'settings-permission-hint', className: 'menu-hint' }),
  );
  mode.addEventListener('change', () => {
    void bridge.invoke('settings.set', { permissionMode: mode.value as WorkerPermissionMode });
  });
  void bridge.invoke('settings.get', {}).then((r) => {
    if (r.ok) mode.value = r.data.permissionMode;
  });

  // Report a problem: opens a filled-in GitHub issue in the browser; the user sends it there.
  const title = make('input', { id: 'settings-report-name', maxLength: 120, type: 'text' });
  const text = make('textarea', { id: 'settings-report-text', maxLength: 2000, rows: 4 });
  const note = make('p', { id: 'settings-report-note', className: 'menu-hint' });
  const status = make('p', { className: 'menu-hint' });
  status.setAttribute('role', 'status');
  const send = make('button', { id: 'settings-report-send', type: 'button' });
  const form = make('div', { className: 'settings-report' });
  const titleLabel = make('label', { className: 'field' });
  titleLabel.append(make('span', { id: 'settings-report-name-label', className: 'field-label' }), title);
  const textLabel = make('label', { className: 'field' });
  textLabel.append(make('span', { id: 'settings-report-text-label', className: 'field-label' }), text);
  form.append(titleLabel, textLabel, note, send, status);
  $('.settings-body').append(heading('settings-report'), form);
  send.addEventListener('click', () => {
    if (!title.value.trim()) {
      title.focus();
      return;
    }
    void bridge.invoke('app.reportBug', { title: title.value, text: text.value }).then((r) => {
      status.textContent = r.ok ? t('settings.reportOpened') : errorText(r.error);
    });
  });
}
