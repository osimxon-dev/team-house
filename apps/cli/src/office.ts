// `teamhouse office`: who is working, on what, and with which AI tool. Live in a terminal, one snapshot in a pipe.
import { api } from './client.js';
import { AMBER, DANGER, MUTED, PROVIDER_COLOR, PROVIDER_LABEL, bold, dim, paint } from './brand.js';
import { RESTORE } from './attach.js';
import { shortPath } from './format.js';
import type { Env, Tty, Worker } from './types.js';

const WORKING = new Set(['thinking', 'typing', 'reading', 'running']);
const WAITING = new Set(['waiting_permission', 'waiting_input']);
const LABEL: Record<string, string> = {
  starting: 'starting',
  thinking: 'thinking',
  typing: 'typing',
  reading: 'reading',
  running: 'running a command',
  waiting_permission: 'waiting for permission',
  waiting_input: 'waiting for you',
  idle: 'idle',
  exited: 'stopped',
  error: 'error',
};
const REFRESH_MS = 1000;

/** Control characters from a worker's own text (a file name, a command) must not reach the terminal. */
// eslint-disable-next-line no-control-regex
const plain = (s: string): string => s.replace(/[\x00-\x1f\x7f-\x9f]/g, ' ');

const cut = (s: string, n: number): string => (n > 1 && s.length > n ? `${s.slice(0, n - 1)}…` : s);

export interface OfficeOptions {
  home: string;
  color: boolean;
  /** Terminal width; 0 = no limit. */
  width: number;
}

/** The lines of the table. Pure, so tests can read them. */
export function renderOffice(workers: Worker[], o: OfficeOptions): string[] {
  const working = workers.filter((w) => WORKING.has(w.status)).length;
  const waiting = workers.filter((w) => WAITING.has(w.status)).length;
  const head =
    workers.length === 0
      ? 'No workers. Start one: teamhouse claude  (or agy, codex, gemini)'
      : `${workers.length} ${workers.length === 1 ? 'worker' : 'workers'} · ${working} working` +
        (waiting ? ` · ${waiting} waiting for you` : '');
  const lines = [bold(paint(AMBER, 'TeamHouse office', o.color), o.color) + dim(`  ${head}`, o.color), ''];
  const nameW = Math.max(4, ...workers.map((w) => plain(w.name).length));
  const toolW = Math.max(6, ...workers.map((w) => (PROVIDER_LABEL[w.provider ?? 'claude'] ?? w.provider ?? '').length));
  const stateW = Math.max(...Object.values(LABEL).map((s) => s.length));
  for (const w of workers) {
    const provider = w.provider ?? 'claude';
    const state = LABEL[w.status] ?? w.status;
    const hot = WAITING.has(w.status) || w.status === 'error';
    const mark = w.status === 'error' ? '!' : hot ? '●' : WORKING.has(w.status) ? '●' : '○';
    const markColor = w.status === 'error' ? DANGER : hot || WORKING.has(w.status) ? AMBER : MUTED;
    const doing = w.activity
      ? plain([w.activity.tool, w.activity.target].filter(Boolean).join(' '))
      : plain(shortPath(w.projectPath, o.home));
    const fixed = 2 + nameW + 2 + toolW + 2 + stateW + 2;
    const room = o.width > 0 ? Math.max(8, o.width - fixed) : 0;
    lines.push(
      paint(markColor, mark, o.color) +
        ' ' +
        bold(plain(w.name).padEnd(nameW), o.color) +
        '  ' +
        paint(PROVIDER_COLOR[provider] ?? MUTED, (PROVIDER_LABEL[provider] ?? provider).padEnd(toolW), o.color) +
        '  ' +
        paint(hot ? AMBER : MUTED, state.padEnd(stateW), o.color) +
        '  ' +
        dim(room ? cut(doing, room) : doing, o.color),
    );
  }
  return lines;
}

export async function office(e: Env, o: { json: boolean }, color: boolean, width: number): Promise<void> {
  const { agents } = await api<{ agents: Worker[] }>(e, 'GET', '/v1/agents');
  if (o.json) return e.out(JSON.stringify(agents, null, 2));
  for (const l of renderOffice(agents, { home: e.home, color, width })) e.out(l);
}

/** The same table, redrawn every second, until q, Ctrl+C or Ctrl+]. */
export async function officeLive(e: Env, tty: Tty, color: boolean): Promise<void> {
  tty.write('\x1b[?1049h\x1b[?25l');
  tty.setRaw(true);
  let stop: () => void = () => undefined;
  const stopped = new Promise<void>((r) => (stop = r));
  tty.onKey((k) => {
    if (k.toLowerCase() === 'q' || k.includes('\x03') || k.includes('\x1d')) stop();
  });
  const draw = async (): Promise<void> => {
    const { agents } = await api<{ agents: Worker[] }>(e, 'GET', '/v1/agents');
    const lines = renderOffice(agents, { home: e.home, color, width: tty.columns() });
    lines.push('', dim('q leaves', color));
    tty.write(`\x1b[H\x1b[J${lines.slice(0, tty.rows()).join('\r\n')}`);
  };
  try {
    let failed: unknown;
    await draw().catch((err: unknown) => (failed = err));
    if (failed) throw failed;
    const timer = setInterval(() => void draw().catch(() => stop()), REFRESH_MS);
    try {
      await stopped;
    } finally {
      clearInterval(timer);
    }
  } finally {
    tty.setRaw(false);
    tty.stop();
    tty.write(RESTORE);
  }
}
