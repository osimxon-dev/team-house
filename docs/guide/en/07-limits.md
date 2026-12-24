# 07. Limits and usage

## What is left

The two mugs in the top bar show how much of your Claude limit is left: **5 h** and **Week**. Each has a number, a sign and a word (**plenty**, **low**, **very low**). Point at one to see when it resets.

The numbers come from Claude. Until Claude has reported them (before the first answer, or with an API key), the mugs say **unknown**. TeamHouse does not guess. Codex, Gemini and Antigravity do not report their limits.

## Spending less

- **Saving** in the top bar turns on saving mode: at most 2 workers, no new task once 80% of the 5-hour limit is used, and Sonnet for workers whose model you have not chosen.
- **⋯ → Settings → No new task above 80% of the limit** turns on only that part.
- **Coordinator model** and **Worker model** in Settings choose a cheaper or a stronger model.
- When a worker's conversation has become long, the chat suggests `/compact`: every further turn costs more.

## Where the tokens went

**⋯ → Usage** lists the tokens per worker and per task since the app was opened. Only Claude workers report them.
