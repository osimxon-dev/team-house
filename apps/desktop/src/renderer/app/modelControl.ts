// The ⋯ menu's limit saving: saving mode, the 80% guard and two model choices (workers started or resumed afterwards).
import type { WorkerModel } from '@teamhouse/shared';
import type { Bridge } from '../ipc/bridge';
import { $ } from '../utils/dom';
import { setupSettingsPage } from './settingsPage';

/** Wires the selects and shows the saved choice. */
export function setupModelControl(bridge: Bridge): void {
  setupSettingsPage(bridge);
  const boxes = {
    coordinatorModel: $<HTMLSelectElement>('#menu-model-coordinator'),
    workerModel: $<HTMLSelectElement>('#menu-model-worker'),
  };
  // The text of `default` is translated by applyLabels, which runs after this.
  for (const box of Object.values(boxes))
    for (const value of ['default', 'opus', 'sonnet', 'haiku'])
      box.add(new Option(value.charAt(0).toUpperCase() + value.slice(1), value));
  for (const [key, box] of Object.entries(boxes))
    box.addEventListener('change', () => {
      void bridge.invoke('settings.set', { [key]: box.value as WorkerModel });
    });
  const trees = $<HTMLInputElement>('#menu-worktrees');
  trees.addEventListener('change', () => {
    void bridge.invoke('settings.set', { worktrees: trees.checked });
  });
  const guard = $<HTMLInputElement>('#menu-limit-guard');
  const saving = $<HTMLInputElement>('#menu-saving-mode');
  // The group's heading and what saving mode does; applyLabels gives them their text.
  const heading = Object.assign(document.createElement('span'), {
    id: 'menu-limit-heading',
    className: 'menu-heading',
  });
  const hint = Object.assign(document.createElement('span'), { id: 'menu-saving-hint', className: 'menu-hint' });
  saving.parentElement!.before(heading);
  saving.parentElement!.after(hint);
  // Saving mode includes the guard, so its box shows that; the user's own choice comes back when the mode is off.
  let guardChoice = false;
  const showGuard = (): void => {
    guard.checked = saving.checked || guardChoice;
    guard.disabled = saving.checked;
  };
  guard.addEventListener('change', () => {
    guardChoice = guard.checked;
    void bridge.invoke('settings.set', { limitGuard: guard.checked });
  });
  // The same switch as a button in the header: one click turns saving mode on or off.
  const button = $<HTMLButtonElement>('#btn-saving');
  const showButton = (): void => button.setAttribute('aria-pressed', String(saving.checked));
  button.addEventListener('click', () => {
    saving.checked = !saving.checked;
    saving.dispatchEvent(new Event('change'));
  });
  saving.addEventListener('change', () => {
    showButton();
    showGuard();
    void bridge.invoke('settings.set', { savingMode: saving.checked });
  });
  void bridge.invoke('settings.get', {}).then((r) => {
    if (!r.ok) return;
    boxes.coordinatorModel.value = r.data.coordinatorModel ?? 'default';
    boxes.workerModel.value = r.data.workerModel ?? 'default';
    guardChoice = r.data.limitGuard ?? false;
    saving.checked = r.data.savingMode ?? false;
    showButton();
    trees.checked = r.data.worktrees ?? false;
    showGuard();
  });
}
