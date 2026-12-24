# 08. Terminal

The **Terminal** tab shows the real terminal of the chosen worker. You can type in it as in any terminal, use the tool's own commands and answer its questions.

- The row at the top lists the workers: click one to see its terminal.
- **Inspect worker** shows its status, tasks, changed files and tokens.
- **×** goes back to the office. The worker goes on.

The same terminal opens in your own terminal program with `teamhouse attach <worker>` ([10](10-cli.md)).

## Claude asks before it starts

In a new folder Claude first asks **"Do you trust this folder?"**; on a new computer it asks for a theme and an account too. Until you answer, the worker stays "starting". After 8 seconds TeamHouse says so above the terminal.

1. Click the terminal.
2. **"No, exit" is chosen by default**, so do not press Enter at once: that ends the worker. Press `↓` first to reach **"Yes, I trust this folder"**.
3. Press `Enter`.

TeamHouse never answers this for you.

## Codex and Gemini in the team

These tools can read the team chat and take approved tasks, but only when you tell them to look:

1. Gemini only, once: press **Copy Gemini setup**, add the copied text to your Gemini `settings.json` (usually `~/.gemini/settings.json`) next to what is already there, and restart the worker. TeamHouse does not change that file itself.
2. Press **Copy team prompt**, paste it into the worker's terminal and send it.

When new work waits for such a worker, the chat says so. Nothing is ever typed into its terminal for you.
