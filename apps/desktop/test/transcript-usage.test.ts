import { appendFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { TranscriptUsageTracker } from '../src/main/agents/transcriptUsage';

const dirs: string[] = [];

async function makeTempDir(): Promise<string> {
  const d = await mkdtemp(join(tmpdir(), 'teamhouse-transcript-'));
  dirs.push(d);
  return d;
}

const msgLine = (id: string, input: number, cacheCreation: number, cacheRead: number, output: number): string =>
  JSON.stringify({
    type: 'assistant',
    message: {
      id,
      role: 'assistant',
      usage: {
        input_tokens: input,
        cache_creation_input_tokens: cacheCreation,
        cache_read_input_tokens: cacheRead,
        output_tokens: output,
      },
    },
  });

afterEach(async () => {
  while (dirs.length > 0) {
    const d = dirs.pop()!;
    await rm(d, { recursive: true, force: true });
  }
});

describe('TranscriptUsageTracker', () => {
  it('sums exact transcript rows, deduplicates repeated message.id, and reads incrementally', async () => {
    const dir = await makeTempDir();
    const file = join(dir, 's1.jsonl');
    const tracker = new TranscriptUsageTracker();

    // Turn 1: [2, 40277, 0, 4], repeated twice under same message.id
    await writeFile(
      file,
      [
        JSON.stringify({ type: 'user', message: { role: 'user', content: 'hi' } }),
        msgLine('msg_1', 2, 40277, 0, 1),
        msgLine('msg_1', 2, 40277, 0, 4),
      ].join('\n') + '\n',
    );

    expect(await tracker.ingest('s1', file)).toBe(true);
    expect(tracker.get('s1')).toEqual({
      rawInputTokens: 2,
      cacheCreationTokens: 40277,
      cacheReadTokens: 0,
      inputTokens: 40279,
      outputTokens: 4,
      unknown: false,
    });

    // No new bytes -> returns false
    expect(await tracker.ingest('s1', file)).toBe(false);

    // Turn 2: [2, 19435, 20888, 4] appended incrementally (also with duplicate message.id)
    await appendFile(
      file,
      [msgLine('msg_2', 2, 19435, 20888, 2), msgLine('msg_2', 2, 19435, 20888, 4)].join('\n') + '\n',
    );

    expect(await tracker.ingest('s1', file)).toBe(true);
    expect(tracker.get('s1')).toEqual({
      rawInputTokens: 4,
      cacheCreationTokens: 59712,
      cacheReadTokens: 20888,
      inputTokens: 80604,
      outputTokens: 8,
      unknown: false,
    });
  });

  it('preserves prior spend across /clear (new transcript_path) and adds subagent transcripts', async () => {
    const dir = await makeTempDir();
    const t1 = join(dir, 'before-clear.jsonl');
    const t2 = join(dir, 'after-clear.jsonl');
    const sub = join(dir, 'agent-sub1.jsonl');
    const tracker = new TranscriptUsageTracker();

    await writeFile(t1, msgLine('msg_1', 2, 40277, 0, 4) + '\n');
    await tracker.ingest('s1', t1);

    await writeFile(t2, msgLine('msg_2', 2, 19435, 20888, 4) + '\n');
    await tracker.ingest('s1', t2);

    await writeFile(sub, msgLine('msg_sub', 10, 0, 100, 5) + '\n');
    await tracker.ingest('s1', sub);

    expect(tracker.get('s1')).toEqual({
      rawInputTokens: 14,
      cacheCreationTokens: 59712,
      cacheReadTokens: 20988,
      inputTokens: 80714,
      outputTokens: 13,
      unknown: false,
    });
  });

  it('counts a message once when a resumed transcript repeats it', async () => {
    const dir = await makeTempDir();
    const t1 = join(dir, 'first.jsonl');
    const t2 = join(dir, 'resumed.jsonl');
    const tracker = new TranscriptUsageTracker();

    await writeFile(t1, msgLine('msg_1', 2, 40277, 0, 4) + '\n');
    await tracker.ingest('s1', t1);
    await writeFile(t2, [msgLine('msg_1', 2, 40277, 0, 4), msgLine('msg_2', 2, 19435, 20888, 4)].join('\n') + '\n');
    await tracker.ingest('s1', t2);

    expect(tracker.get('s1')).toMatchObject({ inputTokens: 80604, outputTokens: 8 });
  });

  it('reports unknown when transcript cannot be read and recovers once readable', async () => {
    const dir = await makeTempDir();
    const missing = join(dir, 'missing.jsonl');
    const tracker = new TranscriptUsageTracker();

    await tracker.ingest('s1', missing);
    expect(tracker.get('s1').unknown).toBe(true);

    await writeFile(missing, msgLine('msg_1', 5, 10, 20, 3) + '\n');
    expect(await tracker.ingest('s1', missing)).toBe(true);
    expect(tracker.get('s1')).toEqual({
      rawInputTokens: 5,
      cacheCreationTokens: 10,
      cacheReadTokens: 20,
      inputTokens: 35,
      outputTokens: 3,
      unknown: false,
    });
  });
});
