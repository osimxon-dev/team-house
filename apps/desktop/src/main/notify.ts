import type { AgentEvent } from '@teamhouse/shared';

export type NotifyKind =
  | 'permission_requested'
  | 'question_asked'
  | 'turn_done'
  | 'turn_failed'
  | 'not_started'
  | 'plan_proposed'
  | 'plan_done'
  | 'task_failed';

export interface NotifyEvent {
  kind: NotifyKind;
  workerId: string;
  workerName: string;
}

export interface NotificationContent {
  title: string;
  body: string;
}

export interface NotificationLike {
  on(event: 'click', listener: () => void): void;
  show(): void;
}

export interface NotifierDeps {
  isSupported: () => boolean;
  isFocused: () => boolean;
  isEnabled: () => boolean;
  createNotification: (opts: NotificationContent) => NotificationLike;
  /** The person clicked the notification. */
  open: (event: NotifyEvent) => void;
  now?: () => number;
}

const COOLDOWN_MS = 30_000;

const MESSAGES: Record<NotifyKind, { title: string; body: (name: string) => string }> = {
  permission_requested: { title: 'Permission needed', body: (name) => `${name} is asking for permission` },
  question_asked: { title: 'Question in terminal', body: (name) => `${name} is waiting for an answer` },
  turn_done: { title: 'Worker finished', body: (name) => `${name} has finished and waits for you` },
  turn_failed: { title: 'Worker stopped', body: (name) => `${name} could not go on` },
  not_started: { title: 'Question in terminal', body: (name) => `${name} is waiting for an answer` },
  plan_proposed: { title: 'Plan ready', body: (name) => `${name} is waiting for plan approval` },
  plan_done: { title: 'Plan finished', body: (name) => `${name}: the plan is over, see the results` },
  task_failed: { title: 'Task failed', body: (name) => `${name}: task failed` },
};

/** Pure formatter: maps an agent notification event to a short title/body without sensitive details. */
export function formatNotification(event: NotifyEvent): NotificationContent | null {
  const entry = MESSAGES[event.kind];
  if (!entry) return null;
  const name = event.workerName.trim();
  if (!name) return null;
  return { title: entry.title, body: entry.body(name) };
}

/** Where the answer to a notification is: a click on it leads there. */
export function viewFor(event: NotifyEvent): Extract<AgentEvent, { type: 'notification.opened' }>['payload'] {
  switch (event.kind) {
    case 'permission_requested':
      return { view: 'permissions' };
    case 'plan_proposed':
    case 'plan_done':
    case 'task_failed':
      return { view: 'chat' };
    default:
      return { view: 'terminal', sessionId: event.workerId };
  }
}

/** Creates a rate-limited desktop notifier that only fires when supported, enabled, and the window is unfocused. */
export function createNotifier(deps: NotifierDeps): { notify(event: NotifyEvent): boolean } {
  const lastShown = new Map<string, number>();
  const now = deps.now ?? Date.now;

  return {
    notify(event: NotifyEvent): boolean {
      if (!deps.isSupported() || deps.isFocused() || !deps.isEnabled()) return false;
      const content = formatNotification(event);
      if (!content) return false;

      const key = `${event.workerId}:${event.kind}`;
      const ts = now();
      const prev = lastShown.get(key);
      if (prev !== undefined && ts - prev < COOLDOWN_MS) return false;

      lastShown.set(key, ts);
      const n = deps.createNotification(content);
      n.on('click', () => deps.open(event));
      n.show();
      return true;
    },
  };
}
