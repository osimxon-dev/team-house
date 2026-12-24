// Local control API for the `teamhouse` terminal CLI (docs/reports/cli-plan.md).
// 127.0.0.1 only, its own token (never the hook token: workers can read that one). The port and token are written to
// <userData>/cli.json (0600). There is no route that answers a permission request of the app's own. The one way to answer
// one from a terminal is `attach`: it is the worker's real terminal, exactly what `claude` shows when run by hand, and while
// it is attached TeamHouse does not hold that worker's requests (the owner's decision, docs/reports/cli-attach.md).
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { agentProviders, type AgentEvent, type AgentProvider, type AgentSession } from '@teamhouse/shared';
import { AgentError, type AgentManager } from './agents/manager.js';

export const CONTROL_API_VERSION = 1;
export const CONTROL_FILE = 'cli.json';
/** Every message that comes in through this API starts with this, so nobody can pass it off as the owner's own words. */
export const CLI_PREFIX = '[from CLI] ';
export const MAX_BODY = 64 * 1024;
export const MAX_TEXT = 8000;
export const MAX_NAME = 60;
export const RATE_LIMIT = 30;
export const RATE_WINDOW_MS = 60_000;
/** How many chat messages `GET /v1/chat` returns. */
export const CHAT_LIMIT = 100;
/** Typed keys and resizes per minute (a paste is one request; this only stops a runaway loop). */
export const INPUT_LIMIT = 3000;
export const MAX_INPUT = 20_000;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface ControlDeps {
  manager: Pick<
    AgentManager,
    | 'list'
    | 'spawn'
    | 'kill'
    | 'sendChat'
    | 'chatHistory'
    | 'pendingPermissionEvents'
    | 'replay'
    | 'input'
    | 'resize'
    | 'attachTerminal'
  >;
  /** Brings the main window to the front. */
  focusWindow: () => void;
  /** Every event the manager emits, as it happens. Returns the function that stops listening. */
  subscribe: (cb: (event: AgentEvent) => void) => () => void;
  /** Ends an app whose window was never shown; false when the user has a window. */
  quitIfHidden: () => boolean;
  /** Only ever receives method, route template and status code. */
  log: { info(area: string, msg: string): void };
  version: string;
  now?: () => number;
}

export interface ControlServer {
  readonly port: number;
  readonly token: string;
  close(): Promise<void>;
}

export interface ControlFile {
  apiVersion: number;
  port: number;
  token: string;
  pid: number;
  version: string;
}

function bearerOk(header: string | undefined, token: string): boolean {
  const m = /^Bearer (.+)$/.exec(header ?? '');
  if (!m?.[1]) return false;
  const a = Buffer.from(m[1]);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

function readBody(req: IncomingMessage): Promise<string | null> {
  return new Promise((resolve) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY) {
        resolve(null);
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', () => resolve(null));
  });
}

function send(res: ServerResponse, status: number, body: unknown): void {
  if (res.headersSent) return;
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(body));
}
const fail = (res: ServerResponse, status: number, code: string, message: string, reason?: string): void =>
  send(res, status, { error: { code, message, ...(reason ? { reason } : {}) } });

const summary = (a: AgentSession): Record<string, unknown> => ({
  id: a.id,
  name: a.name,
  role: a.role,
  status: a.status,
  projectPath: a.projectPath,
  isCoordinator: a.isCoordinator,
  startedAt: a.startedAt,
  provider: a.provider ?? 'claude',
  ...(a.activity
    ? { activity: { tool: a.activity.tool, ...(a.activity.target ? { target: a.activity.target } : {}) } }
    : {}),
});

/** Parses a JSON object body and rejects unknown keys, so a field like `mode` can never slip through. */
function parseObject(raw: string, allowed: readonly string[]): Record<string, unknown> | null {
  try {
    const v: unknown = JSON.parse(raw);
    if (v === null || typeof v !== 'object' || Array.isArray(v)) return null;
    const o = v as Record<string, unknown>;
    return Object.keys(o).every((k) => allowed.includes(k)) ? o : null;
  } catch {
    return null;
  }
}

/** `error` is a worker whose last turn failed: its terminal is open and waits for the person. */
const isRunning = (a: AgentSession): boolean => a.status !== 'exited';

export async function startControlServer(deps: ControlDeps): Promise<ControlServer> {
  const token = randomBytes(24).toString('hex');
  const now = deps.now ?? Date.now;
  const startedAt = now();
  let port = 0;
  let recent: number[] = [];
  /** At most RATE_LIMIT changing requests (add, send) per minute. */
  const limited = (): boolean => {
    const t = now();
    recent = recent.filter((x) => t - x < RATE_WINDOW_MS);
    if (recent.length >= RATE_LIMIT) return true;
    recent.push(t);
    return false;
  };

  let inputRecent: number[] = [];
  const inputLimited = (): boolean => {
    const t = now();
    inputRecent = inputRecent.filter((x) => t - x < RATE_WINDOW_MS);
    if (inputRecent.length >= INPUT_LIMIT) return true;
    inputRecent.push(t);
    return false;
  };

  /**
   * The worker's terminal as server-sent events: first what it has printed so far, then everything new. One JSON object
   * per `data:` line (terminal output has new lines of its own). Ends with {end} when the worker is gone.
   */
  const stream = (res: ServerResponse, id: string): void => {
    const m = deps.manager;
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    const out = (o: unknown): void => void res.write(`data: ${JSON.stringify(o)}\n\n`);
    let sent = -1; // seq of the last chunk already written
    let ready = false;
    const queue: { seq: number; data: string }[] = [];
    const detach = m.attachTerminal(id);
    let stopped = false;
    const stop = (): void => {
      if (stopped) return;
      stopped = true;
      unsubscribe();
      clearInterval(beat);
      detach();
      if (!res.writableEnded) res.end();
    };
    const unsubscribe = deps.subscribe((ev) => {
      if (ev.type === 'agent.removed' && ev.payload.id === id) {
        out({ end: 'closed' });
        return stop();
      }
      if (ev.type === 'agent.updated' && ev.payload.id === id && ev.payload.patch.status === 'exited') {
        out({ end: 'stopped' });
        return stop();
      }
      if (ev.type !== 'terminal.data' || ev.payload.id !== id) return;
      if (!ready) queue.push({ seq: ev.seq, data: ev.payload.data });
      else if (ev.seq > sent) {
        sent = ev.seq;
        out({ d: ev.payload.data });
      }
    });
    const beat = setInterval(() => void res.write(': keep-alive\n\n'), 15_000);
    res.on('close', stop);
    try {
      const replay = m.replay(id);
      if (replay.data) out({ d: replay.data });
      sent = replay.seq;
      ready = true;
      for (const q of queue) {
        if (q.seq <= sent) continue;
        sent = q.seq;
        out({ d: q.data });
      }
    } catch {
      out({ end: 'closed' });
      stop();
    }
  };

  const handle = async (req: IncomingMessage, res: ServerResponse, route: { name: string }): Promise<void> => {
    const method = req.method ?? '';
    const path = (req.url ?? '').split('?')[0] ?? '';
    if (req.headers.host !== `127.0.0.1:${port}`) return fail(res, 403, 'forbidden', 'bad host');
    if (req.headers.origin !== undefined) return fail(res, 403, 'forbidden', 'browser requests are not allowed');
    if (!bearerOk(req.headers.authorization, token)) return fail(res, 401, 'unauthorized', 'missing or wrong token');
    const m = deps.manager;

    if (method === 'GET' && path === '/v1/status') {
      route.name = '/v1/status';
      const agents = m.list();
      const byStatus: Record<string, number> = {};
      for (const a of agents) byStatus[a.status] = (byStatus[a.status] ?? 0) + 1;
      return send(res, 200, {
        apiVersion: CONTROL_API_VERSION,
        version: deps.version,
        pid: process.pid,
        uptimeSeconds: Math.max(0, Math.round((now() - startedAt) / 1000)),
        workers: { total: agents.length, running: agents.filter(isRunning).length, byStatus },
        pendingPermissions: m.pendingPermissionEvents().length,
      });
    }
    if (method === 'GET' && path === '/v1/agents') {
      route.name = '/v1/agents';
      return send(res, 200, { agents: m.list().map(summary) });
    }
    // The team chat, for the interactive terminal: the newest messages, oldest first.
    if (method === 'GET' && path === '/v1/chat') {
      route.name = '/v1/chat';
      return send(res, 200, {
        messages: m.chatHistory(CHAT_LIMIT).map(({ id, from, to, text, at }) => ({ id, from, to, text, at })),
      });
    }
    if (method === 'POST' && path === '/v1/focus') {
      route.name = '/v1/focus';
      deps.focusWindow();
      return send(res, 200, {});
    }
    if (method === 'POST' && path === '/v1/quit') {
      route.name = '/v1/quit';
      return send(res, 200, { quit: deps.quitIfHidden() });
    }
    const term = /^\/v1\/agents\/([^/]+)\/(stream|input|resize|stop)$/.exec(path);
    if (term) {
      const id = term[1] ?? '';
      const kind = term[2];
      route.name = `/v1/agents/:id/${kind}`;
      if (!UUID.test(id)) return fail(res, 400, 'validation', 'bad worker id');
      const target = m.list().find((a) => a.id === id);
      if (!target) return fail(res, 404, 'not_found', 'no such worker', 'agent_gone');
      if (!isRunning(target)) return fail(res, 409, 'conflict', 'that worker is not running', 'agent_stopped');
      if (kind === 'stream') {
        if (method !== 'GET') return fail(res, 405, 'validation', 'use GET');
        return stream(res, id);
      }
      if (method !== 'POST') return fail(res, 405, 'validation', 'use POST');
      if (!/^application\/json(;|$)/i.test(req.headers['content-type'] ?? ''))
        return fail(res, 415, 'validation', 'content-type must be application/json');
      const raw = await readBody(req);
      if (raw === null) return fail(res, 413, 'validation', 'request body too large');
      if (inputLimited()) return fail(res, 429, 'rate_limited', 'too many keystroke requests');
      try {
        if (kind === 'input') {
          const body = parseObject(raw, ['data']);
          const data = body?.['data'];
          if (!body || typeof data !== 'string' || !data || data.length > MAX_INPUT)
            return fail(res, 400, 'validation', `expected {data} with 1..${MAX_INPUT} characters`);
          m.input(id, data);
        } else if (kind === 'stop') m.kill(id);
        else {
          const body = parseObject(raw, ['cols', 'rows']);
          const cols = body?.['cols'];
          const rows = body?.['rows'];
          if (
            !body ||
            !Number.isInteger(cols) ||
            !Number.isInteger(rows) ||
            (cols as number) < 10 ||
            (cols as number) > 500 ||
            (rows as number) < 2 ||
            (rows as number) > 200
          )
            return fail(res, 400, 'validation', 'expected {cols 10..500, rows 2..200}');
          m.resize(id, cols as number, rows as number);
        }
        return send(res, 200, {});
      } catch (e) {
        if (e instanceof AgentError) return fail(res, e.code === 'not_found' ? 404 : 500, e.code, e.message, e.reason);
        return fail(res, 500, 'internal', 'internal error');
      }
    }
    const sendMatch = /^\/v1\/agents\/([^/]+)\/send$/.exec(path);
    const isAdd = method === 'POST' && path === '/v1/agents';
    const isTeam = method === 'POST' && path === '/v1/chat';
    if (method === 'POST' && (isAdd || isTeam || sendMatch)) {
      route.name = isAdd ? '/v1/agents' : isTeam ? '/v1/chat' : '/v1/agents/:id/send';
      if (!/^application\/json(;|$)/i.test(req.headers['content-type'] ?? ''))
        return fail(res, 415, 'validation', 'content-type must be application/json');
      const raw = await readBody(req);
      if (raw === null) return fail(res, 413, 'validation', 'request body too large');
      if (limited()) return fail(res, 429, 'rate_limited', `at most ${RATE_LIMIT} requests per minute`);
      try {
        if (isAdd) {
          const body = parseObject(raw, ['projectPath', 'name', 'provider']);
          const projectPath = body?.['projectPath'];
          const name = body?.['name'];
          const provider = body?.['provider'];
          if (
            !body ||
            typeof projectPath !== 'string' ||
            !projectPath ||
            projectPath.length > 4096 ||
            (name !== undefined && (typeof name !== 'string' || !name.trim() || name.length > MAX_NAME)) ||
            (provider !== undefined && !(agentProviders as readonly unknown[]).includes(provider))
          )
            return fail(res, 400, 'validation', 'expected {projectPath, name?, provider?}');
          const agent = await m.spawn({
            projectPath,
            ...(typeof name === 'string' ? { name } : {}),
            ...(provider !== undefined ? { provider: provider as AgentProvider } : {}),
          });
          return send(res, 200, { agent: summary(agent) });
        }
        const id = sendMatch?.[1] ?? '';
        const body = parseObject(raw, ['text']);
        const text = body?.['text'];
        if (!isTeam && !UUID.test(id)) return fail(res, 400, 'validation', 'bad worker id');
        if (!body || typeof text !== 'string' || !text.trim() || text.length > MAX_TEXT)
          return fail(res, 400, 'validation', `expected {text} with 1..${MAX_TEXT} characters`);
        if (isTeam) {
          m.sendChat(`${CLI_PREFIX}${text}`, 'all', 'chat');
          return send(res, 200, {});
        }
        const target = m.list().find((a) => a.id === id);
        if (!target) return fail(res, 404, 'not_found', 'no such worker', 'agent_gone');
        if (!isRunning(target)) return fail(res, 409, 'conflict', 'that worker is not running', 'agent_stopped');
        m.sendChat(`${CLI_PREFIX}${text}`, id, 'chat');
        return send(res, 200, { id });
      } catch (e) {
        if (e instanceof AgentError) {
          const status =
            e.code === 'not_found' ? 404 : e.code === 'validation' ? 400 : e.code === 'conflict' ? 409 : 500;
          return fail(res, status, e.code, e.message, e.reason);
        }
        return fail(res, 500, 'internal', 'internal error');
      }
    }
    route.name = 'unknown';
    return fail(res, 404, 'not_found', 'no such route');
  };

  const server: Server = createServer((req, res) => {
    const route = { name: 'unknown' };
    res.on('finish', () => {
      // An open `teamhouse chat` asks twice a second and an attached terminal sends every key: thousands of such lines would
      // push everything useful out of the log. What failed, and what changed something, stays.
      const routine = req.method === 'GET' || /\/(input|resize)$/.test(route.name);
      if (routine && res.statusCode === 200) return;
      // Method, route template and status only: no ids, paths, message text or tokens.
      deps.log.info('control', `${req.method ?? '?'} ${route.name} ${res.statusCode}`);
    });
    void handle(req, res, route).catch(() => fail(res, 500, 'internal', 'internal error'));
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  port = (server.address() as AddressInfo).port;
  return {
    port,
    token,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}

/** Writes <dir>/cli.json atomically with mode 0600 (temporary file, then rename). */
export async function writeControlFile(dir: string, info: ControlFile): Promise<string> {
  await mkdir(dir, { recursive: true });
  const file = join(dir, CONTROL_FILE);
  const tmp = `${file}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(info), { mode: 0o600 });
  await rename(tmp, file);
  return file;
}

/** Removes cli.json, but only if it still holds our token (another instance may have written its own). */
export function removeControlFile(dir: string, token: string): void {
  const file = join(dir, CONTROL_FILE);
  try {
    const cur = JSON.parse(readFileSync(file, 'utf8')) as Partial<ControlFile>;
    if (cur.token === token) rmSync(file, { force: true });
  } catch {
    /* gone or unreadable: nothing to remove */
  }
}
