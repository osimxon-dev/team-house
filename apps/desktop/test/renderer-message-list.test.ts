import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { textParts, type ChatMsg } from '../src/renderer/chat/chatModel';
import { mountMessageList } from '../src/renderer/chat/messageList';

describe('textParts', () => {
  it('cuts out code blocks, `code` and **bold**, and leaves the rest alone', () => {
    expect(textParts('Fixed **both**:\n```ts\nconst a = `x`;\n\nrun(a);\n```\nSee `a.ts`.')).toEqual([
      { kind: 'text', text: 'Fixed ' },
      { kind: 'bold', text: 'both' },
      { kind: 'text', text: ':' },
      { kind: 'block', text: 'const a = `x`;\n\nrun(a);' },
      { kind: 'text', text: 'See ' },
      { kind: 'code', text: 'a.ts' },
      { kind: 'text', text: '.' },
    ]);
  });
  it('two blocks, and one at the very start and end', () => {
    expect(textParts('```\na\n```\nand\n```sh\nb\n```').map((p) => [p.kind, p.text])).toEqual([
      ['block', 'a'],
      ['text', 'and'],
      ['block', 'b'],
    ]);
  });
  it('a block that is never closed, or a line that only mentions ```, stays text', () => {
    for (const text of ['```\nnever closed', 'use ``` to open a block', '<b>not markup</b>', ''])
      expect(textParts(text).map((p) => p.text)).toEqual(text ? [text] : []);
  });
});

describe('the message list', () => {
  class FakeEl {
    children: FakeEl[] = [];
    dataset: Record<string, string> = {};
    parent: FakeEl | null = null;
    className = '';
    textContent = '';
    scrollTop = 0;
    scrollHeight = 0;
    clientHeight = 0;
    constructor(readonly tag: string) {}
    append(...nodes: (FakeEl | string)[]): void {
      for (const n of nodes) if (typeof n !== 'string') this.children.push(Object.assign(n, { parent: this }));
    }
    remove(): void {
      this.parent!.children = this.parent!.children.filter((c) => c !== this);
    }
    setAttribute(): void {}
    addEventListener(): void {}
    getContext(): null {
      return null;
    }
  }
  beforeEach(() => {
    vi.stubGlobal('document', { createElement: (tag: string) => new FakeEl(tag) });
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe(): void {}
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  const msg = (id: string, from: string, at: string): ChatMsg => ({ id, from, to: 'all', text: id, at });
  const one = msg('one', 'user', '2026-01-02T10:00:00.000Z');
  const two = msg('two', 'ada', '2026-01-02T10:01:00.000Z');
  const three = msg('three', 'ada', '2026-01-02T10:02:00.000Z');

  it('a new message is added; what is on screen is not drawn again', () => {
    const names: Record<string, string> = {};
    const root = new FakeEl('ol');
    const list = mountMessageList(root as unknown as HTMLOListElement, (id) => ({ id, name: names[id] ?? id }));
    list.render([one, two], new Set());
    const [day, first, second] = root.children;
    expect(root.children.map((c) => c.className)).toEqual(['chat-day', 'chat-msg', 'chat-msg']);
    list.render([one, two, three], new Set(['three']));
    expect(root.children.slice(0, 3)).toEqual([day, first, second]);
    expect(root.children[1]).toBe(first);
    expect(root.children[3]!.className).toBe('chat-msg chat-in');
    expect(root.children[3]!.dataset).toHaveProperty('continued');
    // A name that becomes known changes that row and the ones after it, not the ones before.
    names['ada'] = 'Ada';
    list.render([one, two, three], new Set());
    expect(root.children[1]).toBe(first);
    expect(root.children[2]).not.toBe(second);
    expect(root.children).toHaveLength(4);
  });
});
