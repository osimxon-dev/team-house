// The ⋯ menu's limit saving: two model choices (for workers started or resumed afterwards) and the 80% guard.
import type { WorkerModel } from '@teamhouse/shared';
import type { Bridge } from '../ipc/bridge';
import { $ } from '../utils/dom';

/** Wires the selects and shows the saved choice. */
export function setupModelControl(bridge: Bridge): void {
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
  const guard = $<HTMLInputElement>('#menu-limit-guard');
  guard.addEventListener('change', () => {
    void bridge.invoke('settings.set', { limitGuard: guard.checked });
  });
  void bridge.invoke('settings.get', {}).then((r) => {
    if (!r.ok) return;
    boxes.coordinatorModel.value = r.data.coordinatorModel ?? 'default';
    boxes.workerModel.value = r.data.workerModel ?? 'default';
    guard.checked = r.data.limitGuard ?? false;
  });
}
