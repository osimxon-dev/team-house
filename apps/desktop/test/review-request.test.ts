import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { runCleanups, setup } from './harness.js';

afterEach(runCleanups);

it('refuses self-review and cross-project reviewers without queuing a message', async () => {
  const t = await setup();
  const other = join(t.root, 'different-project');
  await mkdir(other);
  const author = await t.manager.spawn({ projectPath: t.proj, role: 'reviewer' });
  const reviewer = await t.manager.spawn({ projectPath: other, role: 'reviewer' });
  for (const reviewerId of [author.id, reviewer.id]) {
    const result = await t.call('review.request', { authorId: author.id, reviewerId });
    expect(result.error?.code).toBe('validation');
  }
  expect(t.manager.chatHistory()).toEqual([]);
});
