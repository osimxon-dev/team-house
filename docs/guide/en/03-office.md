# 03. The office

The **Office** tab shows every worker at a desk, with the name and what the worker is doing right now (a file, a command).

- **Click a worker** for a small card: state, and buttons to the worker's **Terminal** and to **Chat**.
- **"N waiting for permission"** at the top opens the requests ([05](05-permissions.md)).
- The **board on the wall** has one note for every task of the plan. The colour is the task's state.
- Small people next to a desk are the worker's sub-agents.
- A worker who rests for a while goes to the kitchen or the lounge, and comes back to work.
- The light in the window follows your clock. The coffee machine, the TV, the radio and the cat answer to a click.

The same list as text, for a keyboard or a screen reader, is in the **Chat** tab.

## What the states mean

| State                      | Meaning                                                      |
| -------------------------- | ------------------------------------------------------------ |
| **starting**               | The session is opening, or Claude is asking something first  |
| **thinking**               | Working out the next step                                    |
| **typing**                 | Writing or changing a file                                   |
| **reading**                | Reading files or searching                                   |
| **running a command**      | A shell command is running                                   |
| **waiting for permission** | You have to allow or deny something                          |
| **has a question**         | You have to answer in its terminal                           |
| **resting**                | The turn is finished                                         |
| **error**                  | Claude's service returned an error. The chat says what to do |
| **left**                   | The session is over                                          |

Only Claude workers report these. A Codex, Gemini or Antigravity worker is shown as resting while it runs.

## Edit office

**Edit office** (bottom left) changes the room in place:

- Drag a desk, or choose it and use the arrow keys. Drop it on another desk to swap the two workers.
- Put away an empty desk with its **×**; **Add desk** brings it back.
- The coffee machine, fridge, table, sofa, TV, radio, plant and bookcase move the same way.
- The pictures in the bar change the desk rows, the room sizes and the place of the coffee machine.
- **Save** keeps the layout, **Cancel** or `Escape` puts everything back, **Reset** returns the first layout.
