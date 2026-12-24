// The tests make hundreds of temporary folders. They all go into one, which is removed when the run ends: `/tmp` is in
// memory on many Linux systems, so what stays there is lost memory until the next restart.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export default function setup(): () => void {
  const dir = mkdtempSync(join(tmpdir(), 'teamhouse-tests-'));
  for (const name of ['TMPDIR', 'TEMP', 'TMP']) process.env[name] = dir; // os.tmpdir() reads these; the workers inherit them
  return () => rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
}
