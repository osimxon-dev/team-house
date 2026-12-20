// The conversation: the user's messages on the right, workers on the left with their face, a line for each new day.
// Messages one sender wrote in a row share one heading.
import { avatar, type Who } from '../agents/avatar';
import { LOCALE_TAG } from '../agents/limits';
import { getLocale, t } from '../i18n';
import { el } from '../utils/dom';
import { dayOf, formatChatMessageText, sameTurn, type ChatMsg } from './chatModel';

const fmtTime = (at: string): string => {
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString(getLocale(), { hour: '2-digit', minute: '2-digit' });
};

function dayLabel(at: string): string {
  const now = new Date();
  if (dayOf(at) === dayOf(now)) return t('chat.today');
  if (dayOf(at) === dayOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return t('chat.yesterday');
  return new Intl.DateTimeFormat(LOCALE_TAG[getLocale()], { day: 'numeric', month: 'long' }).format(new Date(at));
}

/** `code` and **bold** become elements; everything else stays text (workers' messages are data, never markup). */
function richText(text: string): (string | HTMLElement)[] {
  return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/).map((part, i) => {
    if (i % 2 === 0) return part;
    return part.startsWith('`') ? el('code', undefined, part.slice(1, -1)) : el('strong', undefined, part.slice(2, -2));
  });
}

export function mountMessageList(
  root: HTMLElement,
  whoOf: (id: string) => Who,
): {
  render(messages: readonly ChatMsg[], fresh: ReadonlySet<string>): void;
  /** Follow the newest message again (after the user sent one). */
  follow(): void;
} {
  // At the newest message it follows new ones; scrolled up to read, it stays where the reader is.
  let following = true;
  let top = 0;
  const place = (): void => {
    root.scrollTop = following ? root.scrollHeight : top;
  };
  root.addEventListener('scroll', () => {
    if (root.clientHeight === 0) return; // the Chat tab is hidden
    top = root.scrollTop;
    following = root.scrollHeight - top - root.clientHeight < 40;
  });
  // A hidden list cannot be scrolled: take the place again when the tab opens or the window changes.
  new ResizeObserver(place).observe(root);

  function row(m: ChatMsg, continued: boolean, fresh: boolean): HTMLLIElement {
    const from = m.from === 'user' || m.from === 'system' ? m.from : 'agent';
    const li = el('li', fresh ? 'chat-msg chat-in' : 'chat-msg');
    li.dataset['from'] = from;
    if (continued) li.dataset['continued'] = '';
    const who = from === 'agent' ? whoOf(m.from) : null;
    const head = el('div', 'chat-head');
    const name = who?.name ?? t(from === 'user' ? 'chat.from.user' : 'chat.from.system');
    const when = el('time', 'chat-time muted', fmtTime(m.at));
    when.dateTime = m.at;
    head.append(el('span', 'chat-who', name), when);
    if (m.kind === 'command') head.append(el('span', 'chat-kind', t('chat.kind.command')));
    if (m.to !== 'all' && m.kind !== 'command')
      head.append(el('span', 'chat-kind', t('chat.recipient', { name: whoOf(m.to).name })));
    const body = el('p', 'chat-text');
    body.append(...richText(formatChatMessageText(m, t)));
    if (who && !continued) li.append(avatar(who));
    li.append(head, body);
    return li;
  }

  return {
    render(messages, fresh) {
      const rows: HTMLElement[] = [];
      messages.forEach((m, i) => {
        const prev = messages[i - 1];
        if (!prev || dayOf(prev.at) !== dayOf(m.at)) rows.push(el('li', 'chat-day', dayLabel(m.at)));
        rows.push(row(m, sameTurn(prev, m), fresh.has(m.id)));
      });
      root.replaceChildren(...rows);
      place();
    },
    follow() {
      following = true;
    },
  };
}
