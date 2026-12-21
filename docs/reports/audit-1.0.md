# Review of the 1.0 features

## Fixed

1. Chat: `@Agent 2, look` answered "no active worker". A comma or colon after the name is now accepted.
2. Inspector and usage panel showed "0 tokens" for Codex, Gemini and Antigravity, which report nothing. They now show "unknown".
3. A plan task or work split that went to a Codex or Gemini worker waited silently: nothing is typed into their terminals. The chat now says which worker to prompt.

## Checks

typecheck, lint, format:check, knip: 0. desktop 840 passed, 2 skipped; world 121 passed. The bugs 1 and 2 were seen in the built app with fake `claude` and `codex`; 3 is covered by the MCP test.

## Not done

- Seen but not changed: the "Edit office" button covers the top left of the office; the demo still lists an outside "site" session; the Windows `attach` CLI test and two reopen e2e tests fail now and then under load.
- Not tried with real Claude, Codex or Gemini.
