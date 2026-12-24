// Which workers' changes are listed, and in which order. What one row holds is in bash-changes.test.ts.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import type { AgentSession } from '@teamhouse/shared';
import { ChangeTracker } from '../src/main/agents/changes.js';
import { SqliteStore } from '../src/main/store.js';

function office() {
  const root = mkdtempSync(join(tmpdir(), 'teamhouse-list-'));
  const store = new SqliteStore(':memory:');
  let clock = 0;
  const tracker = new ChangeTracker(store, {
    dir: join(root, 'sessions'),
    sessionOf: (id) => store.getSession(id),
    now: () => new Date(Date.UTC(2026, 0, 1, 0, 0, clock++)).toISOString(),
  });
  const worker = (id: string, git: boolean): string => {
    const projectPath = join(root, id);
    mkdirSync(projectPath);
    if (git) execFileSync('git', ['init', '-q', projectPath]);
    store.saveSession({
      id,
      name: id,
      role: 'worker',
      projectPath,
      spriteKey: 'worker-1',
      status: 'idle',
      isCoordinator: false,
      startedAt: '2026-01-01T00:00:00.000Z',
    } satisfies AgentSession);
    return projectPath;
  };
  const edit = async (id: string, file: string): Promise<void> => {
    const input = { file_path: file };
    await tracker.before(id, 'Write', input);
    writeFileSync(join(store.getSession(id)!.projectPath, file), 'new\n');
    await tracker.after(id, 'Write', input);
  };
  return { store, tracker, worker, edit };
}

it('the worker that changed something last comes first, its files in the order it touched them', async () => {
  const { tracker, worker, edit } = office();
  worker('ada', true);
  worker('bo', true);
  await edit('ada', 'a1.txt');
  await edit('bo', 'b1.txt');
  await edit('ada', 'a2.txt');
  const { changes } = await tracker.list();
  expect(changes.map((c) => c.path.split('/').at(-1))).toEqual(['a1.txt', 'a2.txt', 'b1.txt']);
  await edit('bo', 'b2.txt');
  expect((await tracker.list()).changes[0]!.sessionId).toBe('bo');
});

it('a worker taken out of the history is not listed any more', async () => {
  const { store, tracker, worker, edit } = office();
  worker('ada', true);
  await edit('ada', 'a.txt');
  store.deactivate('ada', 'killed');
  expect((await tracker.list()).changes).toHaveLength(1);
  store.forgetSession('ada');
  expect((await tracker.list()).changes).toEqual([]);
  expect((await tracker.list('ada')).changes).toHaveLength(1); // the rows are kept, only the list is clean
});

it('a folder without git turns revert off for its own worker only', async () => {
  const { tracker, worker, edit } = office();
  worker('ada', true);
  worker('bo', false);
  await edit('ada', 'a.txt');
  await edit('bo', 'b.txt');
  const { git, changes } = await tracker.list();
  expect(git).toBe(false);
  expect(Object.fromEntries(changes.map((c) => [c.sessionId, c.revertible]))).toEqual({ ada: true, bo: false });
});
