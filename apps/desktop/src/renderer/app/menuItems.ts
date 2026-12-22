// The ⋯ menu's items: a small pixel picture before each name, and the arrow keys to walk through them.
import { pixelArt } from '../utils/pixelArt';

const ICONS: Record<string, readonly string[]> = {
  // a page with a plus and a minus
  changes: ['aaaaaaa..', 'a..a..aa.', 'a.aaa..aa', 'a..a....a', 'a.......a', 'a.aaa...a', 'a.......a', 'aaaaaaaaa'],
  // a clock
  timeline: ['..aaaaa..', '.a..a..a.', 'a...a...a', 'a...a...a', 'a...aaa.a', 'a.......a', '.a.....a.', '..aaaaa..'],
  // bars
  usage: ['.......aa', '.......aa', '....aa.aa', '....aa.aa', '.aa.aa.aa', '.aa.aa.aa', '.........', 'aaaaaaaaa'],
  // an arrow turning back
  history: ['..a......', '.aa......', 'aaaaaaa..', '.aa....a.', '..a.....a', '........a', '.......a.', '..aaaaa..'],
  // a flag
  welcome: ['aa.......', 'aaaaaaa..', 'aaaaaaaa.', 'aaaaaaa..', 'aa.......', 'aa.......', 'aa.......', 'aa.......'],
  // a check mark
  doctor: ['.........', '........a', '.......aa', 'a.....aa.', 'aa...aa..', '.aa.aa...', '..aaa....', '...a.....'],
  // three sliders
  settings: ['..aa.....', 'aaaaaaaaa', '..aa.....', '.....aa..', 'aaaaaaaaa', '.....aa..', '.aa......', 'aaaaaaaaa'],
  // the letter i in a ring
  about: ['..aaaaa..', '.a.....a.', 'a...a...a', 'a.......a', 'a...a...a', 'a...a...a', '.a.....a.', '..aaaaa..'],
};

export function drawMenuIcons(menu: HTMLElement): void {
  for (const [name, rows] of Object.entries(ICONS))
    menu.querySelector(`#menu-${name}`)!.prepend(pixelArt(rows, { a: 'currentColor' }, 2));
}

/** Which item gets the focus after `key`, from item `at` (-1: none) of `n`; undefined when the key does not move it. */
export function nextItem(key: string, at: number, n: number): number | undefined {
  if (key === 'ArrowDown') return (at + 1) % n;
  if (key === 'ArrowUp') return at <= 0 ? n - 1 : at - 1;
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  return undefined;
}
