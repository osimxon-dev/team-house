import { describe, expect, it } from 'vitest';
import { cleanEnv } from '../src/main/agents/env.js';

describe('cleanEnv', () => {
  it('drops every parent Claude Code marker but keeps the rest', () => {
    const out = cleanEnv({
      PATH: '/bin',
      HOME: '/h',
      CLAUDE_CODE_CHILD_SESSION: '1',
      CLAUDE_CODE_SESSION_ID: 'x',
      CLAUDECODE: '1',
      AI_AGENT: 'claude-code',
      CLAUDE_EFFORT: 'medium',
      TERM: 'dumb',
    });
    expect(out).toEqual({
      PATH: '/bin',
      HOME: '/h',
      CLAUDE_EFFORT: 'medium',
      TERM: 'xterm-256color',
      COLORTERM: 'truecolor',
    });
  });
  it('skips undefined values', () => {
    expect(cleanEnv({ A: undefined, B: 'b' })['A']).toBeUndefined();
  });
});

describe('cleanEnv and Git Bash', () => {
  it('keeps the variable that tells Claude where Git Bash is on Windows', () => {
    const out = cleanEnv({ CLAUDE_CODE_GIT_BASH_PATH: 'C:\\Git\\bin\\bash.exe', CLAUDE_CODE_SESSION_ID: 'x' });
    expect(out['CLAUDE_CODE_GIT_BASH_PATH']).toBe('C:\\Git\\bin\\bash.exe');
    expect(out['CLAUDE_CODE_SESSION_ID']).toBeUndefined();
  });
});
