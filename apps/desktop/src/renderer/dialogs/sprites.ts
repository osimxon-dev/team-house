// Which character a new worker gets.
import { SPRITE_KEYS } from '@teamhouse/world';

/**
 * The character the dialog starts on: the first one no running worker wears yet, so a new worker looks different
 * from the rest. The lead (white shirt) comes last; when every look is taken, they repeat in order.
 */
export function freeSprite(used: readonly string[]): string {
  const order = [...SPRITE_KEYS.slice(1), SPRITE_KEYS[0]];
  return order.find((k) => !used.includes(k)) ?? order[used.length % order.length]!;
}

/** The next free character, one after another: for a whole team. */
export function spriteQueue(used: readonly string[]): () => string {
  const taken = [...used];
  return () => {
    const k = freeSprite(taken);
    taken.push(k);
    return k;
  };
}
