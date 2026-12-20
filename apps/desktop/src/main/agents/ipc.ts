// IPC for agents: every request is validated with the shared zod schema; every reply is {ok, data|error}.
import {
  agentCommands,
  AGENT_EVENT_CHANNEL,
  type AgentCommand,
  type AgentCommandInput,
  type AgentErrorInfo,
  type AgentEvent,
  type WorkerModel,
  type WorkerPermissionMode,
} from '@teamhouse/shared';
import { basename } from 'node:path';
import type { Logger } from '../log.js';
import type { SqliteStore } from '../store.js';
import type { VoiceService } from '../voice/service.js';
import { AgentError, resolveFolder, type AgentManager } from './manager.js';
import { bugReportUrl } from '../bugReport.js';

export interface IpcLike {
  handle(channel: string, listener: (event: { senderFrame?: { url: string } | null }, input: unknown) => unknown): void;
}
export interface Broadcaster {
  send(channel: string, event: AgentEvent): void;
}

type Result = { ok: true; data: unknown } | { ok: false; error: AgentErrorInfo };
const fail = (code: string, message: string): Result => ({ ok: false, error: { code, message } });
/** An AgentError as the renderer sees it: `reason` and `detail` only when set, so old callers see the same shape. */
const failWith = (e: AgentError): Result => ({
  ok: false,
  error: {
    code: e.code,
    message: e.message,
    ...(e.reason ? { reason: e.reason } : {}),
    ...(e.detail !== undefined ? { detail: e.detail } : {}),
  },
});

/** Our packaged page (file:) or, in dev, exactly the dev server origin. A prefix match would accept localhost:5173.evil.test. */
export const isOwnFrame = (url: string | undefined, devUrl: string | undefined): boolean => {
  if (!url) return false;
  try {
    const u = new URL(url);
    if (u.protocol === 'file:') return true;
    return !!devUrl && u.origin === new URL(devUrl).origin;
  } catch {
    return false;
  }
};

export interface IpcOptions {
  devUrl?: string;
  store?: SqliteStore;
  /** Opens the system folder dialog; resolves to the chosen path or null when cancelled. */
  pickFolder?: () => Promise<string | null>;
  /** Saves text to a path explicitly chosen by the user. */
  saveText?: (text: string, kind: 'chat' | 'summary') => Promise<boolean>;
  /** Runs the doctor checks (first-run and doctor.run). */
  doctor?: () => Promise<{ id: string; ok: boolean; detail: string }[]>;
  /** Shows the error log file in the system file manager (`logs.open`). */
  openLogs?: () => Promise<void> | void;
  /** Opens a URL from our own code in the user's browser (`app.reportBug`). */
  openExternal?: (url: string) => Promise<void>;
  appVersion?: string;
  /** Push-to-talk: models, download and recognition (`voice.*`). */
  voice?: VoiceService;
  log?: Logger;
}

export function registerAgentIpc(ipc: IpcLike, manager: AgentManager, opts: IpcOptions = {}): void {
  const store = opts.store;
  const needStore = (): SqliteStore => {
    if (!store) throw new AgentError('internal', 'storage is not available');
    return store;
  };
  const needVoice = (): VoiceService => {
    if (!opts.voice) throw new AgentError('internal', 'voice input is not available');
    return opts.voice;
  };
  const run: { [C in AgentCommand]?: (input: never) => Promise<unknown> | unknown } = {
    'agent.spawn': (i: { projectPath: string }) => manager.spawn(i),
    'agents.list': () => manager.list(),
    'agent.resume': (i: { sessionId: string }) => manager.resume(i.sessionId),
    'history.list': () => manager.history(),
    'history.remove': (i: { sessionId: string }) => {
      manager.forget(i.sessionId);
      return {};
    },
    'agent.kill': (i: { id: string }) => {
      manager.kill(i.id);
      return {};
    },
    'terminal.input': (i: { id: string; data: string }) => {
      manager.input(i.id, i.data);
      return {};
    },
    'terminal.resize': (i: { id: string; cols: number; rows: number }) => {
      manager.resize(i.id, i.cols, i.rows);
      return {};
    },
    'terminal.replay': (i: { id: string }) => manager.replay(i.id),
    'chat.send': (i: { text: string; mode: 'chat' | 'command'; to?: string }) =>
      manager.sendChat(i.text, i.to ?? 'all', i.mode),
    'plan.cancel': (i: { planId: string }) => {
      manager.cancelPlan(i.planId);
      return {};
    },
    'plan.approve': (i: { planId: string }) => {
      manager.approvePlan(i.planId);
      return {};
    },
    'team.stop': (i: { kill?: boolean }) => {
      manager.stopTeam(i.kill === true);
      return {};
    },
    'permission.answer': (i: { requestId: string; allow: boolean }) => {
      manager.answerPermission(i.requestId, i.allow);
      return {};
    },
    'change.list': (i: { sessionId?: string }) => manager.changeList(i.sessionId),
    'change.revert': (i: { sessionId: string; paths?: string[]; force: boolean }) =>
      manager.changeRevert(i.sessionId, i.paths, i.force),
    'change.prPreview': (i: { sessionId: string }) => manager.prPreview(i.sessionId),
    'change.openPr': (i: AgentCommandInput<'change.openPr'>) => manager.openPr(i.sessionId, i.title, i.review),
    'doctor.run': async () => {
      if (!opts.doctor) throw new AgentError('internal', 'doctor is not available');
      return { checks: await opts.doctor() };
    },
    'review.request': (i: AgentCommandInput<'review.request'>) => manager.requestReview(i.authorId, i.reviewerId),
    'chat.history': (i: { limit?: number }) => manager.chatHistory(i.limit),
    'chat.export': async () => {
      if (!opts.saveText) throw new AgentError('internal', 'saving chat is unavailable');
      const db = needStore();
      const messages = db.recentMessages(-1); // SQLite LIMIT -1 returns every message from this run.
      if (!messages.length) return { saved: false };
      const names = new Map([
        ['user', 'You'],
        ['system', 'TeamHouse'],
        ['all', 'Everyone'],
      ]);
      const name = (id: string): string => {
        const label = names.get(id) ?? db.getSession(id)?.name ?? id;
        names.set(id, label);
        return label.replace(/[\r\n]+/g, ' ');
      };
      const transcript = messages.map((m) => `[${m.at}] ${name(m.from)} → ${name(m.to)}\n${m.text}`).join('\n\n');
      return { saved: await opts.saveText(`TeamHouse chat\n\n${transcript}\n`, 'chat') };
    },
    'plan.export': async ({ planId }: AgentCommandInput<'plan.export'>) => {
      if (!opts.saveText) throw new AgentError('internal', 'saving a session summary is unavailable');
      const db = needStore();
      const plan = db.getPlan(planId);
      if (!plan || !['done', 'stopped', 'cancelled'].includes(plan.status))
        throw new AgentError('conflict', 'Finish or stop the plan before exporting its summary.');
      const tasks = db.tasksOf(planId);
      const workers = new Map<string, string>();
      const lines = tasks.map((task) => {
        const assignee = task.assignee;
        if (assignee && !workers.has(assignee)) workers.set(assignee, db.getSession(assignee)?.name ?? assignee);
        const name = assignee ? workers.get(assignee) : 'Unassigned';
        return [`- ${task.title} [${task.status}] — ${name}`, task.result].filter(Boolean).join('\n  ');
      });
      const { createdAt, endedAt } = plan;
      const within = (at: string): boolean => !!endedAt && at >= createdAt && at <= endedAt;
      const files = endedAt
        ? [...workers].flatMap(([id, name]) =>
            db
              .changesOf(id)
              .filter((change) => change.afterHash !== undefined && (within(change.firstAt) || within(change.lastAt)))
              .map((change) => `- ${name} — ${change.path}`),
          )
        : [];
      const summary = [
        'TeamHouse session summary',
        `Plan status: ${plan.status}`,
        `Started: ${createdAt}`,
        ...(endedAt ? [`Ended: ${endedAt}`] : []),
        '',
        'Tasks',
        ...(lines.length ? lines : ['No tasks recorded.']),
        '',
        'Files tracked for assigned workers during the plan',
        ...(files.length
          ? files
          : [endedAt ? 'No tracked files recorded in this period.' : 'This plan has no saved end time.']),
        '',
      ].join('\n');
      return { saved: await opts.saveText(summary, 'summary') };
    },
    'projects.list': () => needStore().listProjects(),
    'projects.add': async (i: { path: string }) => {
      const real = await resolveFolder(i.path);
      needStore().touchProject(real, basename(real));
      return {};
    },
    'projects.pick': async () => {
      if (!opts.pickFolder) throw new AgentError('internal', 'folder dialog is not available');
      const picked = await opts.pickFolder();
      return picked ? resolveFolder(picked) : null;
    },
    'settings.get': () => needStore().getSettings(),
    'settings.set': (i: {
      locale?: 'uz' | 'en' | 'ru';
      skipPermissions?: boolean;
      permissionMode?: WorkerPermissionMode;
      notifications?: boolean;
      sounds?: boolean;
      voiceLang?: 'uz' | 'en' | 'ru';
      voiceAutoSend?: boolean;
      coordinatorModel?: WorkerModel;
      workerModel?: WorkerModel;
      limitGuard?: boolean;
      worktrees?: boolean;
      savingMode?: boolean;
    }) => {
      // `--dangerously-skip-permissions` is never enabled (project rule), so turning it on is refused instead of silently ignored.
      // Modes without prompts (bypassPermissions, auto, dontAsk) are not in the schema: they fail validation before this runs.
      if (i.skipPermissions === true)
        throw new AgentError(
          'validation',
          'skipPermissions cannot be enabled: TeamHouse never starts Claude without permission prompts',
          'unsafe_permissions',
        );
      needStore().setSettings({
        ...(i.locale ? { locale: i.locale } : {}),
        ...(i.skipPermissions === false ? { skipPermissions: false } : {}),
        ...(i.permissionMode ? { permissionMode: i.permissionMode } : {}),
        ...(i.notifications !== undefined ? { notifications: i.notifications } : {}),
        ...(i.sounds !== undefined ? { sounds: i.sounds } : {}),
        ...(i.voiceLang ? { voiceLang: i.voiceLang } : {}),
        ...(i.voiceAutoSend !== undefined ? { voiceAutoSend: i.voiceAutoSend } : {}),
        ...(i.coordinatorModel ? { coordinatorModel: i.coordinatorModel } : {}),
        ...(i.workerModel ? { workerModel: i.workerModel } : {}),
        ...(i.limitGuard !== undefined ? { limitGuard: i.limitGuard } : {}),
        ...(i.worktrees !== undefined ? { worktrees: i.worktrees } : {}),
        ...(i.savingMode !== undefined ? { savingMode: i.savingMode } : {}),
      });
      return {};
    },
    'voice.status': () => needVoice().status(),
    'voice.download': (i: { lang: 'uz' | 'en' | 'ru' }) => {
      needVoice().startDownload(i.lang);
      return {};
    },
    'voice.cancelDownload': () => {
      needVoice().cancelDownload();
      return {};
    },
    'voice.remove': async (i: { lang: 'uz' | 'en' | 'ru' }) => {
      await needVoice().remove(i.lang);
      return {};
    },
    'voice.transcribe': (i: { lang: 'uz' | 'en' | 'ru'; pcm: Uint8Array }) => needVoice().transcribe(i.lang, i.pcm),
    'app.reportBug': async (i: { title: string; text: string }) => {
      if (!opts.openExternal) throw new AgentError('internal', 'the browser cannot be opened here');
      const info = {
        version: opts.appVersion ?? '?',
        platform: `${process.platform} ${process.arch}`,
        electron: process.versions.electron ?? '?',
      };
      await opts.openExternal(bugReportUrl(i.title, i.text, info));
      return {};
    },
    'logs.open': async () => {
      if (!opts.openLogs) throw new AgentError('internal', 'the log folder cannot be opened here');
      await opts.openLogs();
      return {};
    },
  };
  for (const name of Object.keys(agentCommands) as AgentCommand[]) {
    ipc.handle(`teamhouse:${name}`, async (event, raw) => {
      if (!isOwnFrame(event.senderFrame?.url, opts.devUrl)) return fail('permission_denied', 'untrusted sender');
      const parsed = agentCommands[name].input.safeParse(raw);
      if (!parsed.success) return fail('validation', parsed.error.issues[0]?.message ?? 'invalid input');
      const impl = run[name];
      if (!impl) return fail('internal', `${name} is not implemented yet`);
      try {
        const data = await (impl as (i: unknown) => unknown)(parsed.data);
        return { ok: true, data } satisfies Result;
      } catch (e) {
        if (e instanceof AgentError) return failWith(e);
        opts.log?.error('ipc', `${name} failed: ${e instanceof Error ? e.message : 'unknown error'}`);
        return fail('internal', e instanceof Error ? e.message : 'unknown error');
      }
    });
  }
}

export const broadcast =
  (target: Broadcaster) =>
  (event: AgentEvent): void =>
    target.send(AGENT_EVENT_CHANNEL, event);
