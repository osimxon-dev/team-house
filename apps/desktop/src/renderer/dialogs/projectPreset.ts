import type { AgentProvider } from '@teamhouse/shared';
import { t } from '../i18n';
import type { TeamTemplate } from './teamTemplates';
import { PROVIDERS } from './providerPicker';

interface Preset {
  provider: AgentProvider;
  role: string;
  name: string;
  team: TeamTemplate | undefined;
}

export function connectProjectPreset(
  root: HTMLElement,
  folder: HTMLInputElement,
  { read, apply }: { read(): Preset; apply(preset: Preset): void },
) {
  const save = root.querySelector<HTMLButtonElement>('[data-preset-save]')!;
  const load = root.querySelector<HTMLButtonElement>('[data-preset-load]')!;
  const status = root.querySelector<HTMLElement>('[data-preset-status]')!;

  function act(saving: boolean): void {
    const path = folder.value.trim();
    if (!path) {
      status.textContent = t('preset.folder');
      folder.focus();
      return;
    }
    const key = `teamhouse.projectPreset:${path}`;
    try {
      if (saving) {
        localStorage.setItem(key, JSON.stringify(read()));
        status.textContent = t('preset.saved');
        return;
      }
      const text = localStorage.getItem(key);
      if (!text) {
        status.textContent = t('preset.missing');
        return;
      }
      const preset = JSON.parse(text) as Partial<Preset> | null;
      const provider = PROVIDERS.find((choice) => choice === preset?.provider);
      if (!preset || !provider || typeof preset.role !== 'string' || typeof preset.name !== 'string')
        throw new Error('Invalid project preset');
      apply({
        provider,
        role: preset.role,
        name: preset.name.slice(0, 40),
        team: preset.team === 'build' || preset.team === 'lead' ? preset.team : undefined,
      });
      status.textContent = t('preset.loaded');
    } catch {
      status.textContent = t('preset.failed');
    }
  }

  save.addEventListener('click', () => act(true));
  load.addEventListener('click', () => act(false));
  return {
    clear: () => {
      status.textContent = '';
    },
    relabel() {
      save.textContent = t('preset.save');
      load.textContent = t('preset.load');
    },
  };
}
