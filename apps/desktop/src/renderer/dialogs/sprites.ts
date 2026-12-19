// Which character a new worker gets.
import { TEAM } from '@teamhouse/world';

/** The first character no worker wears yet, starting from `first` (the tool's own); when all are taken, they repeat. */
export function freeCharacter(used: readonly string[], first: string = TEAM[0]): string {
  const order = [first, ...TEAM.filter((k) => k !== first)];
  return order.find((k) => !used.includes(k)) ?? order[used.length % order.length]!;
}

/** The next free character, one after another: for a whole team. */
export function characterQueue(used: readonly string[]): () => string {
  const taken = [...used];
  return () => {
    const k = freeCharacter(taken);
    taken.push(k);
    return k;
  };
}
