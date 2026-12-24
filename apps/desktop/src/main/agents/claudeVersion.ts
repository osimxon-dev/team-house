export type Version = readonly [major: number, minor: number, patch: number];

/** Is the version in `claude --version`'s line at least `min`? Undefined when the line has no version. */
export function versionAtLeast(line: string | undefined, min: Version): boolean | undefined {
  const m = /(\d+)\.(\d+)\.(\d+)/.exec(line ?? '');
  if (!m) return undefined;
  for (const [i, want] of min.entries()) {
    const have = Number(m[i + 1]);
    if (have !== want) return have > want;
  }
  return true;
}
