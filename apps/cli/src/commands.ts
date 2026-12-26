import { join, resolve as resolvePath } from 'node:path';
import { PROVIDERS } from './brand.js';
import { API_VERSION, api, readControlFile } from './client.js';
import { CliError, EXIT } from './errors.js';
import { uptime, workersTable } from './format.js';
import { resolveWorker } from './resolve.js';
import type { Env, StatusInfo, Worker } from './types.js';
import { canInstall, installApp } from './install.js';

export const MAX_TEXT = 8000;
export const MAX_NAME = 60;

export interface Opts {
  json: boolean;
  name?: string;
  provider?: string;
}

export async function list(e: Env, o: Opts): Promise<void> {
  const { agents } = await api<{ agents: Worker[] }>(e, 'GET', '/v1/agents');
  if (o.json) return e.out(JSON.stringify(agents, null, 2));
  if (agents.length === 0) return e.out('No workers. Add one: teamhouse add <folder>');
  for (const line of workersTable(agents, e.home)) e.out(line);
  const word = agents.length === 1 ? 'worker' : 'workers';
  e.out(`${agents.length} ${word} (${agents.filter((w) => w.status !== 'exited').length} running)`);
}

export async function add(e: Env, folder: string | undefined, o: Opts): Promise<void> {
  if (!folder) throw new CliError(EXIT.usage, 'usage: teamhouse add <folder> [--name <name>]');
  if (o.name !== undefined && (!o.name.trim() || o.name.length > MAX_NAME))
    throw new CliError(EXIT.usage, `--name must be 1..${MAX_NAME} characters`);
  const projectPath = resolvePath(e.cwd, folder);
  if (o.provider !== undefined && !(PROVIDERS as readonly string[]).includes(o.provider))
    throw new CliError(EXIT.usage, `--provider must be one of ${PROVIDERS.join(', ')}`);
  const { agent } = await api<{ agent: Worker }>(e, 'POST', '/v1/agents', {
    projectPath,
    ...(o.name !== undefined ? { name: o.name } : {}),
    ...(o.provider !== undefined ? { provider: o.provider } : {}),
  });
  e.out(`Added ${agent.name} (${agent.id.slice(0, 8)}) in ${agent.projectPath}`);
}

export async function sendMessage(e: Env, who: string | undefined, text: string | undefined): Promise<void> {
  if (!who || text === undefined) throw new CliError(EXIT.usage, 'usage: teamhouse send <worker> "<text>"');
  if (!text.trim()) throw new CliError(EXIT.usage, 'the message is empty');
  if (text.length > MAX_TEXT) throw new CliError(EXIT.usage, `the message is longer than ${MAX_TEXT} characters`);
  readControlFile(e); // fail with "not running" before anything else
  const { agents } = await api<{ agents: Worker[] }>(e, 'GET', '/v1/agents');
  const w = resolveWorker(who, agents);
  await api(e, 'POST', `/v1/agents/${w.id}/send`, { text });
  e.out(`Sent to ${w.name} (${w.id.slice(0, 8)}).`);
}

export async function stopWorker(e: Env, who: string | undefined): Promise<void> {
  if (!who) throw new CliError(EXIT.usage, 'usage: teamhouse stop <worker>');
  const { agents } = await api<{ agents: Worker[] }>(e, 'GET', '/v1/agents');
  const w = resolveWorker(who, agents);
  await api(e, 'POST', `/v1/agents/${w.id}/stop`, {});
  e.out(`Stopped ${w.name} (${w.id.slice(0, 8)}).`);
}

/** `version`: this command's own. An app older than that is worth a word: the newest features need both. */
export async function status(e: Env, o: Opts, version?: string): Promise<void> {
  const s = await api<StatusInfo>(e, 'GET', '/v1/status');
  if (s.apiVersion !== API_VERSION)
    throw new CliError(
      EXIT.error,
      `the app speaks API ${s.apiVersion}, this CLI speaks ${API_VERSION}. Update the older one.`,
    );
  if (o.json) return e.out(JSON.stringify(s, null, 2));
  e.out(`TeamHouse ${s.version} (pid ${s.pid}), up ${uptime(s.uptimeSeconds)}`);
  const parts = Object.entries(s.workers.byStatus)
    .filter(([k]) => k !== 'exited')
    .map(([k, n]) => `${n} ${k}`);
  e.out(
    `Workers: ${s.workers.total} total, ${s.workers.running} running${parts.length ? ` (${parts.join(', ')})` : ''}`,
  );
  const p = s.pendingPermissions;
  e.out(`Waiting for your answer in the app: ${p} permission request${p === 1 ? '' : 's'}`);
  if (version && s.version.localeCompare(version, 'en', { numeric: true }) < 0)
    e.out(
      `The app is older than this command (${version}). Update it: ${canInstall(e) ? 'teamhouse update' : 'see README, "Update"'}`,
    );
}

function appCandidates(e: Env): string[] {
  const out: string[] = [];
  if (e.platform === 'linux') {
    out.push('/opt/TeamHouse/teamhouse');
    const dir = join(e.home, 'Applications');
    // Newest version first: an older download may still lie next to it (numeric, so 1.10.0 is after 1.9.0).
    const found = e.listDir(dir).filter((f) => /^TeamHouse.*\.AppImage$/i.test(f));
    for (const f of found.sort((a, b) => b.localeCompare(a, 'en', { numeric: true }))) out.push(join(dir, f));
  } else if (e.platform === 'darwin') {
    out.push('/Applications/TeamHouse.app', join(e.home, 'Applications', 'TeamHouse.app'));
  } else if (e.platform === 'win32') {
    const base = e.env['LOCALAPPDATA'] ?? join(e.home, 'AppData', 'Local');
    out.push(join(base, 'Programs', 'TeamHouse', 'TeamHouse.exe'));
  }
  return out;
}

/** `background`: start the app without its window (the terminal shell). */
export async function open(e: Env, background = false): Promise<void> {
  let running: { pid: number } | null = null;
  try {
    running = readControlFile(e);
  } catch (err) {
    if (!(err instanceof CliError) || err.exit !== EXIT.notRunning) throw err;
  }
  if (running) {
    await api(e, 'POST', '/v1/focus', {});
    e.out(`TeamHouse is already running (pid ${running.pid}). Brought its window to the front.`);
    return;
  }
  const override = e.env['TEAMHOUSE_APP'];
  let app = override || appCandidates(e).find((p) => e.exists(p));
  if (!app && canInstall(e) && (await e.ask?.('The TeamHouse app is not installed. Download it now (about 130 MB)?')))
    app = await installApp(e);
  if (!app || !e.exists(app))
    throw new CliError(
      EXIT.error,
      canInstall(e) && !override
        ? 'TeamHouse app not found. Install it with: teamhouse install'
        : 'TeamHouse app not found. Install it (docs/install.md) or set TEAMHOUSE_APP.',
    );
  const args = background ? ['--background'] : [];
  const pid = app.endsWith('.app')
    ? e.launch('open', ['-a', app, ...(args.length ? ['--args', ...args] : [])])
    : e.launch(app, args);
  e.out(background ? 'Starting TeamHouse in the background…' : `Started TeamHouse${pid ? ` (pid ${pid})` : ''}.`);
}
