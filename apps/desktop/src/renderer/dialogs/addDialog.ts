// "Add worker": folder -> role -> (character, when the tool already has a worker) -> Add. Real work happens in main; this only collects input and reports errors.
import type { AgentSession } from '@teamhouse/shared';
import type { Bridge } from '../ipc/bridge';
import { errorText } from '../ipc/errors';
import { t } from '../i18n';
import { createProviderPicker } from './providerPicker';
import { spawnWorker } from './spawnWorker';
import { createCharacterPicker } from './characterPicker';
import { characterQueue } from './sprites';
import { createTeamPicker, spawnTeam } from './teamTemplates';
import { connectProjectPreset } from './projectPreset';
import { teamOf } from '@teamhouse/world';

export const ROLES = ['coordinator', 'developer', 'frontend', 'backend', 'tests', 'reviewer', 'docs'] as const;
const LAST_FOLDER = 'teamhouse.lastFolder';

export interface AddDialog {
  open(): void;
  relabel(): void;
}

/**
 * "Choose folder": opens the system folder dialog in main (`projects.pick`). The chosen folder replaces the field;
 * cancel (`null`) leaves the field as it was; a failure leaves it too and comes back as a sentence to show.
 */
export async function pickFolder(
  bridge: Pick<Bridge, 'invoke'>,
  current: string,
): Promise<{ value: string; error?: string }> {
  const r = await bridge.invoke('projects.pick', {});
  if (!r.ok) return { value: current, error: errorText(r.error) };
  return { value: r.data ?? current };
}

export function createAddDialog(
  dialog: HTMLDialogElement,
  bridge: Bridge,
  onAdded: (a: AgentSession) => void,
  workers: () => readonly AgentSession[] = () => [],
): AddDialog {
  const $ = <T extends HTMLElement>(sel: string): T => dialog.querySelector<T>(sel)!;
  const form = $<HTMLFormElement>('form');
  const folder = $<HTMLInputElement>('[name=folder]');
  const pick = $<HTMLButtonElement>('[data-pick]');
  const recent = $<HTMLSelectElement>('[name=recent]');
  const role = $<HTMLSelectElement>('[name=role]');
  const name = $<HTMLInputElement>('[name=name]');
  const sprites = $<HTMLElement>('[data-sprites]');
  const error = $<HTMLElement>('[data-error]');
  const submit = $<HTMLButtonElement>('[type=submit]');
  const cancel = $<HTMLButtonElement>('[data-cancel]');
  const picker = createCharacterPicker(sprites.parentElement!, sprites);
  const provider = createProviderPicker(role);
  const sync = (): void => picker.update(provider.value(), workers(), team.value() !== undefined);
  const team = createTeamPicker([provider.field, role.parentElement!, name.parentElement!], sync);
  provider.field.addEventListener('change', sync);
  const preset = connectProjectPreset(dialog, folder, {
    read: () => ({ provider: provider.value(), role: role.value, name: name.value, team: team.value() }),
    apply: (saved) => {
      role.value = ROLES.find((r) => r === saved.role) ?? 'developer';
      provider.set(saved.provider);
      name.value = saved.name;
      team.set(saved.team);
    },
  });
  const relabel = (): void => {
    $('[data-t=title]').textContent = t('add.title');
    $('[data-t=folder]').textContent = t('add.folder');
    folder.placeholder = t('add.folderHint');
    pick.textContent = t('add.pick');
    $('[data-t=recent]').textContent = t('add.folderPick');
    $('[data-t=role]').textContent = t('add.role');
    $('[data-t=name]').textContent = t('add.name');
    $('[data-t=sprite]').textContent = t('add.sprite');
    submit.textContent = t('add.submit');
    cancel.textContent = t('add.cancel');
    team.relabel();
    preset.relabel();
    const cur = role.value;
    role.replaceChildren(...ROLES.map((r) => new Option(t(`role.${r}`), r)));
    if (cur) role.value = cur;
    provider.relabel();
  };

  recent.addEventListener('change', () => {
    if (recent.value) folder.value = recent.value;
  });
  cancel.addEventListener('click', () => dialog.close());
  pick.addEventListener('click', () => {
    pick.disabled = true;
    void pickFolder(bridge, folder.value).then((r) => {
      pick.disabled = false;
      if (r.error) {
        error.hidden = false;
        error.textContent = t('add.pickError', { msg: r.error });
      } else if (r.value !== folder.value) {
        folder.value = r.value;
        error.hidden = true;
      }
      folder.focus();
    });
  });

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const path = folder.value.trim();
    if (!path) {
      error.hidden = false;
      error.textContent = t('add.errorFolder');
      folder.focus();
      return;
    }
    error.hidden = true;
    submit.disabled = true;
    submit.textContent = t('add.busy');
    const label = name.value.trim();
    const remember = (): void => {
      void bridge.invoke('projects.add', { path }); // best effort; may not exist yet
      try {
        localStorage.setItem(LAST_FOLDER, path);
      } catch {
        /* storage unavailable */
      }
    };
    void (async () => {
      const chosen = team.value();
      if (chosen) {
        const res = await spawnTeam(bridge, path, chosen, characterQueue(workers().map((w) => teamOf(w))), onAdded);
        submit.disabled = false;
        submit.textContent = t('add.submit');
        if (res.added > 0) remember();
        if (res.error) {
          error.hidden = false;
          error.textContent = t('add.errorTeam', { n: res.added, msg: res.error });
        } else dialog.close();
        return;
      }
      const r = await spawnWorker(bridge, {
        projectPath: path,
        role: role.value,
        provider: provider.value(),
        spriteKey: picker.value(),
        ...(label ? { name: label } : {}),
      });
      submit.disabled = false;
      submit.textContent = t('add.submit');
      if (!r.ok) {
        error.hidden = false;
        error.textContent = t('add.errorSpawn', { msg: errorText(r.error) });
        return;
      }
      remember();
      dialog.close();
      onAdded(r.data);
    })();
  });

  async function loadRecent(): Promise<void> {
    recent.replaceChildren(new Option(t('add.recentNone'), ''));
    const r = await bridge.invoke('projects.list', {});
    recent.parentElement!.hidden = !(r.ok && r.data.length > 0);
    if (r.ok) for (const p of r.data) recent.append(new Option(p.name, p.path));
  }

  relabel();
  return {
    relabel,
    open() {
      error.hidden = true;
      team.reset();
      preset.clear();
      let last = '';
      try {
        last = localStorage.getItem(LAST_FOLDER) ?? '';
      } catch {
        /* storage unavailable */
      }
      if (!folder.value) folder.value = last;
      sync();
      void loadRecent();
      dialog.showModal();
      folder.focus();
    },
  };
}
