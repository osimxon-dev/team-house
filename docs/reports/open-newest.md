# `teamhouse open` starts the newest app

## What was wrong

With two AppImages in `~/Applications`, `open` took the first in directory order, which was the older one (0.8.0 was started although 1.0.0 had been downloaded).

## What was done

The found AppImages are sorted by name with numbers compared as numbers, newest first (`apps/cli/src/commands.ts`). A `/opt` install still comes first.

## Checks

typecheck, lint, format:check, knip: 0. CLI tests: 91 passed, one of them new (0.8.0, 1.9.0, 1.10.0 → 1.10.0).

## Not done

Not tried against a published build; the fix reaches users with the next npm release.
