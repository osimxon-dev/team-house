// The handles over the desks while the office is being edited: one button per desk, dragged with the pointer or moved with
// the arrow keys. The layer covers the canvas, so a drag never opens a worker's card.
import { t } from '../i18n';
import type { EditableDesk } from './editing';
import type { OfficeView } from './office';

const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export interface DeskLayer {
  start(): void;
  stop(): void;
  /** Lets go of the desk in hand. Returns whether there was one. */
  release(): boolean;
}

export function createDeskLayer(
  office: OfficeView,
  layer: HTMLElement,
  say: (text: string) => void,
  onSync: () => void,
): DeskLayer {
  let raf = 0;
  const handles = new Map<number, { move: HTMLButtonElement; away: HTMLButtonElement }>();
  let drag: { slot: number; x: number; y: number; box: EditableDesk; moved: boolean } | null = null;
  const deskAt = (slot: number): EditableDesk | undefined => office.desks().find((d) => d.slot === slot);
  const nameOf = (d?: EditableDesk): string => d?.worker ?? t('officeEditor.emptyDesk', { n: (d?.slot ?? 0) + 1 });

  const drop = (slot: number, x: number, y: number): number | 'moved' | null => {
    const names = new Map(office.desks().map((d) => [d.slot, nameOf(d)])); // read before the drop: afterwards the workers have changed places
    const who = names.get(slot)!;
    const result = office.dropDesk(slot, x, y);
    if (typeof result === 'number') say(t('officeEditor.swapped', { a: who, b: names.get(result)! }));
    else say(t(result ? 'officeEditor.moved' : 'officeEditor.noRoom', { name: who }));
    return result;
  };
  const release = (): boolean => {
    const had = drag !== null;
    drag = null;
    office.releaseDesk();
    return had;
  };

  /** One press moves the desk a little; against a neighbour the two change places. */
  const nudge = (slot: number, [dx, dy]: readonly [number, number]): void => {
    const d = deskAt(slot);
    if (!d) return;
    const step = d.w / 10;
    if (office.dropDesk(slot, d.x + dx * step, d.y + dy * step))
      return say(t('officeEditor.moved', { name: nameOf(d) }));
    const ahead = (o: EditableDesk): number => (o.x - d.x) * dx + (o.y - d.y) * dy;
    const aside = (o: EditableDesk): number => Math.abs((o.x - d.x) * dy) + Math.abs((o.y - d.y) * dx);
    const next = office
      .desks()
      .filter((o) => ahead(o) > d.w / 2 && aside(o) < d.w)
      .sort((a, b) => ahead(a) - ahead(b))[0];
    const landed = next ? drop(slot, next.x, next.y) : null;
    if (typeof landed === 'number') handles.get(landed)?.move.focus();
    else if (!next) say(t('officeEditor.noRoom', { name: nameOf(d) }));
  };

  const handle = (slot: number): HTMLButtonElement => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'desk-handle';
    b.addEventListener('pointerdown', (e) => {
      const box = deskAt(slot);
      if (e.button !== 0 || !box) return;
      b.setPointerCapture(e.pointerId);
      drag = { slot, x: e.clientX, y: e.clientY, box, moved: false };
    });
    b.addEventListener('pointermove', (e) => {
      if (drag?.slot !== slot) return;
      const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
      if (!drag.moved && Math.hypot(dx, dy) < 4) return; // a click with a shaky hand
      drag.moved = true;
      office.holdDesk(slot, drag.box.x + dx, drag.box.y + dy);
    });
    b.addEventListener('pointerup', (e) => {
      if (drag?.slot !== slot) return;
      const { box, moved, x, y } = drag;
      drag = null;
      if (moved) drop(slot, box.x + e.clientX - x, box.y + e.clientY - y);
    });
    b.addEventListener('pointercancel', release);
    b.addEventListener('keydown', (e) => {
      const way = ARROWS[e.key];
      if (!way || drag) return;
      e.preventDefault();
      nudge(slot, way);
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
      const name = nameOf(deskAt(slot));
      office.putAway(slot);
      say(t('officeEditor.putAwayDone', { name }));
      handles.get(office.desks()[0]!.slot)?.move.focus();
    });
    return b;
  };

  const place = (el: HTMLElement, label: string, box: Record<string, number>): void => {
    if (el.getAttribute('aria-label') !== label) el.setAttribute('aria-label', label);
    for (const [k, v] of Object.entries(box)) el.style.setProperty(k, `${v}px`);
  };
  const sync = (): void => {
    const desks = office.desks();
    for (const [slot, h] of handles) {
      if (desks.some((d) => d.slot === slot)) continue;
      h.move.remove();
      h.away.remove();
      handles.delete(slot);
    }
    for (const d of desks) {
      let h = handles.get(d.slot);
      if (!h) {
        h = { move: handle(d.slot), away: putAway(d.slot) };
        handles.set(d.slot, h);
        layer.append(h.move, h.away);
      }
      place(h.move, t('officeEditor.handle', { name: nameOf(d) }), { left: d.x, top: d.y, width: d.w, height: d.h });
      h.move.dataset['held'] = String(drag?.slot === d.slot && drag.moved);
      h.away.hidden = d.worker !== undefined || desks.length < 2 || drag?.moved === true;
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
