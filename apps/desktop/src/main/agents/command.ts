// How to start a command line tool by name. Linux and macOS hand the name to the OS. Windows cannot: neither node-pty
// nor execFile searches PATHEXT, and an npm `.cmd` shim is not a program. No user text ever goes through cmd.exe.
import { existsSync, readFileSync } from 'node:fs';
import { win32 } from 'node:path';

export interface Launch {
  file: string;
  args: string[];
}
export interface LaunchFs {
  exists(path: string): boolean;
  read(path: string): string;
}
const realFs: LaunchFs = { exists: existsSync, read: (p) => readFileSync(p, 'utf8') };

/** Windows environment names ignore case; a plain copy of process.env does not. */
function envValue(env: NodeJS.ProcessEnv, name: string): string {
  const key = Object.keys(env).find((k) => k.toUpperCase() === name.toUpperCase());
  return (key && env[key]) || '';
}

/** The program an npm shim starts (`"%dp0%\node_modules\...\tool.exe" %*`), or null. */
function shimTarget(shim: string, fs: LaunchFs): string | null {
  const found = [...fs.read(shim).matchAll(/"%~?dp0%?\\?([^"%]+\.(?:exe|c?js))"/gi)]
    .map((m) => win32.join(win32.dirname(shim), m[1]!))
    // npm shims also mention a node.exe next to themselves: that is the interpreter, not the tool.
    .filter((p) => win32.basename(p).toLowerCase() !== 'node.exe' && fs.exists(p));
  return found[0] ?? null;
}

/** Linux and macOS: is this program in one of the PATH folders? A path, or no PATH to look in, is left to the OS. */
export function onPath(bin: string, path: string | undefined, exists: (p: string) => boolean = existsSync): boolean {
  if (bin.includes('/') || !path) return true;
  return path.split(':').some((dir) => exists(`${dir || '.'}/${bin}`));
}

/** Null: the tool was not found, or it could only be started through cmd.exe with arguments, which we refuse. */
export function resolveLaunch(
  bin: string,
  args: string[],
  env: NodeJS.ProcessEnv,
  platform: NodeJS.Platform = process.platform,
  fs: LaunchFs = realFs,
): Launch | null {
  if (platform !== 'win32') return { file: bin, args };
  if (win32.isAbsolute(bin)) return { file: bin, args };
  const dirs = envValue(env, 'PATH')
    .split(';')
    .filter((d) => d && win32.isAbsolute(d));
  // Claude's native installer puts claude.exe here; a program started from the Start menu may not have it on PATH.
  const home = envValue(env, 'USERPROFILE');
  if (home) dirs.push(win32.join(home, '.local', 'bin'));
  for (const dir of dirs) {
    const exe = win32.join(dir, `${bin}.exe`);
    if (fs.exists(exe)) return { file: exe, args };
    const shim = win32.join(dir, `${bin}.cmd`);
    if (!fs.exists(shim)) continue;
    const target = shimTarget(shim, fs);
    if (target?.toLowerCase().endsWith('.exe')) return { file: target, args };
    if (target) {
      const node = dirs.map((d) => win32.join(d, 'node.exe')).find((p) => fs.exists(p));
      if (node) return { file: node, args: [target, ...args] };
    }
    // An unknown shim: the path comes from PATH, so starting it bare is safe. With arguments it is not.
    if (args.length === 0) return { file: envValue(env, 'ComSpec') || 'cmd.exe', args: ['/d', '/c', shim] };
    return null;
  }
  return null;
}
