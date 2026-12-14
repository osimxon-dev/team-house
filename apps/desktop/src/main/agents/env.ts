// Environment for a worker `claude`. Spike finding: CLAUDE_CODE_CHILD_SESSION inherited from a parent
// Claude Code session turns transcript saving off, so every CLAUDE_CODE_* marker is dropped.
// CLAUDE_CODE_GIT_BASH_PATH is not a marker: it is how a Windows user tells Claude where Git Bash is.
const DROP = /^(CLAUDE_CODE_(?!GIT_BASH_PATH$)|CLAUDECODE$|AI_AGENT$)/;

export function cleanEnv(source: NodeJS.ProcessEnv): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(source)) {
    if (value === undefined || DROP.test(key)) continue;
    out[key] = value;
  }
  // The pty is xterm.js: 256 colours and 24-bit colour both render. Without COLORTERM, colour detection (supports-color)
  // stops at 256 colours, so Claude's RGB colours are rounded to the nearest palette entry.
  out['TERM'] = 'xterm-256color';
  out['COLORTERM'] = 'truecolor';
  return out;
}
