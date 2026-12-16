// Every turn re-reads the whole context, so a long session spends the limit faster. Says when to suggest /compact.

/** Absolute size, because 75% of a 1M window would come far too late for the subscription limit. */
const TOKENS = 150_000;
const USED_PCT = 75;

export class ContextAdvice {
  private readonly advised = new Set<string>();

  /** True once per long stretch: again only after the context shrank well below the threshold (compact, clear). */
  check(sessionId: string, tokens: number | undefined, usedPct: number | undefined): boolean {
    if ((tokens ?? 0) >= TOKENS || (usedPct ?? 0) >= USED_PCT) {
      if (this.advised.has(sessionId)) return false;
      this.advised.add(sessionId);
      return true;
    }
    if ((tokens ?? 0) < TOKENS / 2 && (usedPct ?? 0) < USED_PCT / 2) this.advised.delete(sessionId);
    return false;
  }
}
