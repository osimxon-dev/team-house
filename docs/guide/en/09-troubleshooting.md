# 09. When something does not work

## System check

**⋯ → System check** runs six checks. **Technical detail** under each shows the raw result.

| Check                          | If it says "problem"                                                                                                          |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| **Claude installed**           | Install [Claude Code](https://code.claude.com/docs/en/setup). `claude` must be found on your `PATH`                           |
| **Claude signed in**           | Run `claude` in a terminal and sign in                                                                                        |
| **pnpm installed**             | Needed only to build TeamHouse from source. Everyone else can ignore it                                                       |
| **TeamHouse hooks work**       | Restart the app. Until it works, the office cannot show what Claude workers do                                                |
| **Terminal module (node-pty)** | The download may be broken: install the app again                                                                             |
| **Global hooks**               | Your own Claude settings have hooks, and workers run them too. A slow hook slows every worker. TeamHouse does not change them |

**Open log** shows the log file in your file manager. It has no chat text, file contents or tokens.

## Common problems

| What you see                                          | What to do                                                                                                            |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| The worker stays **starting**                         | Claude is asking something in its terminal, usually whether you trust the folder ([08](08-terminal.md))               |
| The worker ended right after `Enter`                  | "No, exit" was chosen. Add it again, press `↓` first                                                                  |
| **At most 3 workers can run at once**                 | Stop one first. In saving mode the number is 2                                                                        |
| **error** in the office, and a line in the chat       | Claude's service failed, the limit is used up, or Claude needs you to sign in. The line says which, and what to do    |
| **This worker cannot be resumed**                     | Nothing was ever said to it, so Claude saved no conversation. Add a new one                                           |
| **There is no coordinator**, or it is not running     | "Make a plan" needs a running worker with the Coordinator role                                                        |
| **A plan is already active**                          | Finish it, or press **Cancel plan** or **Stop team**                                                                  |
| A message to a Codex or Gemini worker is not answered | They read the chat only after **Copy team prompt** ([08](08-terminal.md))                                             |
| Linux: `error loading libfuse.so.2`                   | Install `libfuse2t64` (Ubuntu 24.04 and newer) or `libfuse2`, or start the AppImage with `--appimage-extract-and-run` |
| Linux: `wayland is not compatible with Vulkan`        | Harmless                                                                                                              |
| `teamhouse open`: the app is not found                | Put the AppImage in `~/Applications/`, or set `TEAMHOUSE_APP` to its path                                             |
| **The data may be out of date**                       | The window lost the connection to the app for a moment. If it stays, restart the app                                  |

## Tell us

**⋯ → Settings → Report a problem** opens a GitHub page with your text, the app version and your system. You send it yourself, and it is public.
