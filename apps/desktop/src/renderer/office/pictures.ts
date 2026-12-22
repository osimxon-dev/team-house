// The choices of the office editor as pictures: the real office drawn small with that choice, cut to the part it changes.
import { computeLayout, OfficeRenderer, Scene } from '@teamhouse/world';
import { t } from '../i18n';
import { arrangementFrom, CHOICES, type Choice } from './arrangement';

/** Size of the small office, in its own pixels: two rows of desks beside the rooms. */
const W = 288;
const H = 160;
const CROP: Record<Choice, readonly [x: number, y: number, w: number, h: number]> = {
  desks: [0, 50, 104, 96],
  rooms: [203, 34, 85, 96],
  coffee: [217, 28, 71, 31],
};

function picture(renderer: OfficeRenderer, key: Choice, value: string): HTMLCanvasElement {
  const office = document.createElement('canvas');
  office.width = W;
  office.height = H;
  const layout = computeLayout(W, H, 1, 1, arrangementFrom({ [key]: value }));
  renderer.render(office.getContext('2d')!, new Scene(), layout, 0, {
    reducedMotion: true,
    font: 'monospace',
    atmosphere: false,
    hour: 12,
  });
  const [x, y, w, h] = CROP[key];
  const cut = document.createElement('canvas');
  cut.width = w;
  cut.height = h;
  cut.getContext('2d')!.drawImage(office, -x, -y);
  return cut;
}

export interface PictureChoice {
  el: HTMLElement;
  set(value: string): void;
  focus(): void;
}

/** One group of picture cards. They are radio buttons, so the arrow keys and screen readers work; the name is a tooltip. */
export function pictureChoice(key: Choice, onPick: (value: string) => void): PictureChoice {
  const el = document.createElement('fieldset');
  el.className = 'edit-cards';
  el.dataset['choice'] = key;
  const legend = document.createElement('legend');
  legend.className = 'sr-only';
  legend.textContent = t(`officeEditor.${key}`);
  el.append(legend);
  const renderer = new OfficeRenderer();
  const inputs = CHOICES[key].map((value) => {
    const card = document.createElement('label');
    card.title = `${t(`officeEditor.${key}`)}: ${t(`officeEditor.${key}.${value}`)}`;
    const input = document.createElement('input');
    input.type = 'radio';
    input.className = 'sr-only';
    input.name = `office-${key}`;
    input.value = value;
    input.setAttribute('aria-label', t(`officeEditor.${key}.${value}`));
    input.addEventListener('change', () => onPick(value));
    card.append(input, picture(renderer, key, value));
    el.append(card);
    return input;
  });
  return {
    el,
    set: (value) => {
      for (const i of inputs) i.checked = i.value === value;
    },
    focus: () => inputs.find((i) => i.checked)?.focus(),
  };
}
