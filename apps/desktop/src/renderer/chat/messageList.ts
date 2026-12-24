// The conversation: the user's messages on the right, workers on the left with their face, a line for each new day.
// Messages one sender wrote in a row share one heading.
import { avatar, type Who } from '../agents/avatar';
import { clockText } from '../agents/guests';
import { LOCALE_TAG } from '../agents/limits';
import { getLocale, t } from '../i18n';
import { el } from '../utils/dom';
import { dayOf, formatChatMessageText, sameTurn, textParts, type ChatMsg, type TextPart } from './chatModel';

function dayLabel(at: string): string {
  const now = new Date();
  if (dayOf(at) === dayOf(now)) return t('chat.today');
  if (dayOf(at) === dayOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return t('chat.yesterday');
  return new Intl.DateTimeFormat(LOCALE_TAG[getLocale()], { day: 'numeric', month: 'long' }).format(new Date(at));
}

const partNode = ({ kind, text }: TextPart): string | HTMLElement => {
  if (kind === 'text') return text;
  return kind === 'bold' ? el('strong', undefined, text) : el('code', kind === 'block' ? 'chat-code' : undefined, text);
};

export function mountMessageList(
  root: HTMLElement,
  whoOf: (id: string) => Who,
): {
  render(messages: readonly ChatMsg[], fresh: ReadonlySet<string>): void;
  /** Follow the newest message again (after the user sent one). */
  follow(): void;
} {
  const drawn: { key: string; nodes: HTMLElement[] }[] = [];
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
    const when = el('time', 'chat-time muted', clockText(m.at));
    when.dateTime = m.at;
    head.append(el('span', 'chat-who', name), when);
    if (m.kind === 'command') head.append(el('span', 'chat-kind', t('chat.kind.command')));
    if (m.to !== 'all' && m.kind !== 'command')
      head.append(el('span', 'chat-kind', t('chat.recipient', { name: whoOf(m.to).name })));
    const body = el('p', 'chat-text');
    body.append(...textParts(formatChatMessageText(m, t)).map(partNode));
    if (who && !continued) li.append(avatar(who));
    li.append(head, body);
    return li;
  }

  return {
    render(messages, fresh) {
      const next = messages.map((m, i) => {
        const prev = messages[i - 1];
        const day = !prev || dayOf(prev.at) !== dayOf(m.at) ? dayLabel(m.at) : '';
        const continued = sameTurn(prev, m);
        return { m, day, continued, key: JSON.stringify([m.id, day, continued, whoOf(m.from).name, whoOf(m.to).name]) };
      });
      // Rows that would look the same stay in the page: text selected in them stays selected when a message arrives.
      let same = 0;
      while (same < drawn.length && drawn[same]!.key === next[same]?.key) same++;
      for (const old of drawn.splice(same)) for (const node of old.nodes) node.remove();
      for (const { m, day, continued, key } of next.slice(same)) {
        const nodes = [...(day ? [el('li', 'chat-day', day)] : []), row(m, continued, fresh.has(m.id))];
        root.append(...nodes);
        drawn.push({ key, nodes });
      }
      place();
    },
    follow() {
      following = true;
    },
  };
}
