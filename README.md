<img src="apps/desktop/resources/icons/128x128.png" alt="" width="96" align="right" />

# TeamHouse

[Download page](https://osimxon-dev.github.io/team-house/) · [Releases](https://github.com/osimxon-dev/team-house/releases) · [Guide](docs/guide/README.md) · [Changelog](CHANGELOG.md)

**Works with Claude Code, Codex CLI, Gemini CLI and Antigravity (`agy`).**

TeamHouse runs several AI coding agents in one pixel-art office. Each agent (**worker**) is a real terminal tool working in its own project folder: [Claude Code](https://code.claude.com), [Codex CLI](https://github.com/openai/codex), [Gemini CLI](https://github.com/google-gemini/gemini-cli) or Antigravity (`agy`). You can mix them in one team. Workers talk in a group chat and take work from a shared task board, while you watch them, answer permission requests, and review or revert their changes.

![The office: workers at their desks](docs/images/office.png)

## Quick start

On Linux, with Node.js 22.18 or newer:

```bash
npm install -g teamhouse
teamhouse install    # downloads the app, checks it, puts it in ~/Applications
teamhouse open
```

On Windows and macOS, get the app from the [download page](https://osimxon-dev.github.io/team-house/). Then press **Add worker** and choose a project folder.

> **Status:** alpha. Builds exist for Linux (AppImage), Windows (installer) and macOS on Apple Silicon (DMG). The Windows and macOS builds are unsigned and have not been tested on real machines.

## What it does

- **See the work.** Every worker has a desk, and a Claude worker shows what it is doing: thinking, typing, running a command, waiting for you.
- **Answer in one place.** Permission requests of all Claude workers come to one window, each with the whole command. A notification tells you when somebody needs you or has finished.
- **Plan as a team.** Write what you want, the coordinator splits it into tasks, and nobody starts before you approve. Write to one worker with `@name`.
- **Check the result.** See the diff of every file a Claude worker changed, revert it, or open a pull request from the worker's own git worktree.
- **Watch the limits.** Your 5-hour and weekly Claude limit, tokens per worker and task, and a saving mode.
- **Stay in the terminal if you like.** The `teamhouse` command opens and controls the same workers without an app window.

How much of this works depends on the AI tool:

|                                          | Claude Code | Codex CLI, Gemini CLI                         | Antigravity     |
| ---------------------------------------- | ----------- | --------------------------------------------- | --------------- |
| Own terminal and desk                    | yes         | yes                                           | yes             |
| Team chat and tasks                      | by itself   | when you paste **Copy team prompt** into them | no              |
| Live state, changed files, limits, usage | yes         | no                                            | no              |
| Permission requests                      | in the app  | in its terminal                               | in its terminal |

Gemini needs a one-time setup first: [how](docs/guide/en/08-terminal.md#codex-and-gemini-in-the-team).

## Requirements

1. At least one of the AI tools is installed and signed in with your account:

   | Tool        | Check it is installed | Sign in / check                               |
   | ----------- | --------------------- | --------------------------------------------- |
   | Claude Code | `claude --version`    | `claude auth status` shows `"loggedIn": true` |
   | Codex CLI   | `codex --version`     | `codex login`, then `codex login status`      |
   | Gemini CLI  | `gemini --version`    | run `gemini` once and sign in when it asks    |
   | Antigravity | `agy --version`       | `agy login`                                   |

2. Linux x86_64, Windows 10 (1809+) x64, or macOS on Apple Silicon.

TeamHouse provides no account, API key or payment for any of these tools: each runs with your own account and uses your own limits.

## Install

The [quick start](#quick-start) installs both the command and the app on Linux. You can also run `teamhouse` in a project folder: when the app is missing, it offers to download it.

### The app

Use the button for your system on the [download page](https://osimxon-dev.github.io/team-house/). All files are also on [Releases](https://github.com/osimxon-dev/team-house/releases).

| System  | File                                  | Checksums            |
| ------- | ------------------------------------- | -------------------- |
| Linux   | `TeamHouse-<version>-x86_64.AppImage` | `SHA256SUMS`         |
| Windows | `TeamHouse-<version>-x64-setup.exe`   | `SHA256SUMS-windows` |
| macOS   | `TeamHouse-<version>-arm64.dmg`       | `SHA256SUMS-macos`   |

**Linux**

```bash
sha256sum -c SHA256SUMS        # both files in one folder; prints "...AppImage: OK"
chmod +x TeamHouse-<version>-x86_64.AppImage
./TeamHouse-<version>-x86_64.AppImage
```

If it reports that `libfuse2` is missing: `sudo apt install libfuse2t64` (Ubuntu 24.04+), or run it with `--appimage-extract-and-run`. Put the file in `~/Applications/` so that `teamhouse open` can find it.

**Windows** (not yet tested on a real machine)

1. Install [Claude Code](https://code.claude.com/docs/en/setup) 2.1.139 or newer (the native installer is recommended). [Git for Windows](https://git-scm.com/downloads/win) is recommended.
2. Download the `.exe` and compare `Get-FileHash <file>` (PowerShell) with `SHA256SUMS-windows`.
3. Run it. It is unsigned, so SmartScreen warns you: **More info** → **Run anyway**. Voice input is not available on Windows yet.

**macOS** (not yet tested on a real machine)

1. Open the `.dmg` and drag TeamHouse into Applications.
2. It is unsigned and not notarized: on first launch, right-click the app and choose **Open**.

### The `teamhouse` command

With Node.js 22.18 or newer:

```bash
npm install -g teamhouse
teamhouse --version
```

If you get `EACCES`, do not use `sudo`; install Node with [nvm](https://github.com/nvm-sh/nvm).

Without Node: take `teamhouse-linux-x64`, `teamhouse-win32-x64.exe` or `teamhouse-darwin-arm64` from Releases, rename it to `teamhouse`, put it in a folder on your `PATH` and make it executable. On Linux: `mv teamhouse-linux-x64 ~/.local/bin/teamhouse && chmod +x ~/.local/bin/teamhouse`.

## Update

TeamHouse does **not** update itself. To see whether there is a new version, check [Releases](https://github.com/osimxon-dev/team-house/releases) or the download page. Stop your workers and quit the app first.

Your settings and saved workers stay after an update. Team chat starts empty each time the app opens.

| What                  | How to update                                                                                                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Linux app             | `teamhouse update` (downloads the new AppImage and removes the old one; a broken download goes on where it stopped), or download it by hand, `chmod +x` it, put it in `~/Applications/` and **delete the old AppImage**. |
| Windows app           | Download the new `setup.exe` and run it over the existing installation.                                                                                                                                                  |
| macOS app             | Download the new `.dmg`, drag TeamHouse into Applications, choose **Replace**, then right-click → **Open**.                                                                                                              |
| `teamhouse` (npm)     | `npm install -g teamhouse@latest`                                                                                                                                                                                        |
| `teamhouse` (no Node) | Download the new binary and replace the old file.                                                                                                                                                                        |

The command and the app are versioned and published separately, so their numbers can differ. `which teamhouse` shows which copy of the command is running.

## Use

### First run

1. **From a terminal:** type `teamhouse` in your project folder. The app starts in the background, a worker opens for that folder and its terminal appears in the same window. **Or from the app:** open it (or `teamhouse open`), press **Add worker** and pick a specific project folder, not your whole home folder. You can also start a ready-made team.
2. The first-launch **doctor** checks Claude Code installation and sign-in, along with the terminal module. Other AI tools use their own sign-in in the terminal.
3. The first time a tool enters a folder it asks whether you trust it. Choose the answer yourself in the worker's terminal (Claude defaults to "No, exit", so do not press Enter blindly).
4. Write to the worker in its terminal, or in the **Chat** tab.

### In the terminal

```bash
teamhouse                         # this folder's Claude worker, in your terminal (Ctrl+] leaves)
teamhouse agy                     # Antigravity in this folder (or: claude, codex, gemini)
teamhouse gemini ~/projects/api   # in another folder
teamhouse office                  # who is doing what, with which AI (live; q quits)
teamhouse attach api              # the terminal of the worker named api
teamhouse chat                    # the team chat
teamhouse add ~/projects/api --name api --provider codex   # start a worker in the background
teamhouse send api "run the tests"                         # queue a chat message for a Claude worker
teamhouse stop api                # end the worker named api
teamhouse list                    # workers and their state (--json for machine-readable output)
teamhouse status                  # app version, worker count, pending permissions
teamhouse open                    # open the app window
```

- **No app window opens.** The terminal starts the app in the background and stops it, and its workers, when you leave (`Ctrl+]`). A Claude conversation can be opened again from **History** in the app. For the window: `teamhouse open`.
- **Permissions:** a worker attached to your terminal asks there. Other workers' requests are answered in the app.
- The start screen of Claude, Antigravity, Codex and Gemini shows the TeamHouse name and version (and our logo, with the cap in the tool's own colour for Antigravity and Gemini; Codex keeps its own). It is only what you see; the worker is the real tool. For the tool's own screen: `TEAMHOUSE_NO_BRAND=1 teamhouse`.
- Exit codes: `0` success, `1` error, `2` wrong usage, `3` app not running, `4` no such worker, `5` request refused.
- The command looks for the app in `~/Applications/TeamHouse*.AppImage` (Linux), `/Applications/TeamHouse.app` (macOS) or `%LOCALAPPDATA%\Programs\TeamHouse\` (Windows). Elsewhere, set `TEAMHOUSE_APP` to its path.

### In the app

The [guide](docs/guide/README.md) explains every part, in English, Uzbek and Russian: [workers](docs/guide/en/02-workers.md), [the office](docs/guide/en/03-office.md), [chat and plans](docs/guide/en/04-chat.md), [permissions](docs/guide/en/05-permissions.md), [changes](docs/guide/en/06-changes.md), [limits](docs/guide/en/07-limits.md) and [voice input](docs/guide/en/11-voice.md) (beta, Linux only).

### Be careful

- Workers read and change files in the folder you choose. Choose a specific project folder.
- Check the permissions and changes panels regularly.
- `teamhouse`, `teamhouse add` and `teamhouse send` run real tool sessions and use your own limit.

## Privacy

- TeamHouse itself sends nothing to any server: no telemetry, no statistics, no automatic updates. The app only talks to itself on this computer (`127.0.0.1`); spell checking is off because on Linux it downloads a dictionary.
- Workers run through the official tools. Your prompts, chat messages and the files they read go to that tool's company (Anthropic for Claude, OpenAI for Codex, Google for Gemini and Antigravity), exactly as when you use it yourself. Their terms and privacy policy apply.
- TeamHouse does not read Claude's credentials and does not change your global settings (`~/.claude/settings.json`).
- The worker list, current chat and log are stored locally. The app clears its prior chat on startup. Where: [docs/install.md](docs/install.md#data-location), or menu (⋯) → "About".

## Troubleshooting

| Symptom                           | Cause                         | Fix                                                        |
| --------------------------------- | ----------------------------- | ---------------------------------------------------------- |
| `libfuse.so.2` error              | AppImage needs `libfuse2`     | Install `libfuse2t64`, or use `--appimage-extract-and-run` |
| `teamhouse: command not found`    | Not on `PATH`                 | `export PATH="$HOME/.local/bin:$PATH"` (Linux)             |
| `teamhouse open`: "app not found" | App is not where it is sought | Move it to `~/Applications/`, or set `TEAMHOUSE_APP`       |
| `teamhouse list`: exit code 3     | The app is not running        | `teamhouse open`                                           |
| Worker stays "starting"           | Trust question not answered   | Answer it in the worker's terminal                         |

More: [when something does not work](docs/guide/en/09-troubleshooting.md).

---

[MIT license](LICENSE) ([LICENSES.md](LICENSES.md)) · [Docs](docs/README.md) · [Development](docs/development/setup.md) · [Contributing](CONTRIBUTING.md) · [Security policy](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)
