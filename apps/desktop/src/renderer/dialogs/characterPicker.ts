// The character of a new worker, chosen by its picture. Each AI tool has its own character; the choice appears only when
// the tool already has a worker (a second Claude, a second Codex, ...).
import { TEAM, TOOL_CHARACTER, teamOf, type TeamName } from '@teamhouse/world';
import type { AgentProvider, AgentSession } from '@teamhouse/shared';
import { avatar } from '../agents/avatar';
import { freeCharacter } from './sprites';

const NAMES: Record<TeamName, string> = { mia: 'Mia', kai: 'Kai', luna: 'Luna', amir: 'Amir', noa: 'Noa' };

export function createCharacterPicker(
  field: HTMLElement,
  box: HTMLElement,
): {
  value(): TeamName;
  update(provider: AgentProvider, workers: readonly AgentSession[], teamChosen: boolean): void;
} {
  let value: TeamName = TEAM[0];
  const set = (k: TeamName): void => {
    value = k;
    for (const b of Array.from(box.children))
      b.setAttribute('aria-pressed', String((b as HTMLElement).dataset['sprite'] === k));
  };
  box.replaceChildren(
    ...TEAM.map((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sprite-choice';
      b.dataset['sprite'] = k;
      b.title = NAMES[k];
      b.setAttribute('aria-label', NAMES[k]);
      b.append(avatar({ id: k, name: k, spriteKey: k }));
      b.addEventListener('click', () => set(k));
      return b;
    }),
  );
  return {
    value: () => value,
    update(provider, workers, teamChosen) {
      const own = TOOL_CHARACTER[provider];
      const again = workers.some((w) => (w.provider ?? 'claude') === provider);
      field.hidden = teamChosen || !again;
      set(
        again
          ? (freeCharacter(
              workers.map((w) => teamOf(w)),
              own,
            ) as TeamName)
          : own,
      );
    },
  };
}
