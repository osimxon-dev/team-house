# teamhouse

The terminal side of [TeamHouse](https://osimxon-dev.github.io/team-house/), a desktop app where Claude Code, Codex, Gemini and Antigravity sessions work as characters in one pixel-art office. The workers live in the app; this command opens, shows and controls them.

```bash
npm install -g teamhouse
teamhouse install    # Linux: downloads the app, checks it, puts it in ~/Applications
```

On Windows and macOS, get the app from the [download page](https://osimxon-dev.github.io/team-house/). Needs Node.js 22.18 or newer. No dependencies, no telemetry.

## Use

```bash
teamhouse                         # this folder's Claude worker in your terminal, like claude (Ctrl+] leaves)
teamhouse codex                   # another AI tool in this folder (claude, codex, gemini, agy)
teamhouse office                  # who is doing what (live; q quits)
teamhouse attach Mira             # the terminal of the worker named Mira
teamhouse chat                    # the team chat
teamhouse add ~/projects/api --name Dilnoza --provider codex
teamhouse send Dilnoza "run the tests"
teamhouse stop Dilnoza
teamhouse list                    # --json for scripts
teamhouse status
teamhouse open                    # the app window
teamhouse update                  # Linux: the newest app
```

`teamhouse --help` lists everything. A worker is found by its name, its id, or the start of its id.

Permission requests are answered in the app, or in the worker's own terminal while you are attached to it. `send`, `add` and `stop` cannot allow anything.

Exit codes: `0` ok, `1` error, `2` wrong usage, `3` the app is not running, `4` no such worker, `5` refused by the app.

Full guide: [English](https://github.com/osimxon-dev/team-house/blob/main/docs/guide/en/10-cli.md), [Uzbek](https://github.com/osimxon-dev/team-house/blob/main/docs/guide/uz/10-cli.md). MIT license.

## Without Node

Every [release](https://github.com/osimxon-dev/team-house/releases) has ready binaries: `teamhouse-linux-x64`, `teamhouse-darwin-arm64` and `teamhouse-win32-x64.exe`. They are not signed, so macOS and Windows may warn on the first run. To build one yourself on the platform it is for: `pnpm --filter ./apps/cli run build:bin`.
