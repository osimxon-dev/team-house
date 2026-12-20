import { DEFAULT_ARRANGEMENT, type OfficeArrangement } from '@teamhouse/world';
import { t } from '../i18n';
import type { OfficeView } from './office';
import editorMarkup from './editor.html?raw';

const STORAGE_KEY = 'teamhouse.officeArrangement';
const choices = {
  desks: ['staggered', 'aligned'],
  rooms: ['balanced', 'kitchen', 'lounge'],
  coffee: ['left', 'center'],
} as const;

function arrangement(values: Partial<Record<keyof OfficeArrangement, unknown>> | null): OfficeArrangement {
  return {
    desks: choices.desks.find((v) => v === values?.desks) ?? DEFAULT_ARRANGEMENT.desks,
    rooms: choices.rooms.find((v) => v === values?.rooms) ?? DEFAULT_ARRANGEMENT.rooms,
    coffee: choices.coffee.find((v) => v === values?.coffee) ?? DEFAULT_ARRANGEMENT.coffee,
  };
}

export function setupOfficeEditor(office: OfficeView, opener: HTMLButtonElement): void {
  const dialog = document.createElement('dialog');
  dialog.id = 'office-editor';
  dialog.setAttribute('aria-labelledby', 'office-editor-title');
  dialog.innerHTML = editorMarkup;
  document.body.append(dialog);
  const form = dialog.querySelector<HTMLFormElement>('form')!;
  const select = (name: string) => form.querySelector<HTMLSelectElement>(`[name=${name}]`)!;
  const status = form.querySelector<HTMLElement>('[data-edit-status]')!;
  const move = form.querySelector<HTMLButtonElement>('[data-edit-move]')!;
  const reset = form.querySelector<HTMLButtonElement>('[data-edit-reset]')!;
  const save = form.querySelector<HTMLButtonElement>('[data-edit-save]')!;
  let current = DEFAULT_ARRANGEMENT;
  try {
    current = arrangement(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    /* Unavailable storage or an invalid older layout leaves the default layout. */
  }
  office.setArrangement(current);
  opener.textContent = t('officeEditor.open');
  dialog.querySelector('h2')!.textContent = t('officeEditor.title');
  form.querySelectorAll<HTMLElement>('[data-edit-label]').forEach((label) => {
    label.textContent = t(`officeEditor.${label.dataset['editLabel']}`);
  });
  move.textContent = t('officeEditor.move');
  reset.textContent = t('officeEditor.reset');
  save.textContent = t('officeEditor.save');
  for (const key of Object.keys(choices) as (keyof OfficeArrangement)[]) {
    select(key).replaceChildren(...choices[key].map((v) => new Option(t(`officeEditor.${key}.${v}`), v)));
  }

  const fill = (layout: OfficeArrangement): void => {
    for (const key of Object.keys(choices) as (keyof OfficeArrangement)[]) select(key).value = layout[key];
  };
  const workers = (selected = ''): void => {
    const list = office.workerSeats();
    select('worker').replaceChildren(
      ...list.map(({ id, name, slot }) => new Option(t('officeEditor.workerDesk', { name, n: slot + 1 }), id)),
    );
    if (list.some(({ id }) => id === selected)) select('worker').value = selected;
    move.disabled = !list.length || office.seatCount() < 2;
  };
  opener.addEventListener('click', () => {
    fill(current);
    workers();
    select('desk').replaceChildren(
      ...Array.from(
        { length: office.seatCount() },
        (_, slot) => new Option(t('officeEditor.deskNumber', { n: slot + 1 }), String(slot)),
      ),
    );
    status.textContent = '';
    dialog.showModal();
  });
  move.addEventListener('click', () => {
    const id = select('worker').value;
    const moved = office.moveSeat(id, Number(select('desk').value));
    workers(id);
    status.textContent = t(moved ? 'officeEditor.moved' : 'officeEditor.moveFailed');
  });
  reset.addEventListener('click', () => fill(DEFAULT_ARRANGEMENT));
  form.addEventListener('submit', (event) => {
    const next = arrangement({
      desks: select('desks').value,
      rooms: select('rooms').value,
      coffee: select('coffee').value,
    });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      event.preventDefault();
      status.textContent = t('officeEditor.saveFailed');
      return;
    }
    current = next;
    office.setArrangement(next);
  });
}
