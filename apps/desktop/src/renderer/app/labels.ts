// Every fixed label of the page in the current language. The components relabel their own parts.
import { getLocale, t } from '../i18n';
import { $ } from '../utils/dom';

interface Relabels {
  relabel(): void;
}

export interface LabelParts {
  chat: Relabels;
  addDialog: Relabels;
  panels: Relabels;
  welcome: Relabels;
  term: Relabels;
}

/** Sets the labels, asks each component to relabel, then repaints with `paint`. */
export function applyLabels(
  demo: boolean,
  { chat, addDialog, panels, welcome, term }: LabelParts,
  paint: () => void,
): void {
  document.documentElement.lang = getLocale();
  $('#room-name').textContent = demo ? `${t('app.title')} · ${t('app.demo')}` : t('app.title');
  $('#btn-add').textContent = t('bar.add');
  $('#btn-saving').textContent = t('bar.saving');
  $('#btn-saving').title = t('menu.savingHint');
  $('[data-term-inspect]').textContent = t('inspector.open');
  $('#btn-stop').textContent = t('bar.stop');
  for (const k of ['changes', 'timeline', 'usage', 'history', 'welcome', 'doctor', 'settings', 'about'] as const)
    $(`#menu-${k}-label`).textContent = t(`menu.${k}`);
  $('#settings-title').textContent = t('menu.settings');
  for (const k of ['general', 'workers', 'report'] as const) $(`#settings-${k}`).textContent = t(`settings.${k}`);
  $('#settings-permission-label').textContent = t('settings.permission');
  $('#settings-permission-hint').textContent = t('settings.permissionHint');
  for (const m of ['default', 'acceptEdits', 'plan'] as const)
    $(`#settings-permission option[value="${m}"]`).textContent = t(`settings.permission.${m}`);
  $('#settings-report-name-label').textContent = t('settings.reportName');
  $('#settings-report-text-label').textContent = t('settings.reportText');
  $('#settings-report-note').textContent = t('settings.reportNote');
  $('#settings-report-send').textContent = t('settings.reportSend');
  $('#settings-close').setAttribute('aria-label', t('panel.close'));
  $('#btn-menu').setAttribute('aria-label', t('bar.menu'));
  $('#menu-notifications-label').textContent = t('menu.notifications');
  $('#menu-sounds-label').textContent = t('menu.sounds');
  $('#menu-limit-guard-label').textContent = t('menu.limitGuard');
  $('#menu-worktrees-label').textContent = t('menu.worktrees');
  $('#menu-worktrees-hint').textContent = t('menu.worktreesHint');
  $('#menu-saving-mode-label').textContent = t('menu.savingMode');
  $('#menu-limit-heading').textContent = t('menu.limitHeading');
  $('#menu-saving-hint').textContent = t('menu.savingHint');
  for (const k of ['coordinator', 'worker'] as const) {
    $(`#menu-model-${k}-label`).textContent = t(`menu.model.${k}`);
    $(`#menu-model-${k} option[value="default"]`).textContent = t('menu.model.default');
  }
  $('#view-office').textContent = t('tab.office');
  $('#view-terminal').textContent = t('tab.terminal');
  $('#view-chat').textContent = t('tab.chat');
  chat.relabel();
  $('#stale-note').textContent = t('conn.stale');
  // The canvas itself is hidden from screen readers: its tab says where the same is as text.
  $('#pane-office').setAttribute('aria-description', t('office.label'));
  addDialog.relabel();
  panels.relabel();
  welcome.relabel();
  term.relabel();
  paint();
}
