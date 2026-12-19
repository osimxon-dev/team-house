// Every user-visible string of the renderer lives in locales/en.json: the app is English only.
import type { AgentStatus } from '@teamhouse/shared';
import en from './locales/en.json';

export type Locale = 'en';

export const DICTS: Record<Locale, Record<string, string>> = { en };

/** "{n} workers · {m} working". */
export function summaryText(total: number, working: number): string {
  if (total === 0) return DICTS.en['summary.none'] as string;
  return `${total} ${total === 1 ? 'worker' : 'workers'} · ${working} working`;
}

export function getLocale(): Locale {
  return 'en';
}

export function t(key: string, vars: Record<string, string | number> = {}): string {
  const raw = DICTS.en[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}
export const statusLabel = (s: AgentStatus): string => t(`status.${s}`);
