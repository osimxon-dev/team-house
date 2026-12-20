// Plan card above the chat: the coordinator's tasks and the approve button. Tasks run only after the user approves.
import type { PlanInfo } from '@teamhouse/shared';
import type { Bridge } from '../ipc/bridge';
import { errorText } from '../ipc/errors';
import { t } from '../i18n';
import { planCanApprove } from './chatModel';

export interface PlanCard {
  /** Shows this plan (from `plan.updated`). */
  set(plan: PlanInfo): void;
  /** Draws the card again (after a language change). */
  render(): void;
}

export function mountPlanCard(root: HTMLElement, bridge: Bridge, announce: (msg: string) => void): PlanCard {
  const planEl = root.querySelector<HTMLElement>('[data-plan]')!;
  const planTitle = root.querySelector<HTMLElement>('[data-plan-title]')!;
  const planStatus = root.querySelector<HTMLElement>('[data-plan-status]')!;
  const progress = root.querySelector<HTMLElement>('[data-plan-progress]')!;
  const planHint = root.querySelector<HTMLElement>('[data-plan-hint]')!;
  const planTasks = root.querySelector<HTMLOListElement>('[data-plan-tasks]')!;
  const planErr = root.querySelector<HTMLElement>('[data-plan-error]')!;
  const approveBtn = root.querySelector<HTMLButtonElement>('[data-plan-approve]')!;

  const exportBtn = root.querySelector<HTMLButtonElement>('[data-plan-export]')!;
  const stopBtn = root.querySelector<HTMLButtonElement>('[data-plan-stop]')!;

  let plan: PlanInfo | undefined;
  let busy = false;

  function taskRow(task: PlanInfo['tasks'][number], titles: ReadonlyMap<string, string>): HTMLLIElement {
    const li = document.createElement('li');
    const line = document.createElement('div');
    line.className = 'task-line';
    const title = document.createElement('span');
    title.textContent = task.title;
    const status = document.createElement('span');
    status.className = 'task-status';
    status.textContent = t(`task.${task.status}`);
    line.append(title, status);
    li.append(line);
    if (task.brief) {
      const brief = document.createElement('p');
      brief.className = 'task-brief';
      brief.textContent = task.brief;
      li.append(brief);
    }
    if (task.acceptance) {
      const acc = document.createElement('p');
      acc.className = 'task-acceptance';
      acc.textContent = t('plan.acceptance', { text: task.acceptance });
      li.append(acc);
    }
    const assignee = task.assigneeName ?? task.assigneeId?.slice(0, 8) ?? t('plan.unassigned');
    const dependencies = task.dependsOn.map((key) => titles.get(key) ?? key);
    const details = [t('plan.assignee', { name: assignee })];
    if (dependencies.length) details.push(t('plan.dependencies', { tasks: dependencies.join(', ') }));
    if (task.result) details.push(t('plan.result', { text: task.result }));
    for (const text of details) {
      const detail = document.createElement('p');
      detail.className = 'task-detail';
      detail.textContent = text;
      li.append(detail);
    }
    return li;
  }

  function renderPlan(): void {
    planEl.hidden = !plan;
    if (!plan) return;
    planEl.dataset['status'] = plan.status;
    planTitle.textContent = t('plan.title');
    planStatus.textContent = t(`plan.status.${plan.status}`);
    progress.hidden = plan.tasks.length === 0;
    progress.textContent = t('plan.progress', {
      done: plan.tasks.filter((task) => task.status === 'done').length,
      total: plan.tasks.length,
    });
    const waiting = planCanApprove(plan);
    const running = plan.status === 'approved';
    planHint.hidden = !waiting && !running;
    planHint.textContent = t(running ? 'plan.stopHint' : 'plan.hint');
    stopBtn.hidden = !waiting && !running && plan.status !== 'draft';
    stopBtn.textContent = t(running ? 'plan.stopTeam' : 'plan.cancel');
    stopBtn.disabled = busy;
    const titles = new Map(plan.tasks.map((task) => [task.key, task.title]));
    planTasks.replaceChildren(...plan.tasks.map((task) => taskRow(task, titles)));
    approveBtn.hidden = !waiting;
    approveBtn.textContent = t('plan.approve');
    approveBtn.disabled = busy;
    exportBtn.hidden = bridge.demo || !['done', 'stopped', 'cancelled'].includes(plan.status);
    exportBtn.textContent = t('plan.export');
    exportBtn.disabled = busy;
  }

  function act(action: 'approve' | 'stop'): void {
    if (!plan || busy) return;
    const { id, status } = plan;
    if (action === 'approve' ? status !== 'proposed' : !['draft', 'proposed', 'approved'].includes(status)) return;
    busy = true;
    planErr.hidden = true;
    renderPlan();
    const result =
      action === 'approve'
        ? bridge.invoke('plan.approve', { planId: id })
        : status === 'approved'
          ? bridge.invoke('team.stop', {})
          : bridge.invoke('plan.cancel', { planId: id });
    void result.then((r) => {
      busy = false;
      if (!r.ok) {
        planErr.textContent = t('plan.actionError', { msg: errorText(r.error) });
        planErr.hidden = false;
        announce(planErr.textContent);
      }
      renderPlan();
    });
  }

  exportBtn.addEventListener('click', () => {
    if (!plan || busy) return;
    busy = true;
    planErr.hidden = true;
    renderPlan();
    void bridge.invoke('plan.export', { planId: plan.id }).then((r) => {
      busy = false;
      if (r.ok) {
        if (r.data.saved) announce(t('plan.exported'));
      } else {
        planErr.textContent = t('plan.exportError', { message: r.error.message });
        planErr.hidden = false;
        announce(planErr.textContent);
      }
      renderPlan();
    });
  });
  approveBtn.addEventListener('click', () => act('approve'));
  stopBtn.addEventListener('click', () => act('stop'));

  return {
    set(p) {
      plan = p;
      renderPlan();
    },
    render: renderPlan,
  };
}
