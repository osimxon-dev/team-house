export interface Worker {
  id: string;
  name: string;
  role: string;
  status: string;
  projectPath: string;
  isCoordinator: boolean;
  startedAt: string;
  /** claude, codex, gemini or agy. Absent from an older app: a Claude worker. */
  provider?: string;
  /** What it is doing now: the tool and its target (a file or a command). */
  activity?: { tool: string; target?: string };
}

export interface StatusInfo {
  apiVersion: number;
  version: string;
  pid: number;
  uptimeSeconds: number;
  workers: { total: number; running: number; byStatus: Record<string, number> };
  pendingPermissions: number;
}

/** Everything the commands touch outside their own code, so tests can swap it. */
export interface Env {
  env: Record<string, string | undefined>;
  platform: NodeJS.Platform;
  home: string;
  cwd: string;
  out: (line: string) => void;
  err: (line: string) => void;
  isAlive: (pid: number) => boolean;
  exists: (path: string) => boolean;
  listDir: (path: string) => string[];
  /** Starts a program detached from this terminal and returns its pid. */
  launch: (command: string, args: string[]) => number | undefined;
  /** Opens the line editor; absent when input or output is not a terminal (pipes, scripts). */
  terminal?: () => Terminal;
  /** The whole terminal, raw: for attaching to a worker. Absent when input or output is not a terminal. */
  tty?: () => Tty;
  arch?: string;
  /** Tests: the network for `teamhouse install`. Absent: the real `fetch`. */
  fetch?: typeof fetch;
  /** Tests: the pause before a broken download goes on. */
  retryMs?: number;
  /** A yes/no question in the terminal (default yes). Absent when nobody can answer: scripts, pipes, the chat. */
  ask?: (question: string) => Promise<boolean>;
  /** The real path of a folder (symbolic links resolved). Tests may leave it out. */
  realpath?: (path: string) => string;
}

/** The user's terminal as a raw device: keys in, bytes out. */
export interface Tty {
  columns: () => number;
  rows: () => number;
  write: (s: string) => void;
  onKey: (cb: (data: string) => void) => void;
  onResize: (cb: () => void) => void;
  setRaw: (on: boolean) => void;
  /** Stops listening and lets the process end. */
  stop: () => void;
}

/** The line editor of the interactive shell. `print` writes above the line being typed. */
export interface Terminal {
  print: (line: string) => void;
  prompt: () => void;
  onLine: (cb: (line: string) => void) => void;
  onClose: (cb: () => void) => void;
  close: () => void;
  pollMs?: number;
}
