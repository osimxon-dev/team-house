import { request } from 'node:http';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AgentEvent, AgentSession } from '@teamhouse/shared';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AgentError } from '../src/main/agents/manager.js';
import {
  CLI_PREFIX,
  CONTROL_FILE,
  RATE_LIMIT,
  RATE_WINDOW_MS,
  removeControlFile,
  startControlServer,
  writeControlFile,
  type ControlDeps,
  type ControlServer,
} from '../src/main/control.js';

const A = '3f6c1a52-8d0e-4b7a-9c11-0a1b2c3d4e51';
const B = '9a8b7c6d-1111-4222-8333-444455556666';
const session = (id: string, status: AgentSession['status'] = 'idle'): AgentSession => ({
  id,
  name: id === A ? 'Mira' : 'Bek',
  role: 'worker',
  projectPath: '/work/a',
  spriteKey: 'worker-1',
  status,
  isCoordinator: false,
  startedAt: '2026-12-09T10:00:00.000Z',
});

let server: ControlServer;
let tmp: string;
let agents: AgentSession[];
let chats: { text: string; to: string; mode?: string }[];
let spawned: unknown[];
let logs: string[];
let focused: number;
let clock: number;
let spawnError: Error | null;
let typed: { id: string; data: string }[];
let resized: { id: string; cols: number; rows: number }[];
let attachedNow: number;
let stopped: string[];
let listeners: Set<(e: AgentEvent) => void>;
const emit = (e: AgentEvent): void => listeners.forEach((l) => l(e));

async function start(): Promise<void> {
  const deps: ControlDeps = {
    manager: {
      list: () => agents,
      spawn: async (input) => {
        if (spawnError) throw spawnError;
        spawned.push(input);
        return session('aaaaaaaa-1111-4222-8333-444455556666', 'starting');
      },
      kill: (id) => void stopped.push(id),
      sendChat: (text, to, mode) => {
        chats.push({ text, to, mode });
        return { id: 'm', from: 'user', to, text, at: '2026-12-09T10:00:00.000Z' };
      },
      chatHistory: () => [{ id: 'c1', from: A, to: 'all', text: 'done', at: '2026-12-09T10:00:00.000Z', key: 'x' }],
      pendingPermissionEvents: () => [{} as never, {} as never],
      replay: () => ({ data: 'old screen', seq: 5 }),
      input: (id, data) => void typed.push({ id, data }),
      resize: (id, cols, rows) => void resized.push({ id, cols, rows }),
      attachTerminal: () => {
        attachedNow += 1;
        return () => void (attachedNow -= 1);
      },
    },
    subscribe: (cb) => {
      listeners.add(cb);
      return () => void listeners.delete(cb);
    },
    focusWindow: () => {
      focused += 1;
    },
    quitIfHidden: () => true,
    log: { info: (_a, m) => logs.push(m) },
    version: '9.9.9',
    now: () => clock,
  };
  server = await startControlServer(deps);
}

beforeEach(async () => {
  tmp = await mkdtemp(join(tmpdir(), 'teamhouse-control-test-'));
  agents = [session(A), session(B, 'exited')];
  chats = [];
  spawned = [];
  logs = [];
  focused = 0;
  clock = 1_000_000;
  spawnError = null;
  typed = [];
  resized = [];
  attachedNow = 0;
  stopped = [];
  listeners = new Set();
  await start();
});
afterEach(async () => {
  await server.close();
  await rm(tmp, { recursive: true, force: true });
});

interface Reply {
  status: number;
  body: { error?: { code: string; message: string; reason?: string } } & Record<string, unknown>;
}
/** Raw request, so Host, Origin and Content-Type can be set freely. */
function call(
  method: string,
  path: string,
  opts: { body?: string | object; headers?: Record<string, string>; token?: string | null } = {},
): Promise<Reply> {
  const raw =
    opts.body === undefined ? undefined : typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body);
  const headers: Record<string, string> = {
    host: `127.0.0.1:${server.port}`,
    ...(opts.token === null ? {} : { authorization: `Bearer ${opts.token ?? server.token}` }),
    ...(raw !== undefined ? { 'content-type': 'application/json' } : {}),
    ...opts.headers,
  };
  return new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port: server.port, method, path, headers }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (c: Buffer) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve({ status: res.statusCode ?? 0, body: text ? JSON.parse(text) : {} });
      });
    });
    req.on('error', reject);
    req.end(raw);
  });
}

describe('guards', () => {
  it('rejects a missing or wrong token with 401', async () => {
    expect((await call('GET', '/v1/agents', { token: null })).status).toBe(401);
    expect((await call('GET', '/v1/agents', { token: 'nope' })).status).toBe(401);
    expect((await call('GET', '/v1/agents', { token: server.token.slice(0, -1) })).status).toBe(401);
  });
  it('rejects a wrong Host (DNS rebinding) with 403', async () => {
    expect((await call('GET', '/v1/agents', { headers: { host: 'evil.test' } })).status).toBe(403);
  });
  it('rejects any request that carries an Origin header (a web page) with 403', async () => {
    expect((await call('GET', '/v1/agents', { headers: { origin: 'https://evil.test' } })).status).toBe(403);
  });
  it('sets no CORS headers', async () => {
    const r = await new Promise<Record<string, unknown>>((resolve) => {
      const req = request(
        {
          host: '127.0.0.1',
          port: server.port,
          path: '/v1/agents',
          headers: { host: `127.0.0.1:${server.port}`, authorization: `Bearer ${server.token}` },
        },
        (res) => {
          res.resume();
          res.on('end', () => resolve(res.headers));
        },
      );
      req.end();
    });
    expect(Object.keys(r).filter((k) => k.startsWith('access-control'))).toEqual([]);
  });
  it('requires application/json on POST (415) and caps the body (413)', async () => {
    expect(
      (await call('POST', `/v1/agents/${A}/send`, { body: '{"text":"x"}', headers: { 'content-type': 'text/plain' } }))
        .status,
    ).toBe(415);
    const big = JSON.stringify({ text: 'x'.repeat(70 * 1024) });
    const r = await call('POST', `/v1/agents/${A}/send`, { body: big }).catch(() => ({ status: 413 }));
    expect(r.status).toBe(413);
    expect(chats).toEqual([]);
  });
  it('answers unknown routes with 404, and has no route to answer a permission request', async () => {
    for (const [m, p] of [
      ['GET', '/'],
      ['GET', '/v1/permissions'],
      ['POST', '/v1/permissions/abc/allow'],
      ['POST', '/v1/permission/answer'],
      ['POST', '/v1/approve'],
      ['POST', '/v1/plan/approve'],
      ['POST', '/v1/agents/' + A + '/kill'],
      ['DELETE', '/v1/agents/' + A],
    ] as const)
      expect((await call(m, p, { body: m === 'GET' ? undefined : { allow: true } })).status, `${m} ${p}`).toBe(404);
  });
});

describe('status and list', () => {
  it('reports counts, the app version and only the NUMBER of pending permissions', async () => {
    const r = await call('GET', '/v1/status');
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({
      apiVersion: 1,
      version: '9.9.9',
      workers: { total: 2, running: 1, byStatus: { idle: 1, exited: 1 } },
      pendingPermissions: 2,
    });
  });
  it('lists workers without secrets or terminal output', async () => {
    const r = await call('GET', '/v1/agents');
    expect((r.body['agents'] as { id: string }[]).map((a) => a.id)).toEqual([A, B]);
    expect(Object.keys((r.body['agents'] as object[])[0] as object).sort()).toEqual(
      ['id', 'isCoordinator', 'name', 'projectPath', 'provider', 'role', 'startedAt', 'status'].sort(),
    );
  });
  it('focus asks the app to bring its window forward', async () => {
    expect((await call('POST', '/v1/focus', { body: {} })).status).toBe(200);
    expect(focused).toBe(1);
  });
});

describe('send', () => {
  it('marks the message "[from CLI]" and sends it as plain chat to that worker', async () => {
    const r = await call('POST', `/v1/agents/${A}/send`, { body: { text: 'run the tests' } });
    expect(r.status).toBe(200);
    expect(chats).toEqual([{ text: `${CLI_PREFIX}run the tests`, to: A, mode: 'chat' }]);
    expect(CLI_PREFIX).toBe('[from CLI] ');
  });
  it('cannot open a plan: mode and any extra field are refused', async () => {
    for (const body of [
      { text: 'x', mode: 'command' },
      { text: 'x', kind: 'command' },
      { text: 'x', from: 'user' },
    ]) {
      expect((await call('POST', `/v1/agents/${A}/send`, { body })).status).toBe(400);
    }
    expect(chats).toEqual([]);
  });
  it('validates text and id', async () => {
    expect((await call('POST', `/v1/agents/${A}/send`, { body: { text: '  ' } })).status).toBe(400);
    expect((await call('POST', `/v1/agents/${A}/send`, { body: { text: 'x'.repeat(8001) } })).status).toBe(400);
    expect((await call('POST', `/v1/agents/${A}/send`, { body: { text: 5 } })).status).toBe(400);
    expect((await call('POST', `/v1/agents/${A}/send`, { body: '[1]' })).status).toBe(400);
    expect((await call('POST', `/v1/agents/${A}/send`, { body: '{nope' })).status).toBe(400);
    expect((await call('POST', '/v1/agents/not-a-uuid/send', { body: { text: 'x' } })).status).toBe(400);
    expect(chats).toEqual([]);
  });
  it('404 for an unknown worker, 409 for one that is not running', async () => {
    const gone = await call('POST', '/v1/agents/11111111-1111-4111-8111-111111111111/send', { body: { text: 'x' } });
    expect(gone.status).toBe(404);
    expect(gone.body.error?.reason).toBe('agent_gone');
    expect((await call('POST', `/v1/agents/${B}/send`, { body: { text: 'x' } })).status).toBe(409);
    expect(chats).toEqual([]);
  });
});

describe('add', () => {
  it('starts a worker through the manager', async () => {
    const r = await call('POST', '/v1/agents', { body: { projectPath: '/work/api', name: 'Dilnoza' } });
    expect(r.status).toBe(200);
    expect(spawned).toEqual([{ projectPath: '/work/api', name: 'Dilnoza' }]);
    expect((r.body['agent'] as { status: string }).status).toBe('starting');
  });
  it('validates the body and refuses extra fields such as role or spriteKey', async () => {
    for (const body of [
      {},
      { projectPath: '' },
      { projectPath: '/x', role: 'coordinator' },
      { projectPath: '/x', name: ' ' },
    ])
      expect((await call('POST', '/v1/agents', { body })).status).toBe(400);
    expect(spawned).toEqual([]);
  });
  it('maps manager errors: missing folder 404, worker limit 409, anything else 500 without details', async () => {
    spawnError = new AgentError('not_found', 'project folder not found: x', 'folder_not_found');
    expect((await call('POST', '/v1/agents', { body: { projectPath: '/x' } })).body.error?.reason).toBe(
      'folder_not_found',
    );
    spawnError = new AgentError('conflict', 'at most 3 workers can run at once', 'too_many_workers');
    expect((await call('POST', '/v1/agents', { body: { projectPath: '/x' } })).status).toBe(409);
    spawnError = new Error('secret /home/x/stack');
    const r = await call('POST', '/v1/agents', { body: { projectPath: '/x' } });
    expect(r.status).toBe(500);
    expect(JSON.stringify(r.body)).not.toContain('secret');
  });
});

describe('rate limit', () => {
  it(`allows ${RATE_LIMIT} changing requests a minute, then 429, and recovers`, async () => {
    for (let i = 0; i < RATE_LIMIT; i++)
      expect((await call('POST', `/v1/agents/${A}/send`, { body: { text: 'x' } })).status).toBe(200);
    expect((await call('POST', `/v1/agents/${A}/send`, { body: { text: 'x' } })).status).toBe(429);
    expect((await call('POST', '/v1/agents', { body: { projectPath: '/x' } })).status).toBe(429);
    expect((await call('GET', '/v1/agents')).status).toBe(200); // reads are not limited
    clock += RATE_WINDOW_MS + 1;
    expect((await call('POST', `/v1/agents/${A}/send`, { body: { text: 'x' } })).status).toBe(200);
  });
});

describe('stop', () => {
  it('ends one running worker, and says why it cannot', async () => {
    expect((await call('POST', `/v1/agents/${A}/stop`, { body: {} })).status).toBe(200);
    expect(stopped).toEqual([A]);
    expect((await call('GET', `/v1/agents/${A}/stop`)).status).toBe(405);
    expect((await call('POST', `/v1/agents/${B}/stop`, { body: {} })).status).toBe(409); // it is not running
    const nobody = A.replace(/^./, 'f');
    expect((await call('POST', `/v1/agents/${nobody}/stop`, { body: {} })).body.error?.reason).toBe('agent_gone');
    expect((await call('POST', `/v1/agents/${A}/stop`, { body: {}, token: 'wrong' })).status).toBe(401);
    expect(stopped).toEqual([A]);
  });
});

describe('log', () => {
  it('leaves out what a terminal asks all day, and keeps what failed', async () => {
    await call('GET', '/v1/agents');
    await call('GET', '/v1/chat');
    await call('POST', `/v1/agents/${A}/input`, { body: { data: 'x' } });
    await call('POST', `/v1/agents/${A}/resize`, { body: { cols: 80, rows: 24 } });
    await call('POST', `/v1/agents/${A}/input`, { body: { data: '' } });
    await vi.waitFor(() => expect(logs).toEqual(['POST /v1/agents/:id/input 400']));
  });
  it('has method, route template and status only: no token, text, id or path', async () => {
    await call('POST', `/v1/agents/${A}/send`, { body: { text: 'TOPSECRET-TEXT' } });
    await call('POST', '/v1/agents', { body: { projectPath: '/home/someone/private' } });
    await call('GET', '/v1/agents', { token: 'wrong-token-value' });
    await new Promise((r) => setTimeout(r, 20));
    expect(logs).toEqual(['POST /v1/agents/:id/send 200', 'POST /v1/agents 200', 'GET unknown 401']);
    const all = logs.join('\n');
    for (const bad of [server.token, 'TOPSECRET', A, '/home/', 'wrong-token']) expect(all).not.toContain(bad);
  });
});

describe('cli.json', () => {
  const info = () => ({ apiVersion: 1, port: server.port, token: server.token, pid: process.pid, version: '9.9.9' });
  it('is written atomically with mode 0600 and holds exactly the documented fields', async () => {
    const file = await writeControlFile(tmp, info());
    expect(file).toBe(join(tmp, CONTROL_FILE));
    if (process.platform !== 'win32') expect((await stat(file)).mode & 0o777).toBe(0o600);
    expect(Object.keys(JSON.parse(await readFile(file, 'utf8'))).sort()).toEqual([
      'apiVersion',
      'pid',
      'port',
      'token',
      'version',
    ]);
  });
  it('is removed on quit, but only when it still holds our token', async () => {
    const file = await writeControlFile(tmp, info());
    removeControlFile(tmp, 'someone-elses-token');
    await expect(stat(file)).resolves.toBeTruthy();
    removeControlFile(tmp, server.token);
    await expect(stat(file)).rejects.toThrow();
    removeControlFile(tmp, server.token); // already gone: no error
  });
  it('the token differs on every start and is 48 hex characters', async () => {
    const first = server.token;
    await server.close();
    await start();
    expect(server.token).not.toBe(first);
    expect(server.token).toMatch(/^[0-9a-f]{48}$/);
  });
});

describe('team chat for the terminal', () => {
  it('returns the newest messages with only the fields the terminal needs', async () => {
    const r = await call('GET', '/v1/chat');
    expect(r.status).toBe(200);
    expect(JSON.stringify(r)).toContain('"done"');
    expect(JSON.stringify(r)).not.toContain('"key"');
  });
  it('posts to the whole team, marked as coming from the CLI', async () => {
    expect((await call('POST', '/v1/chat', { body: '{"text":"hello"}' })).status).toBe(200);
    expect(chats).toEqual([{ text: `${CLI_PREFIX}hello`, to: 'all', mode: 'chat' }]);
  });
  it('refuses an empty post, extra fields and a missing token', async () => {
    expect((await call('POST', '/v1/chat', { body: '{"text":" "}' })).status).toBe(400);
    expect((await call('POST', '/v1/chat', { body: '{"text":"x","mode":"command"}' })).status).toBe(400);
    expect((await call('GET', '/v1/chat', { token: null })).status).toBe(401);
    expect(chats).toEqual([]);
  });
});

describe('quit for the terminal', () => {
  it('asks the app to end only with the token', async () => {
    expect((await call('POST', '/v1/quit', { token: null })).status).toBe(401);
    expect(JSON.stringify(await call('POST', '/v1/quit', { body: '{}' }))).toContain('quit');
  });
});

describe('terminal of a worker', () => {
  const data = (seq: number, text: string): AgentEvent =>
    ({ type: 'terminal.data', seq, at: '', payload: { id: A, data: text } }) as unknown as AgentEvent;
  const reply = (type: string, payload: unknown): AgentEvent =>
    ({ type, seq: 99, at: '', payload }) as unknown as AgentEvent;

  /** Opens the stream and collects its JSON lines until `until` returns true. */
  function open(path: string, until: (lines: unknown[]) => boolean): Promise<{ lines: unknown[]; status: number }> {
    return new Promise((resolve, reject) => {
      const lines: unknown[] = [];
      const req = request(
        {
          host: '127.0.0.1',
          port: server.port,
          path,
          headers: { host: `127.0.0.1:${server.port}`, authorization: `Bearer ${server.token}` },
        },
        (res) => {
          if (res.statusCode !== 200) return resolve({ lines, status: res.statusCode ?? 0 });
          let buf = '';
          res.on('data', (c: Buffer) => {
            buf += c.toString('utf8');
            for (const part of buf.split('\n\n').slice(0, -1))
              if (part.startsWith('data: ')) lines.push(JSON.parse(part.slice(6)));
            buf = buf.slice(buf.lastIndexOf('\n\n') + 2);
            if (until(lines)) {
              req.destroy();
              resolve({ lines, status: 200 });
            }
          });
        },
      );
      req.on('error', (e) => (until(lines) ? resolve({ lines, status: 200 }) : reject(e)));
      req.end();
    });
  }

  it('sends what the terminal showed, then only newer output, and ends when the worker goes', async () => {
    const done = open(`/v1/agents/${A}/stream`, (l) => l.length >= 3);
    await new Promise((r) => setTimeout(r, 50));
    expect(attachedNow).toBe(1);
    emit(data(5, 'already in the replay'));
    emit(data(6, 'new line\r\n'));
    emit({ ...data(7, 'other'), payload: { id: B, data: 'not this worker' } } as AgentEvent);
    emit(reply('agent.removed', { id: A, reason: 'killed' }));
    const { lines } = await done;
    expect(lines).toEqual([{ d: 'old screen' }, { d: 'new line\r\n' }, { end: 'closed' }]);
    await new Promise((r) => setTimeout(r, 50));
    expect(attachedNow).toBe(0);
    expect(listeners.size).toBe(0);
  });

  it('detaches when the client goes away', async () => {
    await open(`/v1/agents/${A}/stream`, (l) => l.length >= 1);
    await new Promise((r) => setTimeout(r, 50));
    expect(attachedNow).toBe(0);
    expect(listeners.size).toBe(0);
  });

  it('writes keystrokes and sizes to that worker only', async () => {
    expect((await call('POST', `/v1/agents/${A}/input`, { body: { data: 'y\r' } })).status).toBe(200);
    expect((await call('POST', `/v1/agents/${A}/resize`, { body: { cols: 100, rows: 30 } })).status).toBe(200);
    expect(typed).toEqual([{ id: A, data: 'y\r' }]);
    expect(resized).toEqual([{ id: A, cols: 100, rows: 30 }]);
  });

  it('is not held back by the 30-a-minute limit that guards add and send', async () => {
    for (let i = 0; i < RATE_LIMIT + 5; i++)
      expect((await call('POST', `/v1/agents/${A}/input`, { body: { data: 'a' } })).status).toBe(200);
  });

  it('refuses bad input, stopped or unknown workers, a wrong method and a missing token', async () => {
    expect((await call('POST', `/v1/agents/${A}/input`, { body: { data: '' } })).status).toBe(400);
    expect((await call('POST', `/v1/agents/${A}/input`, { body: { data: 'x', extra: 1 } })).status).toBe(400);
    expect((await call('POST', `/v1/agents/${A}/resize`, { body: { cols: 5, rows: 30 } })).status).toBe(400);
    expect((await call('POST', `/v1/agents/${B}/input`, { body: { data: 'x' } })).status).toBe(409);
    expect(
      (await call('POST', `/v1/agents/${'0'.repeat(8)}-1111-4222-8333-444455556666/input`, { body: { data: 'x' } }))
        .status,
    ).toBe(404);
    expect((await call('GET', `/v1/agents/${A}/input`)).status).toBe(405);
    expect((await call('POST', `/v1/agents/${A}/input`, { body: { data: 'x' }, token: null })).status).toBe(401);
    expect(typed).toEqual([]);
  });
});

describe('add with an AI tool', () => {
  it('passes a known provider on, and refuses an unknown one', async () => {
    expect((await call('POST', '/v1/agents', { body: { projectPath: '/work/a', provider: 'agy' } })).status).toBe(200);
    expect(spawned).toEqual([{ projectPath: '/work/a', provider: 'agy' }]);
    expect((await call('POST', '/v1/agents', { body: { projectPath: '/work/a', provider: 'bash' } })).status).toBe(400);
    expect(spawned).toHaveLength(1);
  });
});

describe('worker summary', () => {
  it('tells the provider (Claude when none) and what the worker is doing, for `teamhouse office`', async () => {
    agents = [
      { ...session(A), provider: 'codex', status: 'reading', activity: { tool: 'Read', target: 'a.ts' } },
      session(B, 'idle'),
    ];
    const r = (await call('GET', '/v1/agents')).body as unknown as { agents: Record<string, unknown>[] };
    expect(r.agents[0]).toMatchObject({ provider: 'codex', activity: { tool: 'Read', target: 'a.ts' } });
    expect(r.agents[1]).toMatchObject({ provider: 'claude' });
    expect(r.agents[1]).not.toHaveProperty('activity');
  });
});
