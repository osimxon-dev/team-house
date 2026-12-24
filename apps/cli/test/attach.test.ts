import type { ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { main } from '../src/cli.js';
import { DETACH, RESTORE, attach, workerForFolder } from '../src/attach.js';
import type { Tty } from '../src/types.js';
import { json, makeRig, worker, type Rig } from './helpers.js';

const A = '3f6c1a52-8d0e-4b7a-9c11-0a1b2c3d4e51';
let rig: Rig;
let stream: ServerResponse | null;
let agents: ReturnType<typeof worker>[];

beforeEach(async () => {
  rig = await makeRig();
  stream = null;
  agents = [worker(A, 'api', 'idle', '/work/api')];
  rig.setHandler((req, _body, res) => {
    if (req.url === '/v1/agents' && req.method === 'GET') return json(res, 200, { agents });
    if (req.url === '/v1/agents' && req.method === 'POST')
      return json(res, 200, {
        agent: worker('b'.repeat(8) + '-1111-4222-8333-444455556666', 'new', 'starting', '/work/new'),
      });
    if (req.url === `/v1/agents/${A}/stream`) {
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      res.write('data: {"d":"claude> "}\n\n');
      stream = res;
      return;
    }
    return json(res, 200, {});
  });
  await rig.writeControl();
});
afterEach(async () => {
  stream?.end();
  await rig.close();
});

const fakeTty = () => {
  const written: string[] = [];
  const raw: boolean[] = [];
  let key: (d: string) => void = () => undefined;
  let resize: () => void = () => undefined;
  let stopped = false;
  const tty: Tty = {
    columns: () => 100,
    rows: () => 30,
    write: (s) => void written.push(s),
    onKey: (cb) => (key = cb),
    onResize: (cb) => (resize = cb),
    setRaw: (on) => void raw.push(on),
    stop: () => (stopped = true),
  };
  return { tty, written, raw, key: (d: string) => key(d), resize: () => resize(), stopped: () => stopped };
};
const posts = () =>
  rig.calls.filter((c) => c.method === 'POST').map((c) => [c.url.replace(A, 'A'), JSON.parse(c.body || '{}')]);
const sentTo = (what: string) =>
  posts()
    .filter(([u]) => u === `/v1/agents/A/${what}`)
    .map(([, body]) => body);
/** Waits for the text itself, not for a number of milliseconds: a busy machine needs longer than a quiet one. */
const shown = (t: ReturnType<typeof fakeTty>, text: string) =>
  vi.waitFor(() => expect(t.written.join('')).toContain(text), { timeout: 4000 });

describe('attach', () => {
  it('shows the worker terminal, sends keys in order, and Ctrl+] gives the terminal back', async () => {
    const t = fakeTty();
    const done = attach(rig.env, t.tty, agents[0]!);
    await shown(t, 'claude> ');
    expect(t.raw).toEqual([true]);
    t.key('hel');
    t.key('lo\r');
    await vi.waitFor(() => expect(sentTo('input')).toEqual([{ data: 'hello\r' }]));
    await vi.waitFor(() => expect(sentTo('resize')).toHaveLength(2)); // the two at the start
    t.resize();
    await vi.waitFor(() => expect(sentTo('resize')).toHaveLength(3));
    t.key(`y${DETACH}ignored`);
    await done;
    expect(sentTo('input')).toEqual([{ data: 'hello\r' }, { data: 'y' }]);
    expect(t.raw).toEqual([true, false]);
    expect(t.stopped()).toBe(true);
    expect(t.written.at(-1)).toBe(RESTORE);
  });

  it('ends when the worker ends', async () => {
    const t = fakeTty();
    const done = attach(rig.env, t.tty, agents[0]!);
    await shown(t, 'claude> ');
    stream!.write('data: {"d":"bye\\r\\n"}\n\ndata: {"end":"closed"}\n\n');
    await done;
    expect(t.written.join('')).toContain('bye');
    expect(t.written.at(-1)).toBe(RESTORE);
  });

  it('says to update the app when it has no terminal route', async () => {
    rig.setHandler((_r, _b, res) => json(res, 404, { error: { code: 'not_found', message: 'no such route' } }));
    await expect(attach(rig.env, fakeTty().tty, agents[0]!)).rejects.toThrow(/too old/);
  });
});

describe('workerForFolder', () => {
  it('reuses the running worker of the folder, and starts one when there is none', async () => {
    const real = { ...rig.env, realpath: (p: string) => p };
    expect((await workerForFolder(real, '/work/api')).id).toBe(A);
    expect(posts()).toEqual([]);
    agents = [worker(A, 'api', 'exited', '/work/api')]; // a stopped one does not count
    expect((await workerForFolder(real, '/work/api')).name).toBe('new');
    expect(posts()).toEqual([['/v1/agents', { projectPath: '/work/api', name: 'api' }]]);
  });

  it('resolves links before comparing', async () => {
    const env = { ...rig.env, realpath: () => '/work/api' };
    expect((await workerForFolder(env, '/home/me/link-to-api')).id).toBe(A);
  });
});

describe('teamhouse command line', () => {
  it('prints the help without a terminal, and refuses attach and chat there', async () => {
    expect(await main([], rig.env, '0.3.0')).toBe(2);
    expect(rig.out.join('\n')).toContain("this folder's worker");
    expect(await main(['attach'], rig.env, '0.3.0')).toBe(2);
    expect(await main(['chat'], rig.env, '0.3.0')).toBe(2);
    expect(rig.err.join('\n')).toContain('needs a terminal');
  });
});

describe('one folder, several AI tools', () => {
  it('reuses the worker of the same tool and starts another for a different tool', async () => {
    const env = { ...rig.env, realpath: (p: string) => p };
    expect((await workerForFolder(env, '/work/api', 'claude')).id).toBe(A);
    expect(posts()).toEqual([]);
    expect((await workerForFolder(env, '/work/api', 'agy')).name).toBe('new');
    expect(posts()).toEqual([['/v1/agents', { projectPath: '/work/api', name: 'api-agy', provider: 'agy' }]]);
  });

  it('knows a worker without a provider is a Claude one, and a Gemini worker is not', async () => {
    const env = { ...rig.env, realpath: (p: string) => p };
    agents = [{ ...worker(A, 'api', 'idle', '/work/api'), provider: 'gemini' }];
    expect((await workerForFolder(env, '/work/api', 'gemini')).id).toBe(A);
    expect((await workerForFolder(env, '/work/api', 'claude')).name).toBe('new'); // not the Gemini one
  });

  it('refuses the tool commands without a terminal, and a wrong --provider', async () => {
    for (const tool of ['claude', 'agy', 'codex', 'gemini']) expect(await main([tool], rig.env, '0.3.0')).toBe(2);
    expect(rig.err.join('\n')).toContain('teamhouse agy needs a terminal');
    rig.err.length = 0;
    expect(await main(['add', '/tmp/x', '--provider', 'bash'], rig.env, '0.3.0')).toBe(2);
    expect(rig.err.join('\n')).toContain('--provider must be one of');
    expect(await main(['list', '--provider', 'agy'], rig.env, '0.3.0')).toBe(2);
  });

  it('adds a worker of a chosen tool', async () => {
    expect(await main(['add', '/tmp/x', '--provider', 'codex'], rig.env, '0.3.0')).toBe(0);
    // the CLI resolves the folder against its own current folder (on Windows that decides the drive)
    expect(posts().at(-1)).toEqual(['/v1/agents', { projectPath: resolve(rig.env.cwd, '/tmp/x'), provider: 'codex' }]);
  });
});
