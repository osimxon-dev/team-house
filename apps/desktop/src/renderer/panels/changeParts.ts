// Pieces of the Changes view: the labels for what main reports, the grouping, and drawing one diff.
import type { ChangeInfoT } from '../state/types';
import { parseDiff } from '../utils/diff';
import { t } from '../i18n';
import { el } from '../utils/dom';

export const KIND: Record<ChangeInfoT['kind'], string> = {
  create: 'changes.create',
  edit: 'changes.edit',
  delete: 'changes.delete',
};
/** Main sends a reason code (and English `note`); the text is ours, in the user's language. */
export const REASON: Record<NonNullable<ChangeInfoT['reason']>, string> = {
  not_git: 'changes.reason.notGit',
  too_big: 'changes.reason.tooBig',
  dirty_before: 'changes.reason.dirtyBefore',
  uncertain: 'changes.reason.uncertain',
  gone: 'changes.reason.gone',
};

/** The rows of each worker, in the order main sent them. A worktree (`trees`) is listed even with no tracked file: its commits can still become a pull request. */
export function byWorker(list: readonly ChangeInfoT[], trees: Iterable<string>): Map<string, ChangeInfoT[]> {
  const out = new Map<string, ChangeInfoT[]>();
  for (const c of list) out.set(c.sessionId, [...(out.get(c.sessionId) ?? []), c]);
  for (const id of trees) if (!out.has(id)) out.set(id, []);
  return out;
}

export function renderDiff(diff: string): HTMLElement {
  const lines = parseDiff(diff);
  if (lines.length === 0) return el('p', 'muted', t('changes.noDiff'));
  const pre = el('div', 'diff');
  pre.setAttribute('role', 'group');
  for (const l of lines) {
    const row = el('div', `diff-line ${l.kind}`);
    row.append(
      el('span', 'sign', l.kind === 'add' ? '+' : l.kind === 'del' ? '−' : ' '),
      el('span', undefined, l.text),
    );
    pre.append(row);
  }
  return pre;
}
