// `teamhouse` in a folder: the worker's own terminal, the way `claude` looks when you run it by hand. Output streams from
// the app, keys go back. Ctrl+] leaves. A permission question appears here, in Claude's own prompt.
import { basename, resolve } from 'node:path';
import { bannerLines } from './banner.js';
import { rewriterFor } from './rewrite.js';
import { api, openStream } from './client.js';
import { ensureApp, leave } from './shell.js';
import { CliError, EXIT } from './errors.js';
import { resolveWorker } from './resolve.js';
import type { Env, Tty, Worker } from './types.js';

/** Ctrl+]: not used by Claude, and the key `telnet` made familiar for "let me out". */
export const DETACH = '\x1d';
/** Gives the terminal back as it was: cursor, bracketed paste, focus reports, mouse, alternate screen, keyboard protocol. */
export const RESTORE =
  '\x1b[0m\x1b[?25h\x1b[?2004l\x1b[?1004l\x1b[?1000l\x1b[?1002l\x1b[?1003l\x1b[?1006l\x1b[?1049l\x1b[<u';
const FLUSH_MS = 8;
const HOLD_MS = 25;

const norm = (p: string, platform: NodeJS.Platform): string => {
  const s = p.replace(/[\\/]+$/, '');
  return platform === 'win32' ? s.toLowerCase().replaceAll('\\', '/') : s;
};
const alive = (w: Worker): boolean => w.status !== 'exited' && w.status !== 'error';

/** The running worker of this folder with this AI tool (Claude when none is named), or a new one. */
export async function workerForFolder(e: Env, folder: string, provider = 'claude'): Promise<Worker> {
  const real = e.realpath ? e.realpath(folder) : folder;
  const { agents } = await api<{ agents: Worker[] }>(e, 'GET', '/v1/agents');
  const found = agents.find(
    (w) =>
      alive(w) && (w.provider ?? 'claude') === provider && norm(w.projectPath, e.platform) === norm(real, e.platform),
  );
  if (found) return found;
  // Two tools in one folder must tell apart: the second one carries its tool in the name.
  const name = provider === 'claude' ? basename(real) : `${basename(real)}-${provider}`;
  const { agent } = await api<{ agent: Worker }>(e, 'POST', '/v1/agents', {
    projectPath: real,
    name,
    ...(provider === 'claude' ? {} : { provider }),
  });
  return agent;
}

/** What `teamhouse` attaches to: a named worker, or the one of a folder for an AI tool. */
export interface Target {
  who?: string;
  provider?: string;
  folder?: string;
  /** The CLI's own version, shown in the welcome box. */
  version?: string;
}

/** Streams the worker's terminal to the screen and the keys to the worker until Ctrl+], or the worker ends. */
/** `version`: TeamHouse's own, for the welcome box of the tool that is swapped for ours. */
export async function attach(e: Env, tty: Tty, worker: Worker, version = ''): Promise<void> {
  const brand = rewriterFor(worker.provider ?? 'claude', version, e.env);
  const ctl = new AbortController();
  const res = await openStream(e, `/v1/agents/${worker.id}/stream`, ctl.signal);
  const post = (path: string, body: unknown): Promise<unknown> =>
    api(e, 'POST', `/v1/agents/${worker.id}/${path}`, body).catch(() => undefined);

  let pending = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  let chain: Promise<unknown> = Promise.resolve();
  const flush = (): void => {
    timer = undefined;
    if (!pending) return;
    const data = pending;
    pending = '';
    chain = chain.then(() => post('input', { data })); // one request after the other keeps the keys in order
  };
  const size = (): Promise<unknown> => post('resize', { cols: tty.columns(), rows: tty.rows() });
  let done: () => void = () => undefined;
  const finished = new Promise<void>((r) => (done = r));

  tty.setRaw(true);
  tty.onKey((data) => {
    const at = data.indexOf(DETACH);
    pending += at < 0 ? data : data.slice(0, at);
    if (at >= 0) {
      flush();
      ctl.abort();
      return done();
    }
    timer ??= setTimeout(flush, FLUSH_MS);
  });
  tty.onResize(() => void size());
  // A new size makes Claude draw its screen again, which also tidies a replay that began in the middle of a drawing.
  void post('resize', { cols: tty.columns(), rows: Math.max(2, tty.rows() - 1) }).then(size);

  // A piece of a drawing that was cut in two waits a few milliseconds for its other half.
  let held: ReturnType<typeof setTimeout> | undefined;
  const show = (data: string): void => {
    clearTimeout(held);
    tty.write(brand ? brand.push(data) : data);
    if (brand?.waiting) held = setTimeout(() => tty.write(brand.flush()), HOLD_MS);
  };
  const read = async (): Promise<void> => {
    const reader = res.body?.getReader();
    if (!reader) return;
    const text = new TextDecoder();
    let buf = '';
    for (;;) {
      const { value, done: end } = await reader.read();
      if (end) return;
      buf += text.decode(value, { stream: true });
      for (let i = buf.indexOf('\n\n'); i >= 0; i = buf.indexOf('\n\n')) {
        const part = buf.slice(0, i);
        buf = buf.slice(i + 2);
        if (!part.startsWith('data: ')) continue;
        const msg = JSON.parse(part.slice(6)) as { d?: string; end?: string };
        if (typeof msg.d === 'string') show(msg.d);
        if (msg.end) return;
      }
    }
  };
  try {
    await Promise.race([read().catch(() => undefined), finished]);
  } finally {
    clearTimeout(timer);
    clearTimeout(held);
    if (brand) tty.write(brand.flush());
    flush();
    await chain; // the last keys reach the worker before we let go
    ctl.abort();
    tty.setRaw(false);
    tty.stop();
    tty.write(RESTORE);
  }
}

/** `teamhouse` (this folder) and `teamhouse attach [worker]`. */
export async function runAttach(e: Env, tty: Tty, target: Target = {}): Promise<number> {
  const { who, provider = 'claude' } = target;
  const color = !e.env['NO_COLOR'];
  const out = { print: (l: string) => e.out(l) };
  const started = await ensureApp(e, out);
  try {
    let worker: Worker;
    if (who) worker = resolveWorker(who, (await api<{ agents: Worker[] }>(e, 'GET', '/v1/agents')).agents);
    else worker = await workerForFolder(e, target.folder ? resolve(e.cwd, target.folder) : e.cwd, provider);
    if (!alive(worker)) throw new CliError(EXIT.refused, `${worker.name} is not running`);
    e.out('');
    for (const l of bannerLines({
      version: target.version ?? '',
      provider: worker.provider ?? 'claude',
      name: worker.name,
      folder: worker.projectPath,
      home: e.home,
      color,
    }))
      e.out(l);
    e.out('');
    await attach(e, tty, worker, target.version);
    e.out('');
    return EXIT.ok;
  } finally {
    if (started) await leave(e, out);
  }
}
