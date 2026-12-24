// `teamhouse` with no arguments: a terminal front to the running app. Plain text goes to the team, `@Name text` to one
// worker, replies appear as they arrive. Permission requests are still answered only in the app.
import { api, readControlFile } from './client.js';
import { MAX_TEXT, add, open, status, stopWorker } from './commands.js';
import { CliError, EXIT } from './errors.js';
import { shortPath } from './format.js';
import { splitAddress } from './resolve.js';
import type { Env, Terminal, Worker } from './types.js';

export const SHELL_HELP = `Type a message and press Enter: it goes to the whole team.
  @Name message       to one worker
  /workers            who is working on what
  /history            the last messages of the team chat
  /add <folder> [name] start a worker in a folder
  /stop <worker>      end a worker
  /status             app and permission status
  /app                open the app window (permissions and folder trust are answered there)
  /help               this text
  /quit               leave (an app started by this terminal stops too, with its workers)`;

export const POLL_MS = 1000;
const START_WAIT_MS = 30_000;
const SHOWN_HISTORY = 10;

interface Message {
  id: string;
  from: string;
  to: string;
  text: string;
}

/** Text written by an agent must not be able to move the cursor, recolour or retitle the terminal. */
export function clean(text: string): string {
  return (
    text
      // eslint-disable-next-line no-control-regex
      .replace(/\x1b(?:\[[0-?]*[ -/]*[@-~]|\][^\x07\x1b]*(?:\x07|\x1b\\)?|.)?/g, '')
      // eslint-disable-next-line no-control-regex
      .replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, '')
  );
}

const oneLine = (s: string): string => clean(s).replace(/\s+/g, ' ').trim();

export class Shell {
  private seen = new Set<string>();
  private waiting = new Set<string>();
  private workers: Worker[] = [];

  constructor(
    private readonly e: Env,
    private readonly print: (line: string) => void,
  ) {}

  private async refreshWorkers(): Promise<Worker[]> {
    this.workers = (await api<{ agents: Worker[] }>(this.e, 'GET', '/v1/agents')).agents;
    return this.workers;
  }

  private name(id: string): string {
    if (id === 'user') return 'You';
    if (id === 'system') return 'TeamHouse';
    if (id === 'all') return 'team';
    return oneLine(this.workers.find((w) => w.id === id)?.name ?? id.slice(0, 8));
  }

  private listWorkers(): void {
    if (this.workers.length === 0)
      return this.print('No workers yet. Start one in this folder: /add .   (or another folder: /add <folder>)');
    const width = Math.max(...this.workers.map((w) => w.name.length));
    for (const w of this.workers)
      this.print(
        `  ${oneLine(w.name).padEnd(width)}  ${w.status.padEnd(18)}  ${oneLine(shortPath(w.projectPath, this.e.home))}`,
      );
  }

  /** Remembers what is already in the chat, so only what arrives from now on is shown. */
  private async skipOld(): Promise<void> {
    const { messages } = await api<{ messages: Message[] }>(this.e, 'GET', '/v1/chat');
    this.seen = new Set(messages.map((m) => m.id));
  }

  /** New chat messages and workers that started waiting for the user since the last call. `all`: the whole saved chat. */
  async poll(all = false): Promise<void> {
    await this.refreshWorkers();
    const { messages } = await api<{ messages: Message[] }>(this.e, 'GET', '/v1/chat');
    const fresh = all ? messages.slice(-SHOWN_HISTORY) : messages.filter((m) => !this.seen.has(m.id));
    if (all && fresh.length === 0) this.print('No messages yet.');
    for (const m of fresh) {
      const to = m.to === 'all' ? '' : ` → ${this.name(m.to)}`;
      this.print(
        `${this.name(m.from)}${to}: ${clean(m.text)
          .replace(/^\[from CLI\] /, '')
          .trim()
          .replaceAll('\n', '\n  ')}`,
      );
    }
    this.seen = new Set(messages.map((m) => m.id));
    const now = new Set(this.workers.filter((w) => w.status === 'waiting_permission').map((w) => w.id));
    for (const id of now)
      if (!this.waiting.has(id)) this.print(`! ${this.name(id)} is waiting for permission. Answer it in the app: /app`);
    this.waiting = now;
  }

  async start(version: string): Promise<void> {
    await this.refreshWorkers();
    this.print(`TeamHouse ${version}. /help for commands, /quit to leave.`);
    this.print('');
    this.listWorkers();
    this.print('');
    await this.skipOld(); // an old chat is not news: /history shows it
  }

  private async message(text: string): Promise<void> {
    if (text.length > MAX_TEXT) throw new CliError(EXIT.usage, `the message is longer than ${MAX_TEXT} characters`);
    if (!text.startsWith('@')) await api(this.e, 'POST', '/v1/chat', { text });
    else {
      const to = splitAddress(text.slice(1), await this.refreshWorkers());
      await api(this.e, 'POST', `/v1/agents/${to.worker.id}/send`, { text: to.text });
    }
    await this.poll();
  }

  /** One typed line. Returns false when the user wants to leave. Errors are printed, not thrown. */
  async line(input: string): Promise<boolean> {
    const text = input.trim();
    if (!text) return true;
    const [word, ...rest] = text.split(/\s+/);
    const out: Env = { ...this.e, out: (l) => this.print(oneLine(l)) };
    try {
      if (!text.startsWith('/')) await this.message(text);
      else if (word === '/quit' || word === '/exit') return false;
      else if (word === '/help') for (const l of SHELL_HELP.split('\n')) this.print(l);
      else if (word === '/history') await this.poll(true);
      else if (word === '/workers') {
        await this.refreshWorkers();
        this.listWorkers();
      } else if (word === '/add') {
        const [folder, ...name] = rest;
        await add(out, folder, { json: false, ...(name.length ? { name: name.join(' ') } : {}) });
        this.print('In a new folder Claude first asks whether you trust it: /app and answer in its terminal.');
      } else if (word === '/stop') await stopWorker(out, rest.join(' '));
      else if (word === '/status') await status(out, { json: false });
      else if (word === '/app') await open(out);
      else this.print(`Unknown command ${oneLine(word ?? '')}. /help`);
    } catch (err) {
      this.print(`error: ${err instanceof CliError ? err.message : 'unexpected failure'}`);
      // The app is gone: nothing more can be done here.
      if (err instanceof CliError && err.exit === EXIT.notRunning) throw err;
    }
    return true;
  }
}

/** Starts the app, hidden, when it is not running and waits until it answers. True when this call started it. */
export async function ensureApp(e: Env, term: Pick<Terminal, 'print'>): Promise<boolean> {
  const answers = async (): Promise<boolean> => {
    try {
      readControlFile(e);
      await api(e, 'GET', '/v1/agents');
      return true;
    } catch (err) {
      if (err instanceof CliError && err.exit === EXIT.notRunning) return false;
      throw err;
    }
  };
  if (await answers()) return false;
  await open({ ...e, out: (l) => term.print(l) }, true);
  const end = Date.now() + START_WAIT_MS;
  while (!(await answers())) {
    if (Date.now() > end) throw new CliError(EXIT.notRunning, 'TeamHouse did not start in 30 seconds.');
    await new Promise((r) => setTimeout(r, 500));
  }
  return true;
}

/** Stops the app this terminal started, unless its window has been opened since. */
export async function leave(e: Env, term: Pick<Terminal, 'print'>): Promise<void> {
  try {
    const { quit } = await api<{ quit: boolean }>(e, 'POST', '/v1/quit', {});
    if (quit)
      term.print('TeamHouse and its workers stopped. Claude workers can be opened again from History in the app.');
  } catch {
    // Already closed, or an older app without this route: nothing to stop.
  }
}

/** Runs until /quit, Ctrl+C, Ctrl+D or the app closing. */
export async function runShell(e: Env, term: Terminal, version: string): Promise<number> {
  // The chat's line editor already owns the keyboard: no question here (the error says to run `teamhouse install`).
  const { ask: _ask, ...noAsk } = e;
  void _ask;
  const started = await ensureApp(noAsk, term);
  const shell = new Shell(e, term.print);
  try {
    await shell.start(version);
  } catch (err) {
    if (err instanceof CliError && err.exit === EXIT.error)
      throw new CliError(EXIT.error, `${err.message}. Update the TeamHouse app.`);
    throw err;
  }
  return new Promise<number>((resolve) => {
    // Lines and polls share one queue, so output never interleaves and a message is never shown twice.
    let queue: Promise<void> = Promise.resolve();
    let done = false;
    const finish = (code: number): void => {
      if (done) return;
      done = true;
      clearInterval(timer);
      void (started ? leave(e, term) : Promise.resolve()).then(() => {
        term.close();
        resolve(code);
      });
    };
    const run = (task: () => Promise<boolean>): void => {
      queue = queue.then(async () => {
        if (done) return;
        try {
          if (!(await task())) finish(EXIT.ok);
          else term.prompt();
        } catch (err) {
          term.print(err instanceof CliError ? err.message : 'error: unexpected failure');
          finish(err instanceof CliError ? err.exit : EXIT.error);
        }
      });
    };
    let polling = false;
    const timer = setInterval(() => {
      if (polling) return;
      polling = true;
      queue = queue.then(async () => {
        if (done) return;
        try {
          await shell.poll();
        } catch (err) {
          if (err instanceof CliError && err.exit === EXIT.notRunning) {
            term.print('TeamHouse was closed.');
            finish(EXIT.notRunning);
          }
        } finally {
          polling = false;
        }
      });
    }, term.pollMs ?? POLL_MS);
    term.onLine((l) => run(() => shell.line(l)));
    term.onClose(() => {
      queue = queue.then(() => finish(EXIT.ok));
    });
    term.prompt();
  });
}
