// "Stop worker" ends a real session, so it asks once: the first press names the worker, a second one within a few seconds stops it.
import { t } from '../i18n';

/** Time to press again before the button goes back. */
export const STOP_CONFIRM_MS = 5000;

export function setupStopButton(
  btn: HTMLButtonElement,
  selected: () => { id: string; name: string } | undefined,
  stop: (id: string) => void,
  announce: (text: string) => void,
): void {
  let asked: string | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const reset = (): void => {
    clearTimeout(timer);
    asked = null;
    btn.textContent = t('bar.stop');
    btn.removeAttribute('data-asked');
  };
  btn.addEventListener('blur', reset);
  btn.addEventListener('click', () => {
    const a = selected();
    if (!a) return;
    const again = asked === a.id; // another worker may have been chosen in between: ask again
    reset();
    if (again) return stop(a.id);
    asked = a.id;
    btn.dataset['asked'] = '';
    btn.textContent = t('bar.stopSure', { name: a.name });
    announce(btn.textContent);
    timer = setTimeout(reset, STOP_CONFIRM_MS);
  });
}
