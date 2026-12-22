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

export function createDeskLayer(office: OfficeView, layer: HTMLElement, say: (text: string) => void): DeskLayer {
  let raf = 0;
  let drag: { slot: number; x: number; y: number; box: EditableDesk; moved: boolean } | null = null;
  const deskAt = (slot: number): EditableDesk | undefined => office.desks()[slot];
  const nameOf = (d?: EditableDesk): string => d?.worker ?? t('officeEditor.emptyDesk', { n: (d?.slot ?? 0) + 1 });

  const drop = (slot: number, x: number, y: number): number | 'moved' | null => {
    const names = office.desks().map(nameOf); // read before the drop: afterwards the workers have changed places
    const who = names[slot]!;
    const result = office.dropDesk(slot, x, y);
    if (typeof result === 'number') say(t('officeEditor.swapped', { a: who, b: names[result]! }));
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
    if (typeof landed === 'number') (layer.children[landed] as HTMLElement | undefined)?.focus();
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

  const sync = (): void => {
    const desks = office.desks();
    while (layer.children.length > desks.length) layer.lastElementChild!.remove();
    while (layer.children.length < desks.length) layer.append(handle(layer.children.length));
    for (const d of desks) {
      const b = layer.children[d.slot] as HTMLButtonElement;
      const label = t('officeEditor.handle', { name: nameOf(d) });
      if (b.getAttribute('aria-label') !== label) b.setAttribute('aria-label', label);
      b.dataset['held'] = String(drag?.slot === d.slot && drag.moved);
      Object.assign(b.style, { left: `${d.x}px`, top: `${d.y}px`, width: `${d.w}px`, height: `${d.h}px` });
    }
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
    },
    release,
  };
}
