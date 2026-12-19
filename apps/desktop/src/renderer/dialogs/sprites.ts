// Which character a new worker gets: always one of its AI tool's eight.
import { CAST, type Tool } from '@teamhouse/world';

/** The first of the tool's characters no worker wears yet; when all eight are taken, they repeat in order. */
export function freeCharacter(used: readonly string[], tool: Tool = 'claude'): string {
  const order = CAST[tool];
  return order.find((k) => !used.includes(k)) ?? order[used.length % order.length]!;
}

/** The next free character, one after another: for a whole team. */
export function characterQueue(used: readonly string[], tool: Tool = 'claude'): () => string {
  const taken = [...used];
  return () => {
    const k = freeCharacter(taken, tool);
    taken.push(k);
    return k;
  };
}
