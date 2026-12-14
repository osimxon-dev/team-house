#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { clearLine, createInterface, cursorTo } from 'node:readline';
import { main } from './cli.js';
import type { Env, Terminal } from './types.js';

/** The single-file binary (scripts/build-sea.mjs) has no package.json next to it: the build bakes the version in. */
declare const __TEAMHOUSE_VERSION__: string | undefined;
const version =
  typeof __TEAMHOUSE_VERSION__ === 'string'
    ? __TEAMHOUSE_VERSION__
    : (JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }).version;

function terminal(): Terminal {
  const amber = process.env['NO_COLOR'] ? (s: string) => s : (s: string) => `\x1b[38;5;179m${s}\x1b[39m`;
  const rl = createInterface({ input: process.stdin, output: process.stdout, prompt: amber('› ') });
  let closed = false;
  rl.once('close', () => {
    closed = true;
  });
  return {
    print: (line) => {
      if (!closed) {
        clearLine(process.stdout, 0);
        cursorTo(process.stdout, 0);
      }
      console.log(line);
      if (!closed) rl.prompt(true);
    },
    prompt: () => {
      if (!closed) rl.prompt(true);
    },
    onLine: (cb) => void rl.on('line', cb),
    onClose: (cb) => void rl.on('close', cb),
    close: () => rl.close(),
  };
}

const env: Env = {
  ...(process.stdin.isTTY && process.stdout.isTTY ? { terminal } : {}),
  env: process.env,
  platform: process.platform,
  home: homedir(),
  cwd: process.cwd(),
  out: (l) => console.log(l),
  err: (l) => console.error(l),
  isAlive: (pid) => {
    try {
      process.kill(pid, 0);
      return true;
    } catch (e) {
      return (e as NodeJS.ErrnoException).code === 'EPERM';
    }
  },
  exists: existsSync,
  listDir: (p) => {
    try {
      return readdirSync(p);
    } catch {
      return [];
    }
  },
  launch: (command, args) => {
    const child = spawn(command, args, { detached: true, stdio: 'ignore' });
    child.on('error', () => undefined);
    child.unref();
    return child.pid;
  },
};

// No top-level await: the single-file binary is CommonJS.
void main(process.argv.slice(2), env, version).then((code) => {
  process.exitCode = code;
});
