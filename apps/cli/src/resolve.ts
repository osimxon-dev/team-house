import { CliError, EXIT } from './errors.js';
import type { Worker } from './types.js';

const label = (w: Worker): string => `${w.id.slice(0, 8)} (${w.name})`;

/** A worker by full id, id prefix (4+ characters) or exact name (any case). Exit 4 when there is none or several. */
export function resolveWorker(query: string, workers: Worker[]): Worker {
  const q = query.trim().toLowerCase();
  const exact = workers.filter((w) => w.id.toLowerCase() === q);
  const byPrefix = q.length >= 4 ? workers.filter((w) => w.id.toLowerCase().startsWith(q)) : [];
  const byName = workers.filter((w) => w.name.toLowerCase() === q);
  const found = exact.length ? exact : byPrefix.length ? byPrefix : byName;
  if (found.length === 1 && found[0]) return found[0];
  if (found.length === 0) throw new CliError(EXIT.notFound, `no worker "${query}". See: teamhouse list`);
  throw new CliError(
    EXIT.notFound,
    `"${query}" matches ${found.length} workers: ${found.map(label).join(', ')}. Use the id.`,
  );
}

/**
 * "Agent 1, run the tests" -> the worker "Agent 1" and "run the tests". Names may hold spaces ("Agent 1" is what a worker
 * without a name gets), so the longest name that fits wins. Otherwise the first word is an id or the start of one.
 */
export function splitAddress(typed: string, workers: Worker[]): { worker: Worker; text: string } {
  const lower = typed.toLowerCase();
  const names = workers.map((w) => w.name).filter((n) => lower.startsWith(n.toLowerCase()));
  const fits = names.filter((n) => /^([\s,:]|$)/.test(typed.slice(n.length))).sort((a, b) => b.length - a.length);
  const who = fits[0] ?? typed.split(/\s/, 1)[0]!;
  const text = typed.slice(who.length).replace(/^[,:]/, '').trim();
  const worker = resolveWorker(who, workers);
  if (!text) throw new CliError(EXIT.usage, 'usage: @Name message');
  return { worker, text };
}
