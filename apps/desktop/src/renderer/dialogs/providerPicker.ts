// The "AI tool" choice of the add dialog. Only Claude has the full integration, so for the others a line says what is
// missing, and the coordinator role is off: a coordinator works through the team tools, which only Claude gets.
import type { AgentProvider } from '@teamhouse/shared';
import { providerName } from '../agents/providerBadge';
import { t } from '../i18n';

export const PROVIDERS: AgentProvider[] = ['claude', 'codex', 'gemini', 'agy'];

/** Put above the role field. `relabel` runs after the role options are (re)built. */
export function createProviderPicker(role: HTMLSelectElement): {
  field: HTMLElement;
  value(): AgentProvider;
  set(provider: AgentProvider): void;
  relabel(): void;
} {
  const field = document.createElement('label');
  const title = document.createElement('span');
  const select = document.createElement('select');
  select.name = 'provider';
  select.append(...PROVIDERS.map((p) => new Option(providerName(p), p)));
  const hint = document.createElement('span');
  field.append(title, select, hint);
  role.parentElement!.before(field);
  const value = (): AgentProvider => select.value as AgentProvider;
  const sync = (): void => {
    const claude = value() === 'claude';
    hint.hidden = claude;
    const coordinator = role.querySelector<HTMLOptionElement>('option[value="coordinator"]');
    if (coordinator) coordinator.disabled = !claude;
    if (!claude && role.value === 'coordinator') role.value = 'developer';
  };
  select.addEventListener('change', sync);
  return {
    field,
    value,
    set(provider) {
      select.value = provider;
      sync();
    },
    relabel() {
      title.textContent = t('add.provider');
      hint.textContent = t('add.providerHint');
      sync();
    },
  };
}
