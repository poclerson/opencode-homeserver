# OpenCode (homeserver) — Obsidian plugin

Chat with an [OpenCode](https://opencode.ai) agent running on a server (home server,
VPS, Raspberry Pi…) straight from Obsidian, including on iOS/iPadOS.

The plugin talks to the OpenCode HTTP API over the network, so the agent runs on the
server with the server's filesystem and tools — your phone or tablet is only a client.

## Features

- A side-panel chat view that creates and drives a real OpenCode session
- Streaming-style polling for replies, no websockets required
- Step-by-step progress: reasoning and tool-call cards with live status, expandable to input/output
- Message text is selectable and copyable
- Permission cards when the agent asks to run a tool
- Copy button on each reply
- **Slash commands** — type `/` for `/new`, `/stop`, your custom commands (Settings), the server's own commands, and server skills (triggered as prompt attachments)
- **Palette commands** — `OpenCode: New chat`, `Focus chat input`, `Stop reply`, `Ask about selection`, `Attach active note`, `Chat history`, `Copy last reply`, plus one per custom slash command
- Strength picker next to the model picker, populated from the selected model's variants
- Enter sends, Shift+Enter inserts a newline
- Model picker populated from the server's model list
- **Link files** — type `@` (or use the Link file button on mobile) to attach a vault
  file as an `@path` reference the agent can read
- Uses Obsidian's `requestUrl`, so no CORS or Node/Electron APIs are needed
  (works on mobile, `isDesktopOnly: false`)

## Requirements

- An OpenCode v2 server reachable over HTTP(S), started with `opencode serve`
  (or the background service)
- The server's URL, the basic-auth username (`opencode` by default) and its password
- A directory on the server to use for sessions (e.g. `/home/po/vaults/cegep`)

## Install

Manual (works everywhere, including iPad):

1. Create `<vault>/.obsidian/plugins/opencode-homeserver/`.
2. Copy `manifest.json`, `main.js` and `styles.css` into it.
3. Reload Obsidian and enable **OpenCode (homeserver)** under
   *Settings → Community plugins*.

Via [BRAT](https://github.com/TfTHacker/obsidian42-brat): add the repository
`poclerson/opencode-homeserver` and install it as a beta plugin.

## Settings

| Setting | Description |
|---|---|
| Server URL | Base URL of the OpenCode server, e.g. `https://my-host.example.net` or `http://192.168.1.10:4096` |
| Username | Basic-auth user; OpenCode always uses `opencode` |
| Password | The server password (`OPENCODE_PASSWORD` on the server side) |
| Vault directory on server | Absolute path the sessions run in, e.g. `/home/po/vaults/cegep` |
| Default model | `provider/model`; leave empty for the server default |
| Custom slash commands | One per line as `name = prompt`; `{text}` is replaced by the text after the command |

The password is stored in the plugin's `data.json` inside your vault. Use HTTPS if the
server is reachable from the internet, and treat the password as root-equivalent: an
OpenCode agent can run shell commands on the machine it runs on.

## Usage

- Click the robot ribbon icon, or run **OpenCode: Open OpenCode (homeserver)**.
- Type a message and press <kbd>Enter</kbd> to send (<kbd>Shift</kbd>+<kbd>Enter</kbd> for a newline, or use **Send**).
- **New** starts a fresh session; type `@` to link a vault file (the agent reads the
  path itself). On iPad/iPhone the Link file button opens the same picker using recent
  files. On macOS the Link file button is hidden.
- When the agent requests a permission, a card appears above the input.

## Development

Plain JavaScript, no build step. Edit `main.js`, then reload the plugin
(*Settings → Community plugins → toggle*), or use the **Reload app without saving** command.

`main.js` is CommonJS and only requires the `obsidian` module. It must stay
mobile-safe: no `require('fs')`, no `fetch` (use `requestUrl`).

## Releasing

`manifest.json` holds the version. Push a tag matching it and the GitHub Action attaches
`manifest.json`, `main.js` and `styles.css` to a release:

```bash
git tag 0.1.0 && git push origin 0.1.0
```

## License

MIT
