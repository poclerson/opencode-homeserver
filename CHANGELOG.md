# Changelog

All notable changes to this plugin are documented here.
The version in `package.json`, `manifest.json` and `versions.json` is kept in sync.

## [0.7.2] - 2026-12-10

### Fixed

- Clicking outside the chat history popup now closes it (previously it only closed via the history button or by picking a chat).

## [0.7.1] - 2026-12-10

### Fixed

- Creating a new chat now focuses the text input.
- The Open OpenCode command now also focuses the composer (caret at end), and a dedicated **OpenCode: Focus chat input** palette command jumps to the panel and focuses it on demand.

## [0.7.0] - 2026-12-10

### Added

- Obsidian command palette commands (like Copilot's): **OpenCode: New chat**, **Stop reply**, **Ask about selection** (inserts the selected text into the composer), **Attach active note**, **Chat history**, and **Copy last reply** — plus one `OpenCode: /<name>` entry per custom slash command from Settings, expanding its template with the current selection as `{text}`.

## [0.6.1] - 2026-12-10

### Fixed

- Messages rendered newest-first and the Stop button stayed red after replies finished. The server returns `GET /api/session/{id}/message` newest-first; the plugin now normalizes to chronological (oldest-first) order on ingestion, which also fixes completion detection during polling (it was examining the oldest assistant entry, whose `tool-calls` finish never counts as done).

## [0.6.0] - 2026-12-10

### Added

- Step-by-step agent progress: live turns show an activity line (spinner, what the agent is doing now, elapsed time) and every step as it happens — reasoning as a collapsed "Thinking" card, tool calls as cards with an icon by tool type, a summarized input (command, file basename, …), and a running/completed/error status. Cards expand to show the full input and output; history replays the same steps.

### Fixed

- Message text can now be highlighted and copied (mouse drag / Ctrl+C on desktop, long-press on mobile): Obsidian panes default to `user-select: none`, which the chat now overrides for message content while keeping buttons non-selectable.

## [0.5.0] - 2026-12-10

### Added

- Server skills in the `/` popup: skills from `GET /api/skill` are listed alongside commands, and sending `/<skill> …` attaches the skill to the prompt (`skills: [{id}]`), triggering it on the server.
- Strength picker (reasoning effort/variant) immediately right of the model picker in the composer. Its options update dynamically from the selected model's variants (`minimal`, `low`, `medium`, `high`, `xhigh`, `max`, …), it persists across sessions, and it is applied via the model endpoint's `variant`. Models without variants disable the picker.

### Fixed

- Replies could stay in the pending/typing state forever. Done-detection now only stops on a terminal finish (`stop`, `error`, …), never on a mid-turn `tool-calls` step; failed turns surface the server's error message (e.g. free-tier limit) instead of an endless typing indicator, which now only shows while a reply is actually in flight.
- New sessions now apply the configured model (and strength) instead of silently using the server default while the picker showed your selection.

## [0.4.0] - 2026-12-09

### Added

- Slash commands: typing `/` opens a popup (arrow keys + Tab/Enter to pick, Esc to close) listing `/new` and `/stop`, your custom commands, and the server's own commands (`GET /api/command`, dispatched via `POST /api/session/{id}/command`).
- Custom slash commands in Settings — one per line as `name = prompt`, with `{text}` replaced by whatever follows the command; selecting one expands the template in the composer.
- Chat history becomes a popup opened from the history icon above the composer (replacing the history dropdown).
- "Worked for …" line under replies, timed from send to completion (or from the server's message timestamps in history).
- Composer placeholder now reads "Ask anything · @ to add context · / for commands", and the Send button only lights up when there is text or an attachment.

### Changed

- Chat layout now follows Copilot's: full-width bordered user bubbles, plain assistant text with no avatar/label, right-aligned message actions, model picker as a pill inside the composer footer, and New/history as small ghost icons above the composer.
- Enter sends the message; Shift+Enter inserts a newline (Cmd/Ctrl+Enter still works). Enter still selects a highlighted `@` mention or `/` command while its popup is open.

## [0.3.1] - 2026-12-09

### Fixed

- Sending a message failed with `Missing key at ["text"]`: the prompt request nested the text under a `prompt` key, but `POST /api/session/{id}/prompt` requires a top-level `text` (verified against the server's `GET /openapi.json`).

## [0.3.0] - 2026-12-09

### Added

- Copy button on assistant replies (clipboard with a fallback for older WebViews).
- Empty state for new conversations and an animated typing indicator while the agent replies.

### Changed

- Chat panel re-skinned in a Copilot-like layout, reimplemented in vanilla JS/CSS: grouped messages with an assistant avatar header, right-aligned accent user bubbles, a composer card with an accent send button, slim model/history pickers, a header status dot, themed permission cards, and neutral attachment chips.
- Streaming replies no longer yank the scroll position while you are reading earlier messages; the view stays pinned to the bottom only when already there (or right after sending).

## [0.2.4] - 2026-11-30

### Added

- `@` file autocomplete popup with up to 10 matching files.
- On iPadOS/iOS, the Link file button opens the same popup using Obsidian's recent files.
- Tab selects the focused autocomplete option.
- Up/Down arrows move the focused option; Enter also selects it.
- Escape closes the popup.

### Changed

- The Link file button is hidden on macOS; use `@` instead.

## [0.2.3] - 2026-11-30

### Changed

- Attaching a note now adds its path as an `@filename` reference instead of pasting the full note contents.
- Attached files appear as dark-blue `@filename` chips on a light-blue background, both above the prompt input and in sent user messages.
- New chats on iOS/iPadOS auto-attach the active note as a path reference.
- History messages parse leading `@path` references back into chips.

## [0.2.2] - 2026-11-30

### Changed

- Prompt input is now full width.
- Action buttons moved below the prompt input.
- Prompt input height is 4 lines on iPad and macOS, and 2 lines on iPhone.
- Send button is aligned to the right in the action row.

## [0.2.1] - 2026-11-30

### Fixed

- iPad buttons showed a placeholder dot instead of the real icon. Icons are now rendered as inline SVGs directly instead of relying on Obsidian's icon lookup.
- iPad prompt input stayed short and buttons kept mobile default sizing. Critical sizes are now applied inline and the plugin CSS is injected on load, so a stale `styles.css` cannot override them.
- Prompt input minimum height increased to 56px.

## [0.2.0] - 2026-11-30

### Added

- Chat history dropdown for viewing and switching between sessions.
- On iOS/iPadOS, creating a new chat automatically attaches the active note as context. macOS is unchanged.

### Changed

- Moved the model picker and history picker into a single bottom bar.
- Moved New and Attach note into the input row as round icon buttons.
- Send becomes a red square Stop button while the agent is answering.
- Prompt input is taller, with round buttons sized to match.
- Improved mobile styling: fixed square/circular button sizing, icon fallbacks, and 16px form text on mobile.

### Fixed

- Buttons rendering as ovals on iPad.
- Buttons rendering without an icon on iPad when the icon set fallback is unavailable.
- Model and history pickers wrapping onto separate lines.

## [0.1.0] - 2026-11-28

- Initial release: chat view, streaming-style polling, permission cards, model picker, and Attach note.
