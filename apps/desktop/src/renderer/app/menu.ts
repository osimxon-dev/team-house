// The ⋯ menu in the header (the views) and the settings dialog it opens (language and switches).
import type { Locale } from '../i18n';
import type { Panels } from '../panels/panels';
import { $ } from '../utils/dom';

/** Wires the menu and the settings dialog. */
export function setupMenu(
  panels: Panels,
  chooseLocale: (l: Locale) => void,
  toggleNotifications?: (enabled: boolean) => void,
  toggleSounds?: (enabled: boolean) => void,
  openWelcome?: () => void,
): void {
  $('#menu-changes').addEventListener('click', () => {
    setMenu(false);
    panels.open('changes');
  });
  $('#menu-timeline').addEventListener('click', () => {
    setMenu(false);
    panels.open('timeline');
  });
  $('#menu-usage').addEventListener('click', () => {
    setMenu(false);
    panels.open('usage');
  });
  $('#menu-history').addEventListener('click', () => {
    setMenu(false);
    panels.open('history');
  });
  $('#menu-welcome').addEventListener('click', () => {
    setMenu(false);
    openWelcome?.();
  });
  $('#menu-doctor').addEventListener('click', () => {
    setMenu(false);
    panels.open('doctor');
  });
  $('#menu-settings').addEventListener('click', () => {
    setMenu(false);
    $<HTMLDialogElement>('#settings-dialog').showModal();
  });
  const settings = $<HTMLDialogElement>('#settings-dialog');
  $('#settings-close').addEventListener('click', () => settings.close());
  settings.addEventListener('click', (e) => {
    if (e.target === settings) settings.close();
  });
  // The item that opened it is hidden again by then, so focus goes to the menu button.
  settings.addEventListener('close', () => menuBtn.focus());
  $('#menu-about').addEventListener('click', () => {
    setMenu(false);
    panels.open('about');
  });
  const menu = $('#menu');
  const menuBtn = $('#btn-menu');
  const setMenu = (open: boolean): void => {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  for (const b of Array.from(document.querySelectorAll<HTMLElement>('[data-lang]')))
    b.addEventListener('click', () => {
      chooseLocale(b.dataset['lang'] as Locale);
    });
  $<HTMLInputElement>('#menu-notifications').addEventListener('change', (e) => {
    toggleNotifications?.((e.currentTarget as HTMLInputElement).checked);
  });
  $<HTMLInputElement>('#menu-sounds').addEventListener('change', (e) => {
    toggleSounds?.((e.currentTarget as HTMLInputElement).checked);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!menu.hidden && !(e.target as HTMLElement).closest('.menu-wrap')) setMenu(false);
  });
}
