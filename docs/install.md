# TeamHouse: install and first launch

A detailed guide for the Linux AppImage. The short version, with Windows, macOS and updating: [README.md](../README.md).

> Status: Linux x86_64 AppImage, Windows x64 installer and macOS arm64 DMG are built for every release. The Windows and macOS builds have not been tested on real machines. The test results below were observed on Linux (2026-12-04, Linux 7.0, Wayland session, Electron 45.5.0); untested items are in the [report](reports/release-next.md).

## 1. Check the requirements

In a terminal:

```bash
claude --version          # Claude Code must be installed
claude auth status        # must show "loggedIn": true
```

If `loggedIn` is `false`, run `claude` in a terminal, sign in with your account, then run `claude auth status` again.

TeamHouse looks for `claude` on `PATH`. If `claude` is only on the `PATH` of one shell profile, start the app from that shell or make the `PATH` global.

## 2. Download and verify

You need two files from the release: `TeamHouse-<version>-x86_64.AppImage` and `SHA256SUMS`. Put both in one folder:

```bash
sha256sum -c SHA256SUMS
```

Expected output:

```
TeamHouse-<version>-x86_64.AppImage: OK
```

If it says `FAILED`, download the file again. Do not run the app if the checksum does not match.

## 3. Run

```bash
chmod +x TeamHouse-<version>-x86_64.AppImage
./TeamHouse-<version>-x86_64.AppImage
```

The AppImage contains the TeamHouse icon (16–512 px) and a `teamhouse.desktop` entry with `StartupWMClass=teamhouse`, so the open window belongs to that entry. Adding it to the menu (for example with AppImageLauncher) and the window-to-launcher match in a panel have not been tested on a real desktop yet.

Known issues:

- **`libfuse2` is missing.** The AppImage fails with `dlopen(): error loading libfuse.so.2`. Fix: `./TeamHouse-<version>-x86_64.AppImage --appimage-extract-and-run`, or install `libfuse2` (named `libfuse2t64` on Ubuntu 24.04+).
- **`--ozone-platform=wayland is not compatible with Vulkan` in the console.** This warning appeared in testing; the app still worked.
- **Sandbox error.** `--no-sandbox` was not needed in testing. If you get a Chromium sandbox error, tell the maintainer; do not add `--no-sandbox` permanently.

## 4. First launch: doctor

When the app opens, the check screen (doctor) shows:

| Check                | What it means                      | If it fails                                  |
| -------------------- | ---------------------------------- | -------------------------------------------- |
| Claude installed     | `claude --version` works           | Install Claude Code                          |
| Claude signed in     | `claude auth status` → `loggedIn`  | Sign in with `claude` in a terminal          |
| TeamHouse hooks work | an internal hook test              | Reopen the app                               |
| Terminal module      | a pty process starts (node-pty)    | The package may be broken: download it again |
| Global hooks         | hooks in `~/.claude/settings.json` | A warning: workers run those hooks too       |

Test results (2026-12-04):

- **Clean HOME** (a new empty folder): Claude installed, pnpm, TeamHouse hooks and the terminal module were "ok". "Claude signed in" failed, as expected: a new HOME has no Claude account.
- **Real HOME** (signed in): every check was "ok" except "Global hooks", because that `~/.claude/settings.json` has global hooks. The doctor explains it with its "What is this?" button. It is not a security error, but workers run those hooks too.

With a clean HOME, Claude shows its own first-run screens (theme, then account) in the first worker's terminal. TeamHouse does not skip them: choose in the terminal yourself.

## 5. Pick a folder and add the first worker

1. Add a new worker and choose its folder.
2. Choose a real project folder, not your whole home folder.
3. Once the worker runs, its terminal and its group chat messages show up.

The first time Claude enters a folder it asks you to **trust** it ("Yes, I trust this folder"). The default is "No, exit": pressing Enter stops the worker. Press the down arrow, then Enter. TeamHouse does not show this question in its own UI; until it is answered the worker stays "starting", and the chat tells you to answer it in the worker's terminal.

## Privacy

TeamHouse itself sends nothing to any server: no telemetry, no automatic updates, spell checking off. Workers run through Claude Code, so prompts, chat messages and the files they read go to Anthropic. Full text: [README](../README.md#privacy). In the app: menu (⋯) → "About".

## Data location

On Linux:

- `~/.config/@teamhouse/desktop/teamhouse.db`: app data (workers, chat, tasks)
- `~/.config/@teamhouse/desktop/logs/teamhouse.log`: log
- `~/.config/@teamhouse/desktop/worktrees/`: workers' git worktrees, when that setting is on. They are not deleted automatically: `git worktree list` and `git worktree remove <folder>` in your repository.
- `~/.claude/`: Claude Code's own settings. TeamHouse does not edit files there, but when the doctor runs `claude`, Claude Code may create its own files (for example `~/.claude.json`).

To delete the app's data, quit the app and delete `~/.config/@teamhouse/`. This also deletes the worker list and chat history.

**Old "AgentLounge" and "Olam" data.** The app used to be called "AgentLounge" (and before that "Olam"). On first launch, if `~/.config/@agentlounge/desktop/` (or `@olam/desktop/`) exists, it is **copied** to `~/.config/@teamhouse/desktop/` (`agentlounge.db` → `teamhouse.db`, `agentlounge.log` → `teamhouse.log`). The old folder is left as it is, so both copies use disk space until you delete it. The old `AGENTLOUNGE_*` and `OLAM_*` environment variables still work for one version (the new ones are `TEAMHOUSE_*`). To remove everything, also delete `~/.config/@agentlounge/` and `~/.config/@olam/`.

## Known limits

- No `.deb` package.
- The doctor also checks for `pnpm`. Only developers need it; the warning is normal for everyone else.
- The prototype graphics (third-party images) are not in the package: the app uses graphics drawn in code.
- Voice input is Linux only.

## Not tested

- The native folder picker dialog.
- The Windows installer and the macOS DMG on real machines.
