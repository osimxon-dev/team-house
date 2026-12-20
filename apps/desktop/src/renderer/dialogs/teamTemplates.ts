// Ready teams for the add dialog: one choice starts several workers. Each gets its model from its role (main process).
import type { AgentSession } from '@teamhouse/shared';
import type { Bridge } from '../ipc/bridge';
import { errorText } from '../ipc/errors';
import { t } from '../i18n';
import { spawnWorker } from './spawnWorker';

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
  nextCharacter: () => string,
  onAdded: (a: AgentSession) => void,
): Promise<{ added: number; error?: string }> {
  let added = 0;
  for (const role of TEAM_TEMPLATES[template]) {
    const r = await spawnWorker(bridge, { projectPath, role, spriteKey: nextCharacter() });
    if (!r.ok) return { added, error: errorText(r.error) };
    onAdded(r.data);
    added += 1;
  }
  return { added };
}

/**
 * The "Team" choices, put above the one-worker fields: one button per option, so a long team wraps instead of being
 * cut off. A team needs only the folder, so those fields are hidden while one is chosen.
 */
export function createTeamPicker(
  single: HTMLElement[],
  onChange: () => void = () => {},
): {
  value(): TeamTemplate | undefined;
  relabel(): void;
  reset(): void;
  set(template: TeamTemplate | undefined): void;
} {
  const field = document.createElement('div');
  field.className = 'field';
  field.setAttribute('role', 'group');
  const title = document.createElement('span');
  title.className = 'field-label';
  title.id = 'add-team-label';
  field.setAttribute('aria-labelledby', title.id);
  single[0]!.before(field);
  let chosen: TeamTemplate | undefined;
  const buttons = [undefined, ...(Object.keys(TEAM_TEMPLATES) as TeamTemplate[])].map((key) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'team-choice';
    b.dataset['team'] = key ?? '';
    b.addEventListener('click', () => choose(key));
    return { key, b };
  });
  field.append(title, ...buttons.map((x) => x.b));
  function choose(key: TeamTemplate | undefined): void {
    chosen = key;
    for (const x of buttons) x.b.setAttribute('aria-pressed', String(x.key === key));
    for (const el of single) el.hidden = key !== undefined;
    onChange();
  }
  return {
    value: () => chosen,
    set: choose,
    relabel() {
      title.textContent = t('add.team');
      for (const { key, b } of buttons)
        b.textContent = key ? TEAM_TEMPLATES[key].map((r) => t(`role.${r}`)).join(' + ') : t('add.teamNone');
    },
    reset: () => choose(undefined),
  };
}
