// The workers offered while a message starts with `@`: arrow keys and Enter (or Tab, or a click) put the name in, Escape
// closes the list. The focus never leaves the message box.
import type { AgentSession } from '@teamhouse/shared';
import { avatar } from '../agents/avatar';
import { statusLabel, t } from '../i18n';
import { el } from '../utils/dom';
import { mentionOptions } from './chatModel';

/** `workers`: the ones a chat message can reach now. Returns the key handler: true when the list used the key. */
export function mountMentionList(
  box: HTMLTextAreaElement,
  workers: () => readonly AgentSession[],
): (e: KeyboardEvent) => boolean {
  const list = el('ul', 'mention-list');
  list.id = 'mention-list';
  list.hidden = true;
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', t('chat.mentionList'));
  box.setAttribute('aria-autocomplete', 'list');
  box.setAttribute('aria-controls', list.id);
  box.before(list);
  let options: AgentSession[] = [];
  let at = 0;

  const mark = (): void => {
    Array.from(list.children).forEach((li, i) => li.setAttribute('aria-selected', String(i === at)));
    if (options.length) box.setAttribute('aria-activedescendant', `mention-${at}`);
    else box.removeAttribute('aria-activedescendant');
  };
  const show = (next: AgentSession[]): void => {
    options = next;
    at = 0;
    list.hidden = next.length === 0;
    list.replaceChildren(
      ...next.map((w, i) => {
        const li = el('li', 'mention');
        li.id = `mention-${i}`;
        li.setAttribute('role', 'option');
        li.append(avatar(w), el('span', undefined, w.name), el('span', 'muted', statusLabel(w.status)));
        li.addEventListener('mousedown', (e) => {
          e.preventDefault(); // keeps the focus in the box
          pick(w);
        });
        return li;
      }),
    );
    mark();
  };
  const pick = (w: AgentSession): void => {
    const start = `@${w.name} `;
    box.value = start + box.value.slice(box.selectionStart).trimStart();
    box.setSelectionRange(start.length, start.length);
    show([]);
  };
  box.addEventListener('input', () => show(mentionOptions(box.value.slice(0, box.selectionStart), workers())));
  box.addEventListener('blur', () => show([]));

  return (e) => {
    if (options.length === 0 || e.isComposing) return false;
    if (e.key === 'ArrowDown') at = (at + 1) % options.length;
    else if (e.key === 'ArrowUp') at = (at + options.length - 1) % options.length;
    else if (e.key === 'Escape') show([]);
    else if ((e.key === 'Enter' && !e.shiftKey) || e.key === 'Tab') pick(options[at]!);
    else return false;
    e.preventDefault();
    mark();
    return true;
  };
}
