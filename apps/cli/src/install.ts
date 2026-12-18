// `teamhouse install` / `teamhouse update`, and the offer `teamhouse` makes when the app is missing: the latest Linux
// AppImage from GitHub Releases, checked against the release's SHA256SUMS, into ~/Applications. Nothing else is changed.
import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { chmod, mkdir, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { CliError, EXIT } from './errors.js';
import type { Env } from './types.js';

const LATEST = 'https://github.com/osimxon-dev/team-house/releases/latest/download';
const RELEASES = 'https://github.com/osimxon-dev/team-house/releases';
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

/** Installs the latest app, or says it is already there. Returns the AppImage's path. Removes older TeamHouse AppImages. */
export async function installApp(e: Env): Promise<string> {
  if (!canInstall(e))
    throw new CliError(
      EXIT.error,
      `Download the installer for your system from ${RELEASES} (only Linux x64 installs from here).`,
    );
  const get = e.fetch ?? fetch;
  const sumsRes = await get(`${LATEST}/SHA256SUMS`).catch(() => null);
  if (!sumsRes?.ok) throw new CliError(EXIT.error, `Could not read the latest release (${RELEASES}).`);
  const file = pickAppImage(await sumsRes.text());
  if (!file) throw new CliError(EXIT.error, `The latest release has no Linux AppImage (${RELEASES}).`);
  const dir = join(e.home, 'Applications');
  const target = join(dir, file.name);
  const older = e.listDir(dir).filter((f) => APPIMAGE.test(f) && f !== file.name);
  if (e.exists(target)) {
    e.out(`TeamHouse is up to date: ${target}`);
    return target;
  }
  const res = await get(`${LATEST}/${file.name}`).catch(() => null);
  if (!res?.ok || !res.body) throw new CliError(EXIT.error, `Could not download ${file.name}.`);
  const total = Number(res.headers.get('content-length')) || 0;
  e.out(`Downloading ${file.name}${total ? ` (${Math.round(total / 1048576)} MB)` : ''}…`);
  await mkdir(dir, { recursive: true });
  const part = `${target}.part`;
  const hash = createHash('sha256');
  const out = createWriteStream(part);
  let got = 0;
  let shown = 0;
  try {
    for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
      hash.update(chunk);
      if (!out.write(chunk)) await new Promise<void>((r) => out.once('drain', () => r()));
      got += chunk.length;
      const pct = total ? Math.floor((got / total) * 10) * 10 : 0;
      if (pct > shown) e.out(`  ${(shown = pct)}%`);
    }
    await new Promise<void>((ok, fail) => out.end((err?: Error | null) => (err ? fail(err) : ok())));
  } catch {
    out.destroy();
    await rm(part, { force: true });
    throw new CliError(EXIT.error, `The download of ${file.name} broke off. Try again.`);
  }
  if (hash.digest('hex') !== file.sha256) {
    await rm(part, { force: true });
    throw new CliError(EXIT.error, `${file.name} does not match the release's SHA256SUMS: nothing was installed.`);
  }
  await chmod(part, 0o755);
  await rename(part, target);
  for (const f of older) await rm(join(dir, f), { force: true });
  e.out(`Installed ${target}${older.length ? ` (removed ${older.join(', ')})` : ''}.`);
  return target;
}
