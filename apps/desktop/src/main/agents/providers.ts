import type { AgentProvider } from '@teamhouse/shared';

/**
 * The terminal AI tools a worker can run. Only Claude Code has the full TeamHouse integration (permission hooks, the
 * status line for limits, the startup prompt). Codex and Gemini can separately join the team over MCP.
 */
export interface ProviderSpec {
  label: string;
  /** Program started in the worker's terminal. Looked up on PATH. */
  bin: string;
  integrated: boolean;
}

export const PROVIDERS: Record<AgentProvider, ProviderSpec> = {
  claude: { label: 'Claude Code', bin: 'claude', integrated: true },
  codex: { label: 'Codex CLI', bin: 'codex', integrated: false },
  gemini: { label: 'Gemini CLI', bin: 'gemini', integrated: false },
  agy: { label: 'Antigravity (agy)', bin: 'agy', integrated: false },
};

/** A worker saved before providers existed has none: it is a Claude worker. */
export function providerOf(p: AgentProvider | undefined): AgentProvider {
  return p ?? 'claude';
}
