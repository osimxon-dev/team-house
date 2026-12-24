// Chat pane: the team's messages (saved history + live), a composer, and the plan card with the approve button.
// The backend saves every message and plan; this view only shows them and sends the user's answers back.
import type { AgentEvent, AgentSession } from '@teamhouse/shared';
import type { Bridge } from '../ipc/bridge';
import { errorText } from '../ipc/errors';
import type { Who } from '../agents/avatar';
import { t } from '../i18n';
import { arrivedIds, mergeMessages, sendPayload, type ChatMode, type ChatMsg } from './chatModel';
import { mountMentionList } from './mentionList';
import { mountMessageList } from './messageList';
import { mountPlanCard } from './planCard';
import { mountVoice } from './voiceView';
import { fillEmpty } from '../utils/emptyState';

export interface ChatView {
  /** Loads the saved history (oldest first). Call once after the event listener is attached. */
  load(): Promise<void>;
  /** Takes `chat.message` and `plan.updated`; other events are ignored. */
  handleEvent(e: AgentEvent): void;
  /** Re-applies every label and re-renders (after a language change). */
  relabel(): void;
}

export function mountChat(
  root: HTMLElement,
  bridge: Bridge,
  whoOf: (id: string) => Who,
  announce: (msg: string) => void,
  workers: () => readonly AgentSession[],
): ChatView {
  const list = mountMessageList(root.querySelector<HTMLOListElement>('[data-messages]')!, whoOf);
  const emptyEl = root.querySelector<HTMLElement>('[data-messages-empty]')!;
  const form = root.querySelector<HTMLFormElement>('[data-composer]')!;
  const textarea = form.querySelector<HTMLTextAreaElement>('textarea')!;
  const sendBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const exportBtn = root.querySelector<HTMLButtonElement>('[data-chat-export]')!;
  const composerErr = root.querySelector<HTMLElement>('[data-composer-error]')!;
  const planCard = mountPlanCard(root, bridge, announce);
  const voice = mountVoice(root, bridge, form, textarea, announce);

  let messages: ChatMsg[] = [];
  let sending = false;
  let exporting = false;
  // Messages already on screen. The first load does not animate; later arrivals slide in.
  let loaded = false;
  const onScreen = new Set<string>();
  let fresh = new Set<string>();

  const modeValue = (): ChatMode =>
    form.querySelector<HTMLInputElement>('input[name="mode"]:checked')?.value === 'command' ? 'command' : 'chat';

  function renderMessages(): void {
    fresh = onScreen.size > 0 || loaded ? arrivedIds(onScreen, messages) : new Set();
    for (const m of messages) onScreen.add(m.id);
    emptyEl.hidden = messages.length > 0;
    list.render(messages, fresh);
    exportBtn.disabled = bridge.demo || exporting || messages.length === 0;
  }

  exportBtn.addEventListener('click', () => {
    exporting = exportBtn.disabled = true;
    composerErr.hidden = true;
    void bridge.invoke('chat.export', {}).then((r) => {
      exporting = exportBtn.disabled = false;
      if (r.ok) {
        if (r.data.saved) announce(t('chat.exported'));
      } else {
        composerErr.textContent = t('chat.exportError', { msg: r.error.message });
        composerErr.hidden = false;
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (sending) return;
    const payload = sendPayload(
      textarea.value,
      modeValue(),
      workers().filter((w) => w.status !== 'exited'),
    );
    if ('error' in payload && payload.error) {
      composerErr.textContent = t(payload.error);
      composerErr.hidden = false;
      return;
    }
    if (!payload.text) return;
    sending = true;
    sendBtn.disabled = true;
    composerErr.hidden = true;
    void bridge.invoke('chat.send', payload).then((r) => {
      sending = false;
      sendBtn.disabled = false;
      if (!r.ok) {
        composerErr.textContent = t('chat.error', { msg: errorText(r.error) });
        composerErr.hidden = false;
        return;
      }
      textarea.value = '';
      messages = mergeMessages(messages, [r.data]);
      list.follow();
      renderMessages();
      textarea.focus();
    });
  });

  // Only Claude, and Codex or Gemini with the team tools, get chat messages.
  const mentionKey = mountMentionList(textarea, () =>
    modeValue() === 'chat'
      ? workers().filter((w) => w.status !== 'exited' && ((w.provider ?? 'claude') === 'claude' || w.teamTools))
      : [],
  );
  // Enter sends, Shift+Enter starts a new line. An Enter that only ends a word in an input method does not send.
  textarea.addEventListener('keydown', (e) => {
    if (mentionKey(e)) return;
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    form.requestSubmit();
  });

  function applyStaticLabels(): void {
    for (const el of Array.from(root.querySelectorAll<HTMLElement>('[data-t]')))
      el.textContent = t(el.dataset['t'] ?? '');
    textarea.placeholder = t('chat.placeholder');
    fillEmpty(emptyEl, 'chat', t('chat.empty'));
  }

  return {
    async load() {
      void voice.load(); // the locale is set by now: the voice language follows it until the person picks one
      const r = await bridge.invoke('chat.history', {});
      if (!r.ok) {
        announce(t('chat.error', { msg: errorText(r.error) }));
        return;
      }
      messages = mergeMessages(r.data, messages);
      renderMessages();
      loaded = true;
    },
    handleEvent(e) {
      if (e.type === 'chat.message') {
        messages = mergeMessages(messages, [e.payload]);
        renderMessages();
      } else if (e.type === 'plan.updated') {
        planCard.set(e.payload);
      }
    },
    relabel() {
      applyStaticLabels();
      renderMessages();
      planCard.render();
      voice.relabel();
    },
  };
}
