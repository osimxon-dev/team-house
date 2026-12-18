import { describe, expect, it } from 'vitest';
import { accentVars, activeProviders } from '../src/renderer/app/accent';

describe('the accent follows the AI tools at work', () => {
  it('lists the running tools once, in a fixed order; nobody at work is Claude', () => {
    expect(activeProviders([])).toEqual(['claude']);
    expect(activeProviders([{ provider: 'codex', status: 'exited' }])).toEqual(['claude']);
    expect(
      activeProviders([
        { provider: 'agy', status: 'idle' },
        { provider: 'codex', status: 'typing' },
        { status: 'idle' }, // saved before providers existed: Claude
        { provider: 'codex', status: 'idle' },
      ]),
    ).toEqual(['claude', 'codex', 'agy']);
  });

  it('Claude alone keeps the tokens; another tool alone brings its own colour', () => {
    expect(Object.values(accentVars(['claude']))).toEqual([null, null, null]);
    const codex = accentVars(['codex']);
    expect(codex['--color-accent']).toBe('var(--color-provider-codex)');
    expect(codex['--accent-fill']).toBeNull();
  });

  it('several tools share the filled surfaces; text keeps the first colour', () => {
    const mixed = accentVars(['claude', 'codex', 'agy']);
    expect(mixed['--color-accent']).toBeNull();
    expect(mixed['--accent-fill']).toBe(
      'linear-gradient(90deg, var(--color-accent), var(--color-provider-codex), var(--color-provider-agy))',
    );
  });
});
