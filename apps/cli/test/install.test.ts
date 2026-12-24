import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { open } from '../src/commands.js';
import { installApp, pickAppImage } from '../src/install.js';
import { makeRig, type Rig } from './helpers.js';

const APP = Buffer.from('#!/bin/sh\necho teamhouse\n');
const NAME = 'TeamHouse-0.6.0-x86_64.AppImage';
const sums = (body: Buffer, name = NAME): string =>
  `${createHash('sha256').update(body).digest('hex')}  ${name}\n${'a'.repeat(64)}  SHA256SUMS-windows\n`;

let rig: Rig | undefined;
afterEach(async () => rig?.close());

/** A rig whose file checks see the real temp folder, and a fake GitHub serving one release. */
async function setup(files: Record<string, string | Buffer>, over: Parameters<typeof makeRig>[0] = {}) {
  const asked: string[] = [];
  const fetched: string[] = [];
  rig = await makeRig({
    exists: existsSync,
    listDir: (p) => (existsSync(p) ? readdirSync(p) : []),
    fetch: (async (url: string) => {
      fetched.push(url);
      const name = url.split('/').at(-1)!;
      const body = files[name];
      return body === undefined
        ? new Response('nope', { status: 404 })
        : new Response(typeof body === 'string' ? body : new Uint8Array(body));
    }) as typeof fetch,
    ...over,
  });
  rig.env.ask ??= async (q) => {
    asked.push(q);
    return true;
  };
  return { rig, asked, fetched, apps: join(rig.env.home, 'Applications') };
}

describe('teamhouse install', () => {
  it('reads the AppImage line of SHA256SUMS', () => {
    expect(pickAppImage(sums(APP))).toEqual({ name: NAME, sha256: createHash('sha256').update(APP).digest('hex') });
    expect(pickAppImage('x  TeamHouse.exe\n')).toBeNull();
  });

  it('downloads the latest AppImage, checks it, makes it runnable and removes the older one', async () => {
    const s = await setup({ SHA256SUMS: sums(APP), [NAME]: APP });
    await mkdir(s.apps, { recursive: true });
    await writeFile(join(s.apps, 'TeamHouse-0.5.1-x86_64.AppImage'), 'old');
    await writeFile(join(s.apps, 'notes.txt'), 'mine');
    expect(await installApp(s.rig.env)).toBe(join(s.apps, NAME));
    expect(readFileSync(join(s.apps, NAME))).toEqual(APP);
    // Windows has no executable bit (the command installs nothing there anyway).
    if (process.platform !== 'win32') expect(statSync(join(s.apps, NAME)).mode & 0o111).not.toBe(0);
    expect(readdirSync(s.apps).sort()).toEqual([NAME, 'notes.txt']);
    expect(s.fetched).toEqual([
      'https://github.com/osimxon-dev/team-house/releases/latest/download/SHA256SUMS',
      `https://github.com/osimxon-dev/team-house/releases/latest/download/${NAME}`,
    ]);
    // Again: already there, nothing downloaded.
    await installApp(s.rig.env);
    expect(s.rig.out.at(-1)).toContain('up to date');
    expect(s.fetched).toHaveLength(3);
  });

  it('installs nothing when the file does not match SHA256SUMS', async () => {
    const s = await setup({ SHA256SUMS: sums(APP), [NAME]: Buffer.from('changed') });
    await expect(installApp(s.rig.env)).rejects.toThrow('does not match');
    expect(existsSync(s.apps) ? readdirSync(s.apps) : []).toEqual([]);
  });

  it('tries again when it cannot connect, and then says why', async () => {
    let calls = 0;
    const offline = (): never => {
      calls++;
      throw new TypeError('fetch failed', { cause: { code: 'UND_ERR_CONNECT_TIMEOUT' } });
    };
    const s = await setup({ SHA256SUMS: sums(APP), [NAME]: APP });
    const online = s.rig.env.fetch!;
    s.rig.env.fetch = (async (url: string) => (calls === 0 ? offline() : online(url))) as typeof fetch;
    expect(await installApp(s.rig.env)).toBe(join(s.apps, NAME));
    calls = 0;
    s.rig.env.fetch = (async () => offline()) as typeof fetch;
    await expect(installApp(s.rig.env)).rejects.toThrow('UND_ERR_CONNECT_TIMEOUT');
    expect(calls).toBe(3);
  });

  it('points elsewhere on other systems', async () => {
    const s = await setup({}, { platform: 'darwin' });
    await expect(installApp(s.rig.env)).rejects.toThrow('releases');
    expect(s.fetched).toEqual([]);
  });
});

describe('a download that breaks', () => {
  const PART = `${NAME}.part`;
  /** A server that knows `Range` and drops the connection after `chunk` bytes; `drops` = how many times it does so. */
  async function flaky(chunk: number, drops: number, ranges = true) {
    const s = await setup({ SHA256SUMS: sums(APP) }, { retryMs: 0 });
    const plain = s.rig.env.fetch!;
    const asked: (string | null)[] = [];
    let left = drops;
    s.rig.env.fetch = (async (url: string, init?: RequestInit) => {
      if (!url.endsWith(NAME)) return plain(url);
      const range = new Headers(init?.headers).get('range');
      asked.push(range);
      const from = ranges && range ? Number(/\d+/.exec(range)![0]) : 0;
      if (from >= APP.length) return new Response(null, { status: 416 });
      const rest = APP.subarray(from);
      const broken = left-- > 0;
      const body = new ReadableStream<Uint8Array>({
        start(c) {
          c.enqueue(new Uint8Array(broken ? rest.subarray(0, chunk) : rest));
          if (!broken) c.close();
        },
        // The bytes above arrive first, then the connection is gone.
        pull(c) {
          if (broken) c.error(new TypeError('terminated', { cause: { code: 'ECONNRESET' } }));
        },
      });
      return new Response(body, {
        status: from ? 206 : 200,
        headers: { 'content-length': String(rest.length) },
      });
    }) as typeof fetch;
    return { ...s, ranges: asked, more: (n: number) => (left = n) };
  }

  it('goes on where it stopped, as long as something arrives', async () => {
    const s = await flaky(3, 7);
    await installApp(s.rig.env);
    expect(readFileSync(join(s.apps, NAME))).toEqual(APP);
    expect(s.ranges).toEqual([null, ...[3, 6, 9, 12, 15, 18, 21].map((n) => `bytes=${n}-`)]);
    expect(readdirSync(s.apps)).toEqual([NAME]);
  });

  it('gives up when nothing arrives any more, keeps what it has, and the next run goes on', async () => {
    const s = await flaky(5, 1);
    const online = s.rig.env.fetch!;
    let calls = 0;
    s.rig.env.fetch = (async (url: string, init?: RequestInit) => {
      if (url.endsWith(NAME) && ++calls > 1) throw new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } });
      return online(url, init);
    }) as typeof fetch;
    await expect(installApp(s.rig.env)).rejects.toThrow(/ENOTFOUND.*are kept: run the command again/);
    expect(calls).toBe(6); // one that brought 5 bytes, then five in a row without any
    expect(readFileSync(join(s.apps, PART))).toEqual(APP.subarray(0, 5));
    s.rig.env.fetch = online;
    await installApp(s.rig.env);
    expect(s.ranges.at(-1)).toBe('bytes=5-');
    expect(readFileSync(join(s.apps, NAME))).toEqual(APP);
  });

  it('starts over when the server cannot go on in the middle', async () => {
    const s = await flaky(4, 1, false);
    await installApp(s.rig.env);
    expect(readFileSync(join(s.apps, NAME))).toEqual(APP);
  });

  it('checks a file that was already complete, and throws away one that is wrong', async () => {
    const s = await flaky(0, 0);
    await mkdir(s.apps, { recursive: true });
    await writeFile(join(s.apps, PART), Buffer.from('x'.repeat(APP.length)));
    await expect(installApp(s.rig.env)).rejects.toThrow('does not match');
    expect(readdirSync(s.apps)).toEqual([]);
    await writeFile(join(s.apps, PART), APP);
    await writeFile(join(s.apps, 'TeamHouse-0.5.9-x86_64.AppImage.part'), 'never finished');
    await installApp(s.rig.env);
    expect(readdirSync(s.apps)).toEqual([NAME]);
  });

  it('says so when it cannot write, instead of trying again or crashing', async () => {
    const s = await flaky(0, 0);
    await mkdir(join(s.apps, PART), { recursive: true });
    await expect(installApp(s.rig.env)).rejects.toThrow(/Could not write .*EISDIR/);
    expect(s.ranges).toHaveLength(1);
  });
});

describe('teamhouse open without the app', () => {
  it('asks, installs and starts it', async () => {
    const s = await setup({ SHA256SUMS: sums(APP), [NAME]: APP });
    await open(s.rig.env);
    expect(s.asked).toHaveLength(1);
    expect(s.rig.launched[0]!.command).toBe(join(s.apps, NAME));
  });

  it('says how to install it when nobody can answer, or the answer is no', async () => {
    const s = await setup({ SHA256SUMS: sums(APP), [NAME]: APP }, { ask: async () => false });
    await expect(open(s.rig.env)).rejects.toThrow('teamhouse install');
    expect(s.fetched).toEqual([]);
  });
});
