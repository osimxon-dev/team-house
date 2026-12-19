// The character of a new worker, chosen by its picture. Each AI tool has its own eight; the choice appears only when
// the tool already has a worker (a second Claude, a second Codex, ...).
import { CAST, TOOL_CHARACTER, characterName, teamOf } from '@teamhouse/world';
import type { AgentProvider, AgentSession } from '@teamhouse/shared';
import { avatar } from '../agents/avatar';
import { freeCharacter } from './sprites';

export function createCharacterPicker(
  field: HTMLElement,
  box: HTMLElement,
): {
  value(): string;
  update(provider: AgentProvider, workers: readonly AgentSession[], teamChosen: boolean): void;
} {
  let value = TOOL_CHARACTER.claude;
  const set = (k: string): void => {
    value = k;
    for (const b of Array.from(box.children))
      b.setAttribute('aria-pressed', String((b as HTMLElement).dataset['sprite'] === k));
  };
  return {
    value: () => value,
    update(provider, workers, teamChosen) {
      const again = workers.some((w) => (w.provider ?? 'claude') === provider);
      field.hidden = teamChosen || !again;
      box.replaceChildren(
        ...CAST[provider].map((k) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'sprite-choice';
          b.dataset['sprite'] = k;
          b.title = characterName(k);
          b.setAttribute('aria-label', characterName(k));
          b.append(avatar({ id: k, name: k, spriteKey: k, provider }));
          b.addEventListener('click', () => set(k));
          return b;
        }),
      );
      set(
        again
          ? freeCharacter(
              workers.map((w) => teamOf(w)),
              provider,
            )
          : TOOL_CHARACTER[provider],
      );
    },
  };
}
