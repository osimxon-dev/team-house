# 10. The `teamhouse` command

Controls the workers of the app from your own terminal. The workers live in the app; the command opens, shows and steers them.

```bash
npm install -g teamhouse
```

It needs Node.js 22.18 or newer. Ready binaries that need no Node are on the [Releases](https://github.com/osimxon-dev/team-house/releases) page.

## A worker in your terminal

```bash
cd ~/projects/shop
teamhouse
```

This opens the folder's Claude worker right in your terminal, as `claude` would. If the app is not running, it starts in the background without a window. `Ctrl+]` leaves.

- `teamhouse codex`, `gemini`, `agy` or `claude` does the same with that tool. A folder can follow: `teamhouse gemini ~/projects/api`.
- `teamhouse attach Mira` opens the terminal of a worker that already runs.
- While you are attached, the worker's permission questions appear in your terminal.
- An app started by this command stops when you leave, and its workers with it. A Claude conversation can be reopened from **History**.

## All commands

| Command                                            | What it does                                                    |
| -------------------------------------------------- | --------------------------------------------------------------- |
| `teamhouse [claude\|codex\|gemini\|agy] [folder]`  | A worker of the folder in your terminal                         |
| `teamhouse attach [worker]`                        | The terminal of a running worker                                |
| `teamhouse office [--once] [--json]`               | Who is doing what, live. `q` quits                              |
| `teamhouse chat`                                   | The team chat                                                   |
| `teamhouse list [--json]`                          | Workers and their state                                         |
| `teamhouse add <folder> [--name N] [--provider P]` | Starts a worker in the app                                      |
| `teamhouse send <worker> "<text>"`                 | A chat message to one worker                                    |
| `teamhouse stop <worker>`                          | Ends a worker                                                   |
| `teamhouse status [--json]`                        | App version, number of workers, waiting permissions             |
| `teamhouse open`                                   | Opens the app window                                            |
| `teamhouse install`, `teamhouse update`            | Linux: downloads the newest app, checks it, removes the old one |

`<worker>` is a name, an id, or the first characters of an id (at least 4).

In `teamhouse chat`, plain text goes to the whole team and `@Mira text` to one worker. `/workers`, `/history`, `/add`, `/stop`, `/status`, `/app` and `/help` work there; `/quit` leaves.

Exit codes for scripts: `0` ok, `1` error, `2` wrong usage or no such folder, `3` the app is not running, `4` no such worker, `5` refused (the worker limit, or more than 30 requests a minute).

## Safety

- The app listens only on this computer (`127.0.0.1`), with a new random token at every start. The token is in `cli.json` in the app's data folder, readable only by you.
- Messages sent with `send` start with **`[from CLI]`**, so they cannot pass as typed in the app.
- `add`, `send` and `stop` cannot allow or deny anything. Permissions are answered in the app, or in the worker's terminal while you are attached.
- Any program that runs as you could read `cli.json`, a worker too. To switch this door off, start the app with `TEAMHOUSE_NO_CLI=1`.

## Settings through the environment

| Variable               | Meaning                                                        |
| ---------------------- | -------------------------------------------------------------- |
| `TEAMHOUSE_APP`        | Where the app is, when it is not in the usual place            |
| `TEAMHOUSE_NO_BRAND=1` | Shows the tool's own start screen instead of the TeamHouse one |
| `NO_COLOR=1`           | No colours in `office`                                         |
