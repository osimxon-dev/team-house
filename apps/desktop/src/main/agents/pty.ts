// The only file that touches node-pty. Everything else uses these interfaces so tests can inject a fake.
import { onPath, resolveLaunch } from './command.js';

export interface PtyProc {
  readonly pid: number;
  write(data: string): void;
  resize(cols: number, rows: number): void;
  kill(): void;
  onData(cb: (data: string) => void): void;
  onExit(cb: (e: { exitCode: number; signal?: number }) => void): void;
}
export interface PtySpawnOptions {
  cwd: string;
  env: Record<string, string>;
  cols: number;
  rows: number;
}
export type SpawnPty = (file: string, args: string[], opts: PtySpawnOptions) => PtyProc;

/** How long a stopped tool may take to end by itself. */
const KILL_AFTER_MS = 5000;

/** node-pty is built for Electron's ABI (scripts/rebuild-pty.mjs), so it only loads inside Electron. */
export function nodePtySpawn(): SpawnPty {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pty = require('node-pty') as typeof import('node-pty');
  return (file, args, opts) => {
    const launch = resolveLaunch(file, args, opts.env);
    if (!launch) throw new Error(`${file} was not found on PATH (on Windows use the native installer of Claude Code)`);
    // Elsewhere a missing program only shows as a terminal that closes at once: say it before starting.
    if (process.platform !== 'win32' && !onPath(file, opts.env['PATH']))
      throw new Error(`${file} was not found on PATH`);
    const p = pty.spawn(launch.file, launch.args, {
      name: 'xterm-256color',
      cols: opts.cols,
      rows: opts.rows,
      cwd: opts.cwd,
      env: opts.env,
    });
    let hard: NodeJS.Timeout | undefined;
    p.onExit(() => clearTimeout(hard));
    return {
      pid: p.pid,
      write: (d) => p.write(d),
      resize: (c, r) => p.resize(c, r),
      kill: () => {
        p.kill();
        // A tool that ignores the hang-up would stay in the list for ever. Windows knows no signals: it is over there already.
        if (process.platform !== 'win32') hard ??= setTimeout(() => p.kill('SIGKILL'), KILL_AFTER_MS);
      },
      onData: (cb) => {
        p.onData(cb);
      },
      onExit: (cb) => {
        p.onExit((e) => cb(e));
      },
    };
  };
}
