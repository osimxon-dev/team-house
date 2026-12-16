// Ready teams for the add dialog: one choice starts several workers. Each gets its model from its role (main process).
import type { AgentSession } from '@teamhouse/shared';
import type { Bridge } from '../ipc/bridge';
import { errorText } from '../ipc/errors';
import { t } from '../i18n';

export const TEAM_TEMPLATES = {
  build: ['developer', 'reviewer', 'tests'],
  lead: ['coordinator', 'developer', 'reviewer'],
} as const;
export type TeamTemplate = keyof typeof TEAM_TEMPLATES;

/**
 * Starts the roles one after another and stops at the first refusal (for example the worker limit). Workers already
 * started stay; the returned sentence says why the rest did not.
 */
export async function spawnTeam(
  bridge: Pick<Bridge, 'invoke'>,
  projectPath: string,
  template: TeamTemplate,
  nextSprite: () => string,
  onAdded: (a: AgentSession) => void,
): Promise<{ added: number; error?: string }> {
  let added = 0;
  for (const role of TEAM_TEMPLATES[template]) {
    const r = await bridge.invoke('agent.spawn', { projectPath, role, spriteKey: nextSprite() });
    if (!r.ok) return { added, error: errorText(r.error) };
    onAdded(r.data);
    added += 1;
  }
  return { added };
}

/**
 * The "Team" select, put above the one-worker fields. A team needs only the folder, so those fields are hidden while
 * one is chosen.
 */
export function createTeamPicker(single: HTMLElement[]): {
  value(): TeamTemplate | undefined;
  relabel(): void;
  reset(): void;
} {
  const select = document.createElement('select');
  const label = document.createElement('label');
  const title = document.createElement('span');
  label.append(title, select);
  single[0]!.before(label);
  const show = (): void => {
    for (const el of single) el.hidden = select.value !== '';
  };
  select.addEventListener('change', show);
  return {
    value: () => (select.value || undefined) as TeamTemplate | undefined,
    relabel() {
      title.textContent = t('add.team');
      const chosen = select.value;
      select.replaceChildren(
        new Option(t('add.teamNone'), ''),
        ...Object.entries(TEAM_TEMPLATES).map(
          ([key, roles]) => new Option(roles.map((r) => t(`role.${r}`)).join(' + '), key),
        ),
      );
      select.value = chosen;
    },
    reset() {
      select.value = '';
      show();
    },
  };
}
