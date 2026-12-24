// `teamhouse install` / `teamhouse update`, and the offer `teamhouse` makes when the app is missing: the latest Linux
// AppImage from GitHub Releases, checked against the release's SHA256SUMS, into ~/Applications. Nothing else is changed.
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { chmod, mkdir, open as openFile, rename, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { CliError, EXIT } from './errors.js';
import type { Env } from './types.js';

const LATEST = 'https://github.com/osimxon-dev/team-house/releases/latest/download';
const RELEASES = 'https://github.com/osimxon-dev/team-house/releases';
/** Tries in a row that may bring nothing, and how long a connection may be silent. */
const TRIES = 5;
const STALL_MS = 30_000;
/** Trying again does not help against these. */
const DISK_ERRORS = new Set(['ENOSPC', 'EDQUOT', 'EACCES', 'EPERM', 'EROFS', 'EISDIR', 'EIO', 'ENOENT']);
const APPIMAGE = /^TeamHouse-[0-9A-Za-z.-]+-x86_64\.AppImage$/;

/** Only Linux x64 has a file this command can install; elsewhere the installer is opened by hand. */
export const canInstall = (e: Env): boolean => e.platform === 'linux' && (e.arch ?? 'x64') === 'x64';

/** The AppImage line of SHA256SUMS: its name and hash. */
export function pickAppImage(sums: string): { name: string; sha256: string } | null {
  for (const line of sums.split('\n')) {
    const m = /^([0-9a-f]{64}) [ *](\S+)$/.exec(line.trim());
    if (m && APPIMAGE.test(m[2]!)) return { name: m[2]!, sha256: m[1]! };
  }
  return null;
}

/**
 * A request that could not connect is tried twice more: a slow name server can take longer than fetch waits, and the
 * next try finds the answer ready. The reason is kept, so the message says what went wrong.
 */
async function reach(get: typeof fetch, url: string): Promise<{ res?: Response; why?: string }> {
  for (let attempt = 1; ; attempt++) {
    try {
      return { res: await get(url) };
    } catch (err) {
      const { cause, message } = err as Error & { cause?: { code?: string } };
      if (attempt === 3) return { why: cause?.code ?? message };
      await new Promise((r) => setTimeout(r, attempt * 500));
    }
  }
}

const sizeOf = async (path: string): Promise<number> => {
  const s = await stat(path).catch(() => undefined);
  return s?.isFile() ? s.size : 0;
};

const sha256Of = async (path: string): Promise<string> => {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk as Uint8Array);
  return hash.digest('hex');
};

const mb = (bytes: number): number => Math.round(bytes / 1048576);

/**
 * Fetches `url` into `part`, going on from what is already there: after a broken connection, and from an earlier run. A
 * connection that brings nothing for a while counts as broken. Gives up after a few tries in a row without any progress,
 * and keeps the file for the next run. Whether it is the right file is checked afterwards, by its hash.
 */
async function download(e: Env, get: typeof fetch, url: string, part: string, name: string): Promise<void> {
  let why = '';
  let shown = 0;
  let best = await sizeOf(part);
  for (let failed = 0; failed < TRIES; failed++) {
    if (failed > 0) await new Promise((r) => setTimeout(r, e.retryMs ?? failed * 1000));
    const have = await sizeOf(part);
    const ctl = new AbortController();
    let stall = setTimeout(() => ctl.abort(), STALL_MS);
    try {
      const res = await get(url, { signal: ctl.signal, headers: have ? { range: `bytes=${have}-` } : {} });
      if (res.status === 416) return; // nothing after what we have: it is all there
      if (!res.ok || !res.body) {
        why = `HTTP ${res.status}`;
        if (res.status < 500 && res.status !== 429) break; // it will say the same again
        continue;
      }
      let got = res.status === 206 ? have : 0; // 200: the server sends all of it again
      const total = got + (Number(res.headers.get('content-length')) || 0);
      if (got > 0) e.out(`Going on with ${name} from ${mb(got)} MB…`);
      else e.out(`Downloading ${name}${total ? ` (${mb(total)} MB)` : ''}…`);
      // Written piece by piece, so a broken connection loses nothing that has arrived.
      const file = await openFile(part, got > 0 ? 'a' : 'w');
      try {
        for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
          clearTimeout(stall);
          stall = setTimeout(() => ctl.abort(), STALL_MS);
          await file.appendFile(chunk);
          got += chunk.length;
          const pct = total ? Math.floor((got / total) * 10) * 10 : 0;
          if (pct > shown) e.out(`  ${(shown = pct)}%`);
        }
      } finally {
        await file.close();
      }
      if (got >= total) return;
      why = 'the connection ended early';
    } catch (err) {
      const { code, cause, message } = err as Error & { code?: string; cause?: { code?: string } };
      if (code && DISK_ERRORS.has(code)) throw new CliError(EXIT.error, `Could not write ${part}: ${code}.`);
      why = ctl.signal.aborted ? 'the connection went silent' : (cause?.code ?? message);
    } finally {
      clearTimeout(stall);
    }
    const size = await sizeOf(part);
    if (size > best) [best, failed] = [size, -1]; // it did move on: start counting again
  }
  const kept = await sizeOf(part);
  throw new CliError(
    EXIT.error,
    `Could not download ${name}: ${why}.${kept ? ` ${mb(kept)} MB are kept: run the command again to go on.` : ' Try again.'}`,
  );
}

/** Installs the latest app, or says it is already there. Returns the AppImage's path. Removes older TeamHouse AppImages. */
export async function installApp(e: Env): Promise<string> {
  if (!canInstall(e))
    throw new CliError(
      EXIT.error,
      `Download the installer for your system from ${RELEASES} (only Linux x64 installs from here).`,
    );
  const get = e.fetch ?? fetch;
  const { res: sumsRes, why } = await reach(get, `${LATEST}/SHA256SUMS`);
  if (!sumsRes?.ok)
    throw new CliError(
      EXIT.error,
      `Could not read the latest release (${RELEASES}): ${why ?? `HTTP ${sumsRes?.status}`}. Try again.`,
    );
  const file = pickAppImage(await sumsRes.text());
  if (!file) throw new CliError(EXIT.error, `The latest release has no Linux AppImage (${RELEASES}).`);
  const dir = join(e.home, 'Applications');
  const target = join(dir, file.name);
  // Older versions, and a download of one that was never finished.
  const older = e
    .listDir(dir)
    .filter((f) => APPIMAGE.test(f.replace(/\.part$/, '')) && f.replace(/\.part$/, '') !== file.name);
  if (e.exists(target)) {
    e.out(`TeamHouse is up to date: ${target}`);
    return target;
  }
  await mkdir(dir, { recursive: true }).catch((err: NodeJS.ErrnoException) => {
    throw new CliError(EXIT.error, `Could not write ${dir}: ${err.code}.`);
  });
  const part = `${target}.part`;
  await download(e, get, `${LATEST}/${file.name}`, part, file.name);
  if ((await sha256Of(part)) !== file.sha256) {
    await rm(part, { force: true });
    throw new CliError(EXIT.error, `${file.name} does not match the release's SHA256SUMS: nothing was installed.`);
  }
  await chmod(part, 0o755);
  await rename(part, target);
  for (const f of older) await rm(join(dir, f), { force: true });
  e.out(`Installed ${target}${older.length ? ` (removed ${older.join(', ')})` : ''}.`);
  return target;
}
