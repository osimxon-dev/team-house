// Tracks token usage per worker and per task from AgentEvent stream. Pure, no DOM.
import type { AgentEvent } from '@teamhouse/shared';

export interface WorkerUsage {
  sessionId: string;
  name: string;
  role: string;
  inputTokens: number;
  outputTokens: number;
  active: boolean;
}

export interface TaskUsage {
  id: string;
  title: string;
  status: string;
  assigneeId?: string;
  inputTokens: number;
  outputTokens: number;
}

const ACTIVE_TASK_STATUSES = new Set(['claimed', 'running', 'review']);

export class UsageTracker {
  private workers = new Map<string, WorkerUsage>();
  private tasks = new Map<string, TaskUsage>();
  private taskOrder: string[] = [];

  apply(e: AgentEvent): void {
    switch (e.type) {
      case 'agents.snapshot':
        for (const w of this.workers.values()) w.active = false;
        for (const a of e.payload.agents) this.upsertWorker(a.id, a.name, a.role, true);
        break;
      case 'agent.added':
        this.upsertWorker(e.payload.id, e.payload.name, e.payload.role, true);
        break;
      case 'agent.updated': {
        const w = this.workers.get(e.payload.id);
        if (w) {
          if (e.payload.patch.name !== undefined) w.name = e.payload.patch.name;
          if (e.payload.patch.role !== undefined) w.role = e.payload.patch.role;
        }
        break;
      }
      case 'agent.removed': {
        const w = this.workers.get(e.payload.id);
        if (w) w.active = false;
        break;
      }
      case 'plan.updated':
        for (const t of e.payload.tasks) this.upsertTask(t.id, t.title, t.status, t.assigneeId);
        break;
      case 'task.updated':
        this.upsertTask(e.payload.id, e.payload.title, e.payload.status, e.payload.assigneeId);
        break;
      case 'usage.updated': {
        const sid = e.payload.sessionId;
        if (!sid) break;
        const prev = this.workers.get(sid);
        const prevIn = prev?.inputTokens ?? 0;
        const prevOut = prev?.outputTokens ?? 0;
        const nextIn = e.payload.inputTokens;
        const nextOut = e.payload.outputTokens;
        if (prev) {
          prev.inputTokens = nextIn;
          prev.outputTokens = nextOut;
        } else {
          this.workers.set(sid, {
            sessionId: sid,
            name: sid.slice(0, 8),
            role: '',
            inputTokens: nextIn,
            outputTokens: nextOut,
            active: true,
          });
        }
        const deltaIn = Math.max(0, nextIn - prevIn);
        const deltaOut = Math.max(0, nextOut - prevOut);
        if (deltaIn > 0 || deltaOut > 0) {
          const activeTask = this.findActiveTask(sid);
          if (activeTask) {
            activeTask.inputTokens += deltaIn;
            activeTask.outputTokens += deltaOut;
          }
        }
        break;
      }
    }
  }

  workerUsages(): WorkerUsage[] {
    return [...this.workers.values()].sort(
      (a, b) => b.inputTokens + b.outputTokens - (a.inputTokens + a.outputTokens),
    );
  }

  taskUsages(): TaskUsage[] {
    return this.taskOrder.map((id) => this.tasks.get(id)!).filter(Boolean);
  }

  private upsertWorker(sessionId: string, name: string, role: string, active: boolean): void {
    const cur = this.workers.get(sessionId);
    if (cur) {
      cur.name = name;
      cur.role = role;
      cur.active = active;
    } else {
      this.workers.set(sessionId, { sessionId, name, role, inputTokens: 0, outputTokens: 0, active });
    }
  }

  private upsertTask(id: string, title: string, status: string, assigneeId?: string): void {
    const cur = this.tasks.get(id);
    if (cur) {
      cur.title = title;
      cur.status = status;
      if (assigneeId !== undefined) cur.assigneeId = assigneeId;
    } else {
      this.tasks.set(id, { id, title, status, ...(assigneeId ? { assigneeId } : {}), inputTokens: 0, outputTokens: 0 });
    }
    // Move to end so the most recently updated active task is found first.
    this.taskOrder = [...this.taskOrder.filter((x) => x !== id), id];
  }

  private findActiveTask(sessionId: string): TaskUsage | undefined {
    for (let i = this.taskOrder.length - 1; i >= 0; i--) {
      const t = this.tasks.get(this.taskOrder[i]!);
      if (t && t.assigneeId === sessionId && ACTIVE_TASK_STATUSES.has(t.status)) return t;
    }
    return undefined;
  }
}
