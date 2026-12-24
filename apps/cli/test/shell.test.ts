import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { main } from '../src/cli.js';
import { splitAddress } from '../src/resolve.js';
import { Shell, clean } from '../src/shell.js';
import type { Terminal } from '../src/types.js';
import { json, makeRig, worker, type Rig } from './helpers.js';

const A = '3f6c1a52-8d0e-4b7a-9c11-0a1b2c3d4e51';
let rig: Rig;
let messages: { id: string; from: string; to: string; text: string }[];
let status: string;

beforeEach(async () => {
  rig = await makeRig();
  messages = [{ id: 'm1', from: A, to: 'all', text: 'ready' }];
  status = 'idle';
  rig.setHandler((req, _body, res) => {
    if (req.url === '/v1/agents') return json(res, 200, { agents: [worker(A, 'Mira', status)] });
    if (req.url === '/v1/chat' && req.method === 'GET') return json(res, 200, { messages });
    return json(res, 200, {});
  });
  await rig.writeControl();
});
afterEach(() => rig.close());

const shell = () => {
  const printed: string[] = [];
  return { s: new Shell(rig.env, (l) => printed.push(l)), printed };
};
const posts = () => rig.calls.filter((c) => c.method === 'POST').map((c) => [c.url, JSON.parse(c.body || '{}')]);

describe('clean', () => {
  it('removes escape sequences and control characters but keeps text and new lines', () => {
    expect(clean('a\x1b[31mred\x1b[0m\x1b]0;title\x07\rb\nc\u202e')).toBe('aredb\nc');
  });
});

describe('splitAddress', () => {
  const team = [worker(A, 'Agent 1'), worker(`4${A.slice(1)}`, 'Agent'), worker(`5${A.slice(1)}`, 'Mira')];
  const to = (typed: string) => {
    const r = splitAddress(typed, team);
    return [r.worker.name, r.text];
  };
  it('a name with a space, the longest that fits, with or without a comma', () => {
    expect(to('Agent 1 run the tests')).toEqual(['Agent 1', 'run the tests']);
    expect(to('agent 1, run them')).toEqual(['Agent 1', 'run them']);
    expect(to('Agent 12 files are left')).toEqual(['Agent', '12 files are left']);
    expect(to('Mira: hi')).toEqual(['Mira', 'hi']);
  });
  it('an id or its first characters', () => {
    expect(to(`${A.slice(0, 8)} hi`)).toEqual(['Agent 1', 'hi']);
  });
  it('says what is wrong', () => {
    expect(() => to('Miranda hi')).toThrow('no worker "Miranda"');
    expect(() => to('Mira')).toThrow('usage: @Name message');
  });
});

describe('Shell', () => {
  it('shows who is there but not the old chat; only what arrives later, each once; /history shows the old', async () => {
    const { s, printed } = shell();
    await s.start('0.2.0');
    await s.poll();
    expect(printed.join('\n')).toContain('Mira');
    expect(printed.join('\n')).not.toContain('ready');
    await s.line('/history');
    expect(printed.at(-1)).toBe('Mira: ready');
    messages = [...messages, { id: 'm2', from: A, to: 'all', text: 'done\x1b[2J' }];
    await s.poll();
    expect(printed.at(-1)).toBe('Mira: done');
  });

  it('sends plain text to the team and @Name text to that worker', async () => {
    const { s } = shell();
    await s.line('hello everyone');
    await s.line('@mira run the tests');
    expect(posts()).toEqual([
      ['/v1/chat', { text: 'hello everyone' }],
      [`/v1/agents/${A}/send`, { text: 'run the tests' }],
    ]);
  });

  it('says once that a worker waits for permission', async () => {
    const { s, printed } = shell();
    status = 'waiting_permission';
    await s.poll();
    await s.poll();
    expect(printed.filter((l) => l.startsWith('! Mira'))).toHaveLength(1);
  });

  it('prints errors and goes on; /quit leaves', async () => {
    const { s, printed } = shell();
    expect(await s.line('@nobody hi')).toBe(true);
    expect(printed.at(-1)).toMatch(/^error: no worker/);
    expect(await s.line('/nope')).toBe(true);
    expect(await s.line('/quit')).toBe(false);
    expect(posts()).toEqual([]);
  });
});

describe('teamhouse chat', () => {
  const fakeTerminal = (typed: string[]) => {
    const printed: string[] = [];
    let onLine: (l: string) => void = () => undefined;
    let fed = false;
    const term: Terminal = {
      print: (l) => printed.push(l),
      prompt: () => {
        if (fed) return;
        fed = true;
        for (const l of typed) onLine(l);
      },
      onLine: (cb) => (onLine = cb),
      onClose: () => undefined,
      close: () => undefined,
      pollMs: 10_000,
    };
    return { term, printed };
  };

  it('opens the chat shell in a terminal and ends with /quit', async () => {
    const { term, printed } = fakeTerminal(['/workers', '/quit']);
    expect(await main(['chat'], { ...rig.env, terminal: () => term }, '0.2.0')).toBe(0);
    expect(printed[0]).toContain('TeamHouse 0.2.0');
  });

  it('prints the help when there is no terminal', async () => {
    expect(await main([], rig.env, '0.2.0')).toBe(2);
    expect(rig.out.join('\n')).toContain('teamhouse chat');
  });
});

describe('a shell that has to start the app', () => {
  it('starts it without a window and stops it again on /quit', async () => {
    const launched: string[][] = [];
    let running = false;
    const env = {
      ...rig.env,
      env: { ...rig.env.env, TEAMHOUSE_APP: '/apps/TeamHouse.AppImage' },
      exists: () => true,
      isAlive: () => running,
      launch: (_c: string, args: string[]) => {
        launched.push(args);
        running = true;
        return 1;
      },
    };
    let onLine: (l: string) => void = () => undefined;
    const printed: string[] = [];
    let fed = false;
    const term: Terminal = {
      print: (l) => printed.push(l),
      prompt: () => {
        if (!fed) {
          fed = true;
          onLine('/quit');
        }
      },
      onLine: (cb) => (onLine = cb),
      onClose: () => undefined,
      close: () => undefined,
      pollMs: 10_000,
    };
    expect(await main(['chat'], { ...env, terminal: () => term }, '0.2.1')).toBe(0);
    expect(launched).toEqual([['--background']]);
    expect(posts().map(([url]) => url)).toContain('/v1/quit');
  });
});
