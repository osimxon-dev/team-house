// "Edit office": the office itself becomes editable. Desks are dragged in place, the tray holds the rest, and every change
// shows at once. Nothing is kept until Save; Cancel and Escape put everything back.
import { DEFAULT_ARRANGEMENT } from '@teamhouse/world';
import { t } from '../i18n';
import { arrangementFrom, CHOICES, loadArrangement, saveArrangement, type Choice } from './arrangement';
import { createDeskLayer } from './deskLayer';
import editorMarkup from './editor.html?raw';
import type { OfficeView } from './office';

export function setupOfficeEditor(office: OfficeView, opener: HTMLButtonElement): void {
  const wrap = opener.parentElement!;
  wrap.insertAdjacentHTML('beforeend', editorMarkup);
  const part = <T extends HTMLElement>(sel: string): T => wrap.querySelector<T>(sel)!;
  const tray = part('#office-editor');
  const status = part('[data-edit-status]');
  const say = (text: string): void => {
    status.textContent = text;
  };
  const layer = createDeskLayer(office, part('[data-edit-desks]'), say);
  const text = (sel: string, key: string): void => {
    part(sel).textContent = t(`officeEditor.${key}`);
  };
  opener.textContent = t('officeEditor.open');
  text('#office-editor-title', 'title');
  text('[data-edit-hint]', 'hint');
  text('[data-edit-reset]', 'reset');
  text('[data-edit-cancel]', 'cancel');
  text('[data-edit-save]', 'save');
  office.setArrangement(loadArrangement());

  const keys = Object.keys(CHOICES) as Choice[];
  const selects = keys.map((key) => {
    const label = document.createElement('label');
    const select = document.createElement('select');
    select.name = key;
    select.append(...CHOICES[key].map((v) => new Option(t(`officeEditor.${key}.${v}`), v)));
    select.addEventListener('change', () => {
      office.setArrangement(arrangementFrom({ ...office.arrangement(), [key]: select.value }));
    });
    label.append(t(`officeEditor.${key}`), select);
    part('[data-edit-choices]').append(label);
    return select;
  });
  const fill = (): void => selects.forEach((s, i) => (s.value = office.arrangement()[keys[i]!]));

  let before = { arrangement: office.arrangement(), seats: office.seats() };
  const close = (): void => {
    layer.stop();
    tray.hidden = true;
    opener.hidden = false;
    delete wrap.dataset['editing'];
    opener.focus();
  };
  const cancel = (): void => {
    office.setArrangement(before.arrangement);
    office.restoreSeats(before.seats);
    close();
  };
  opener.addEventListener('click', () => {
    before = { arrangement: office.arrangement(), seats: office.seats() };
    fill();
    say('');
    wrap.dataset['editing'] = '';
    opener.hidden = true;
    tray.hidden = false;
    layer.start();
    selects[0]?.focus();
  });
  part('[data-edit-reset]').addEventListener('click', () => {
    office.setArrangement(DEFAULT_ARRANGEMENT);
    fill();
    say(t('officeEditor.resetDone'));
  });
  part('[data-edit-cancel]').addEventListener('click', cancel);
  part('[data-edit-save]').addEventListener('click', () => {
    if (saveArrangement(office.arrangement())) close();
    else say(t('officeEditor.saveFailed'));
  });
  wrap.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || tray.hidden) return;
    if (!layer.release()) cancel(); // Escape in the middle of a drag only lets go of the desk
  });
}
