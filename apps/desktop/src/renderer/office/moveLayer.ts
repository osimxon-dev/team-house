// The handles over the desks and the furniture while the office is being edited: one button each, dragged with the pointer or moved with
// the arrow keys. The layer covers the canvas, so a drag never opens a worker's card.
import { t } from '../i18n';
import type { EditableItem } from './editing';
import type { OfficeView } from './office';

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export interface MoveLayer {
  start(): void;
  stop(): void;
  /** Lets go of what is in hand. Returns whether there was one. */
  release(): boolean;
}

export function createMoveLayer(
  office: OfficeView,
  layer: HTMLElement,
  say: (text: string) => void,
  onSync: () => void,
): MoveLayer {
  let raf = 0;
  const handles = new Map<string, { move: HTMLButtonElement; away: HTMLButtonElement }>();
  let drag: { key: string; x: number; y: number; box: EditableItem; moved: boolean } | null = null;
  const itemAt = (key: string): EditableItem | undefined => office.items().find((d) => d.key === key);
  const nameOf = (d: EditableItem): string =>
    d.slot === undefined
      ? t(`officeEditor.piece.${d.key}`)
      : (d.worker ?? t('officeEditor.emptyDesk', { n: d.slot + 1 }));

  const drop = (key: string, x: number, y: number): string | null => {
    const names = new Map(office.items().map((d) => [d.key, nameOf(d)])); // read before the drop: afterwards the workers have changed places
    const who = names.get(key)!;
    const result = office.drop(key, x, y);
    if (result && result !== 'moved') say(t('officeEditor.swapped', { a: who, b: names.get(result)! }));
    else say(t(result ? 'officeEditor.moved' : 'officeEditor.noRoom', { name: who }));
    return result;
  };
  const release = (): boolean => {
    const had = drag !== null;
    drag = null;
    office.release();
    return had;
  };

  /** One press moves the desk a little; against a neighbour the two change places. */
  const nudge = (key: string, [dx, dy]: readonly [number, number]): void => {
    const d = itemAt(key);
    if (!d) return;
    const step = office.items()[0]!.w / 10;
    if (office.drop(key, d.x + dx * step, d.y + dy * step)) return say(t('officeEditor.moved', { name: nameOf(d) }));
    const ahead = (o: EditableItem): number => (o.x - d.x) * dx + (o.y - d.y) * dy;
    const aside = (o: EditableItem): number => Math.abs((o.x - d.x) * dy) + Math.abs((o.y - d.y) * dx);
    const next = office
      .items()
      .filter((o) => d.slot !== undefined && o.slot !== undefined && ahead(o) > d.w / 2 && aside(o) < d.w)
      .sort((a, b) => ahead(a) - ahead(b))[0];
    const landed = next ? drop(key, next.x, next.y) : null;
    if (landed && landed !== 'moved') handles.get(landed)?.move.focus();
    else if (!next) say(t('officeEditor.noRoom', { name: nameOf(d) }));
  };

  const handle = (key: string): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'desk-handle';
    b.addEventListener('pointerdown', (e) => {
      const box = itemAt(key);
      if (e.button !== 0 || !box) return;
      b.setPointerCapture(e.pointerId);
      drag = { key, x: e.clientX, y: e.clientY, box, moved: false };
    });
    b.addEventListener('pointermove', (e) => {
      if (drag?.key !== key) return;
      const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
      if (!drag.moved && Math.hypot(dx, dy) < 4) return; // a click with a shaky hand
      drag.moved = true;
      office.hold(key, drag.box.x + dx, drag.box.y + dy);
    });
    b.addEventListener('pointerup', (e) => {
      if (drag?.key !== key) return;
      const { box, moved, x, y } = drag;
      drag = null;
      if (moved) drop(key, box.x + e.clientX - x, box.y + e.clientY - y);
    });
    b.addEventListener('pointercancel', release);
    b.addEventListener('keydown', (e) => {
      const way = ARROWS[e.key];
      if (!way || drag) return;
      e.preventDefault();
      nudge(key, way);
    });
    return b;
  };

  /** The x on an empty desk: puts it away. */
  const putAway = (slot: number): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'desk-away';
    b.textContent = '×';
    b.addEventListener('click', () => {
      const name = t('officeEditor.emptyDesk', { n: slot + 1 });
      office.putAway(slot);
      say(t('officeEditor.putAwayDone', { name }));
      handles.get(office.items()[0]!.key)?.move.focus();
    });
    return b;
  };

  const place = (el: HTMLElement, label: string, box: Record<string, number>): void => {
    if (el.getAttribute('aria-label') !== label) el.setAttribute('aria-label', label);
    for (const [k, v] of Object.entries(box)) el.style.setProperty(k, `${v}px`);
  };
  const sync = (): void => {
    const items = office.items();
    const desks = items.filter((d) => d.slot !== undefined).length;
    for (const [key, h] of handles) {
      if (items.some((d) => d.key === key)) continue;
      h.move.remove();
      h.away.remove();
      handles.delete(key);
    }
    for (const d of items) {
      let h = handles.get(d.key);
      if (!h) {
        h = { move: handle(d.key), away: putAway(d.slot ?? -1) };
        handles.set(d.key, h);
        layer.append(h.move, h.away);
      }
      place(h.move, t('officeEditor.handle', { name: nameOf(d) }), { left: d.x, top: d.y, width: d.w, height: d.h });
      h.move.dataset['held'] = String(drag?.key === d.key && drag.moved);
      h.away.hidden = d.slot === undefined || d.worker !== undefined || desks < 2 || drag?.moved === true;
      place(h.away, t('officeEditor.putAway', { name: nameOf(d) }), { left: d.x + d.w - 30, top: d.y + 2 });
    }
    onSync();
    raf = requestAnimationFrame(sync);
  };
  return {
    start: () => {
      layer.hidden = false;
      sync();
    },
    stop: () => {
      cancelAnimationFrame(raf);
      release();
      layer.hidden = true;
      layer.replaceChildren();
      handles.clear();
    },
    release,
  };
}
