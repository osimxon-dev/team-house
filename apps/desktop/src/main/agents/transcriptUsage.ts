// Incremental, deduplicated token usage reader for Claude Code JSONL transcripts.
import { open, stat } from 'node:fs/promises';
import { StringDecoder } from 'node:string_decoder';

export interface TokenBreakdown {
  rawInputTokens: number;
  cacheCreationTokens: number;
  cacheReadTokens: number;
  outputTokens: number;
  /** Total input-side tokens: rawInputTokens + cacheCreationTokens + cacheReadTokens. */
  inputTokens: number;
}

export interface SessionTranscriptUsage extends TokenBreakdown {
  /** True when no transcript could be read yet (missing path or read error). */
  unknown: boolean;
}

interface MessageTokens {
  rawInput: number;
  cacheCreation: number;
  cacheRead: number;
  output: number;
}

interface FileState {
  offset: number;
  decoder: StringDecoder;
  remainder: string;
  messages: Map<string, MessageTokens>;
  totals: TokenBreakdown;
  readable: boolean;
  failed: boolean;
  queue: Promise<boolean>;
}

const ZERO: TokenBreakdown = {
  rawInputTokens: 0,
  cacheCreationTokens: 0,
  cacheReadTokens: 0,
  outputTokens: 0,
  inputTokens: 0,
};

function nonNegInt(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.trunc(v) : 0;
}

function parseUsageLine(line: string): { id: string; tokens: MessageTokens } | null {
  const trimmed = line.trim();
  if (!trimmed) return null;
  let obj: unknown;
  try {
    obj = JSON.parse(trimmed);
  } catch {
    return null;
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
  const msg = (obj as Record<string, unknown>)['message'];
  if (!msg || typeof msg !== 'object' || Array.isArray(msg)) return null;
  const m = msg as Record<string, unknown>;
  const id = typeof m['id'] === 'string' && m['id'] ? m['id'] : undefined;
  if (!id) return null;
  const usage = m['usage'];
  if (!usage || typeof usage !== 'object' || Array.isArray(usage)) return null;
  const u = usage as Record<string, unknown>;
  return {
    id,
    tokens: {
      rawInput: nonNegInt(u['input_tokens']),
      cacheCreation: nonNegInt(u['cache_creation_input_tokens']),
      cacheRead: nonNegInt(u['cache_read_input_tokens']),
      output: nonNegInt(u['output_tokens']),
    },
  };
}

function sumMessages(messages: Map<string, MessageTokens>): TokenBreakdown {
  let rawInputTokens = 0;
  let cacheCreationTokens = 0;
  let cacheReadTokens = 0;
  let outputTokens = 0;
  for (const m of messages.values()) {
    rawInputTokens += m.rawInput;
    cacheCreationTokens += m.cacheCreation;
    cacheReadTokens += m.cacheRead;
    outputTokens += m.output;
  }
  return {
    rawInputTokens,
    cacheCreationTokens,
    cacheReadTokens,
    outputTokens,
    inputTokens: rawInputTokens + cacheCreationTokens + cacheReadTokens,
  };
}

export class TranscriptUsageTracker {
  private readonly sessions = new Map<string, Map<string, FileState>>();

  /**
   * Reads only newly appended bytes from `filePath` for `sessionId`.
   * Returns true if the session's usage or readability state changed.
   */
  ingest(sessionId: string, filePath: string): Promise<boolean> {
    let files = this.sessions.get(sessionId);
    if (!files) {
      files = new Map();
      this.sessions.set(sessionId, files);
    }
    let state = files.get(filePath);
    if (!state) {
      state = {
        offset: 0,
        decoder: new StringDecoder('utf8'),
        remainder: '',
        messages: new Map(),
        totals: { ...ZERO },
        readable: false,
        failed: false,
        queue: Promise.resolve(false),
      };
      files.set(filePath, state);
    }
    const next = state.queue.then(() => this.readIncremental(state, filePath));
    state.queue = next.catch(() => false);
    return next;
  }

  get(sessionId: string): SessionTranscriptUsage {
    const files = this.sessions.get(sessionId);
    if (!files || files.size === 0) return { ...ZERO, unknown: true };
    let rawInputTokens = 0;
    let cacheCreationTokens = 0;
    let cacheReadTokens = 0;
    let outputTokens = 0;
    let anyReadable = false;
    let anyFailed = false;
    for (const f of files.values()) {
      if (f.readable) anyReadable = true;
      if (f.failed) anyFailed = true;
      rawInputTokens += f.totals.rawInputTokens;
      cacheCreationTokens += f.totals.cacheCreationTokens;
      cacheReadTokens += f.totals.cacheReadTokens;
      outputTokens += f.totals.outputTokens;
    }
    return {
      rawInputTokens,
      cacheCreationTokens,
      cacheReadTokens,
      outputTokens,
      inputTokens: rawInputTokens + cacheCreationTokens + cacheReadTokens,
      unknown: !anyReadable && anyFailed,
    };
  }

  deleteSession(sessionId: string): void {
    this.sessions.delete(sessionId);
  }

  private async readIncremental(state: FileState, filePath: string): Promise<boolean> {
    let st;
    try {
      st = await stat(filePath);
    } catch {
      const changed = !state.failed || state.readable;
      if (!state.readable) state.failed = true;
      return changed;
    }

    let changed = state.failed || !state.readable;
    state.failed = false;
    state.readable = true;

    if (st.size < state.offset) {
      state.offset = 0;
      state.decoder = new StringDecoder('utf8');
      state.remainder = '';
      state.messages.clear();
      state.totals = { ...ZERO };
      changed = true;
    }

    if (st.size === state.offset) {
      // If a trailing line without newline was buffered previously, check if it's now valid JSON?
      // No new bytes arrived, so nothing to do.
      return changed;
    }

    const fh = await open(filePath, 'r');
    try {
      const len = st.size - state.offset;
      const buf = Buffer.allocUnsafe(len);
      let readTotal = 0;
      while (readTotal < len) {
        const { bytesRead } = await fh.read(buf, readTotal, len - readTotal, state.offset + readTotal);
        if (bytesRead === 0) break;
        readTotal += bytesRead;
      }
      state.offset += readTotal;
      const text = state.remainder + state.decoder.write(buf.subarray(0, readTotal));
      const lines = text.split('\n');
      const tail = lines.pop() ?? '';
      let parsedAny = false;

      for (const line of lines) {
        const parsed = parseUsageLine(line);
        if (parsed) {
          state.messages.set(parsed.id, parsed.tokens);
          parsedAny = true;
        }
      }

      if (tail.trim()) {
        const parsedTail = parseUsageLine(tail);
        if (parsedTail) {
          state.messages.set(parsedTail.id, parsedTail.tokens);
          state.remainder = '';
          parsedAny = true;
        } else {
          state.remainder = tail;
        }
      } else {
        state.remainder = '';
      }

      if (parsedAny) {
        state.totals = sumMessages(state.messages);
        changed = true;
      }
      return changed;
    } catch {
      if (!state.readable) state.failed = true;
      return true;
    } finally {
      await fh.close();
    }
  }
}
