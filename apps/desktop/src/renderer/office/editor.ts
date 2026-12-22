// "Edit office": the office itself becomes editable. Desks are dragged in place, the tray holds the rest, and every change
// shows at once. Nothing is kept until Save; Cancel and Escape put everything back.
import { DEFAULT_ARRANGEMENT } from '@teamhouse/world';
import { t } from '../i18n';
import { arrangementFrom, CHOICES, loadArrangement, saveArrangement, type Choice } from './arrangement';
import editorMarkup from './editor.html?raw';
import { createMoveLayer } from './moveLayer';
import type { OfficeView } from './office';
import { pictureChoice } from './pictures';

export function setupOfficeEditor(office: OfficeView, opener: HTMLButtonElement): void {
  const wrap = opener.parentElement!;
  // The tray is beside the canvas box, not in it: in a small window it takes its own room (editor.css).
  wrap.insertAdjacentHTML('afterend', editorMarkup);
  const pane = wrap.parentElement!;
  const part = <T extends HTMLElement>(sel: string): T => pane.querySelector<T>(sel)!;
  const desks = document.createElement('div');
  desks.className = 'desk-layer';
  desks.hidden = true;
  wrap.append(desks);
  const tray = part('#office-editor');
  const status = part('[data-edit-status]');
  const say = (text: string): void => {
    status.textContent = text;
  };
  const back = part('[data-edit-back]');
  back.addEventListener('click', () => {
    office.bringBack();
    say(t('officeEditor.hint'));
  });
  const layer = createMoveLayer(office, desks, say, () => {
    const n = office.awayCount();
    back.hidden = n === 0;
    back.textContent = t('officeEditor.bringBack', { n });
  });
  const text = (sel: string, key: string): void => {
    part(sel).textContent = t(`officeEditor.${key}`);
  };
  opener.textContent = t('officeEditor.open');
  text('#office-editor-title', 'title');
  text('[data-edit-reset]', 'reset');
  text('[data-edit-cancel]', 'cancel');
  text('[data-edit-save]', 'save');
  office.setArrangement(loadArrangement());
  // Where the tray takes its own room, the office keeps its size and scrolls: moves belong to that size.
  new ResizeObserver(() => wrap.style.setProperty('--tray', `${tray.offsetHeight}px`)).observe(tray);

  const keys = Object.keys(CHOICES) as Choice[];
  const groups = keys.map((key) =>
    pictureChoice(key, (value) => office.setArrangement(arrangementFrom({ ...office.arrangement(), [key]: value }))),
  );
  part('[data-edit-choices]').append(...groups.map((g) => g.el));
  const fill = (): void => groups.forEach((g, i) => g.set(office.arrangement()[keys[i]!]));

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
    say(t('officeEditor.hint'));
    wrap.dataset['editing'] = '';
    opener.hidden = true;
    tray.hidden = false;
    layer.start();
    groups[0]?.focus();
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
  pane.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || tray.hidden) return;
    if (!layer.release()) cancel(); // Escape in the middle of a drag only lets go of the desk
  });
}
