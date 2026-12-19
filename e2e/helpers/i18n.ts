// The app's own translation file, so the tests compare what is on screen with the exact text the app shows.
import en from '../../apps/desktop/src/renderer/i18n/locales/en.json';

export type Key = keyof typeof en;

/** The text of `key`, with `{name}` placeholders filled in, the way the app's t() does it. */
export function tr(key: Key, vars: Record<string, string> = {}): string {
  return en[key].replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);
}
