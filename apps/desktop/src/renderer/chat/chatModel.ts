// Chat and plan card rules, kept free of DOM so they are unit tested.
import type { AgentEvent, AgentSession, PlanInfo } from '@teamhouse/shared';

export type ChatMsg = Extract<AgentEvent, { type: 'chat.message' }>['payload'];

/** Adds messages not seen yet (by id). Keeps the order already shown; history and live events can overlap. */
export function mergeMessages(shown: readonly ChatMsg[], incoming: readonly ChatMsg[]): ChatMsg[] {
  const seen = new Set(shown.map((m) => m.id));
  const out = [...shown];
  for (const m of incoming) {
    if (seen.has(m.id)) continue;
    seen.add(m.id);
    out.push(m);
  }
  return out;
}

/** Only a `proposed` plan waits for the user's approval; tasks run only after `plan.approve`. */
export const planCanApprove = (p: PlanInfo): boolean => p.status === 'proposed';

export type ChatMode = 'chat' | 'command';
export function sendPayload(raw: string, mode: ChatMode, workers: readonly Pick<AgentSession, 'id' | 'name'>[] = []) {
  const text = raw.trim();
  if (mode === 'command' || !text.startsWith('@')) return { text, mode, to: 'all' } as const;
  const matches = workers.filter(({ name }) => {
    const end = name.length + 1;
    return (
      text.slice(1, end).toLowerCase() === name.toLowerCase() && (end === text.length || /[\s,:]/.test(text[end] ?? ''))
    );
  });
  const length = Math.max(0, ...matches.map(({ name }) => name.length));
  const recipients = matches.filter(({ name }) => name.length === length);
  if (recipients.length > 1) return { error: 'chat.mentionAmbiguous' } as const;
  const target = recipients[0];
  if (!target) return { error: 'chat.mentionUnknown' } as const;
  // "@Ada, run the tests": the comma or colon after the name is not part of the message.
  const body = text
    .slice(length + 1)
    .replace(/^[,:]/, '')
    .trim();
  return body ? ({ text: body, mode, to: target.id } as const) : ({ error: 'chat.mentionEmpty' } as const);
}

/** The workers to offer while `@name` is being typed at the start of a message. `typed`: the text up to the caret. */
export function mentionOptions<W extends Pick<AgentSession, 'name'>>(typed: string, workers: readonly W[]): W[] {
  if (!typed.startsWith('@') || typed.includes('\n')) return [];
  const start = typed.slice(1).toLowerCase();
  return workers.filter((w) => w.name.toLowerCase().startsWith(start));
}

/** Formats a chat message body: translates keyed system messages using `translate`, falling back to `text` when absent or unknown. */
export function formatChatMessageText(
  m: Pick<ChatMsg, 'text' | 'key' | 'params'>,
  translate: (key: string, vars?: Record<string, string | number>) => string,
): string {
  if (!m.key) return m.text;
  const translated = translate(m.key, m.params);
  return translated === m.key ? m.text : translated;
}

/** A piece of a message: a fenced code block, `code`, **bold**, or plain words. */
export interface TextPart {
  kind: 'text' | 'bold' | 'code' | 'block';
  text: string;
}

/** Cuts a message into pieces. All of them stay text: what workers write is data, never markup. */
export function textParts(text: string): TextPart[] {
  const out: TextPart[] = [];
  const add = (kind: TextPart['kind'], s: string): void => void (s && out.push({ kind, text: s }));
  // ``` on a line of its own opens and closes a block; one that is never closed stays as it was written.
  text.split(/(?:^|\n)```[^\n`]*\n([\s\S]*?)\n?```[ \t]*(?:\n|$)/).forEach((block, i) => {
    if (i % 2 === 1) return add('block', block);
    for (const s of block.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/)) {
      if (/^`[^`]+`$/.test(s)) add('code', s.slice(1, -1));
      else if (/^\*\*[^*]+\*\*$/.test(s)) add('bold', s.slice(2, -2));
      else add('text', s);
    }
  });
  return out;
}

/** Ids of the messages that were not on screen before: only these play the "arrived" animation. */
export function arrivedIds(shown: ReadonlySet<string>, messages: readonly Pick<ChatMsg, 'id'>[]): Set<string> {
  return new Set(messages.filter((m) => !shown.has(m.id)).map((m) => m.id));
}

/** The local calendar day, to compare: '' when the time is not readable. */
export const dayOf = (at: string | Date): string => {
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? '' : d.toDateString();
};

/** The same sender goes on within five minutes of the same day: no new heading. Notices and plan requests always get one. */
export function sameTurn(prev: ChatMsg | undefined, m: ChatMsg): boolean {
  if (!prev || prev.from !== m.from || prev.to !== m.to || m.from === 'system' || m.kind || prev.kind) return false;
  return dayOf(prev.at) === dayOf(m.at) && Date.parse(m.at) - Date.parse(prev.at) < 5 * 60_000;
}
