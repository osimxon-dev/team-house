// The app's main colour follows the AI tools at work: Claude keeps the amber, Codex is white, Gemini blue, Antigravity
// green. With several tools, filled surfaces (--accent-fill) show all their colours side by side, and text and borders,
// which must stay readable, take the first one.
import type { AgentProvider, AgentSession } from '@teamhouse/shared';

const ORDER: AgentProvider[] = ['claude', 'codex', 'gemini', 'agy'];

// Only used next to other colours or instead of the amber: Claude comes first, so --color-accent is the amber then.
const color = (p: AgentProvider): string => (p === 'claude' ? 'var(--color-accent)' : `var(--color-provider-${p})`);

/** The tools of the running workers, in a fixed order. Nobody at work: Claude's colour. */
export function activeProviders(agents: readonly Pick<AgentSession, 'provider' | 'status'>[]): AgentProvider[] {
  const on = new Set(agents.filter((a) => a.status !== 'exited').map((a) => a.provider ?? 'claude'));
  return on.size > 0 ? ORDER.filter((p) => on.has(p)) : ['claude'];
}

/** The CSS variables for these tools; null = the value of tokens.css. */
export function accentVars(providers: readonly AgentProvider[]): Record<string, string | null> {
  const first = providers[0]!;
  const own = first !== 'claude';
  return {
    '--color-accent': own ? color(first) : null,
    '--color-accent-soft': own ? `color-mix(in srgb, ${color(first)} 16%, var(--color-bg))` : null,
    '--accent-fill': providers.length > 1 ? `linear-gradient(90deg, ${providers.map(color).join(', ')})` : null,
  };
}

export function applyAccent(agents: readonly AgentSession[]): void {
  const { style } = document.documentElement;
  for (const [name, value] of Object.entries(accentVars(activeProviders(agents)))) style.setProperty(name, value);
}
