# AGENTS.md

Notes for anyone (human or agent) changing this plugin.

## What it is

An Obsidian plugin that chats with an [OpenCode](https://opencode.ai) v2 server over HTTP.
The agent runs on that server; the plugin is only a client. Works on desktop and mobile.

## Layout

| File | Notes |
|---|---|
| `main.js` | the whole plugin, plain CommonJS, no build step |
| `manifest.json` | id `opencode-homeserver`, version is the release version |
| `styles.css` | panel styling |
| `versions.json` | `{ "<plugin version>": "<min Obsidian version>" }` |
| `package.json` | metadata and the `check` script; no dependencies |
| `CHANGELOG.md` | user-facing history of fixes and features |
| `.github/workflows/release.yml` | tag → release with `main.js`, `manifest.json`, `styles.css` |

There is no bundler and no runtime dependencies. `main.js` is shipped as written.

## Hard constraints

1. **Mobile-safe.** It must keep working on iOS/iPadOS (`isDesktopOnly: false`):
   no `require('fs')`, no `node:*`, no global `fetch`.
   Use Obsidian's `requestUrl` — it bypasses CORS and exists on mobile.
2. **Single file.** Everything lives in `main.js`; do not split into modules that Obsidian
   cannot resolve without a build step.
3. **Stable identity.** `manifest.json` `id` must stay `opencode-homeserver`; changing it
   orphans the plugin folder and its settings.
4. **No personal infrastructure in source.** `serverUrl` defaults to `http://127.0.0.1:4096`.
   Real hosts and passwords belong in the user's `data.json`, which is gitignored.
   Never commit `data.json`.

## API contract it depends on

All requests carry `Authorization: Basic base64(username:password)`; OpenCode's username is
always `opencode` and only the password varies (`OPENCODE_PASSWORD` server-side).

| Purpose | Request |
|---|---|
| health | `GET /api/project` |
| models | `GET /api/model` → `{ data: [{ providerID, id, name }] }` |
| new session | `POST /api/session` `{ location: { directory } }` → `data.id` |
| prompt | `POST /api/session/{id}/prompt` `{ text }` (top-level; verified against `GET /openapi.json`) |
| model | `POST /api/session/{id}/model` `{ model: { providerID, id } }` |
| transcript | `GET /api/session/{id}/message` (polled) |
| permissions | `GET /api/session/{id}/permission` → pending requests |
| answer permission | `POST /api/session/{id}/permission/{requestID}/reply` `{ decision }` |

Responses wrap payloads in `{ data: … }`. The plugin polls instead of consuming SSE
(`/api/event` only filters on `types`) because polling survives reconnects and is trivial
to reason about on mobile.

Anything version-specific should be verified against `GET /openapi.json` on a live server
before relying on it — the API is versioned with the server, not with this plugin.

## Testing

There are no unit tests. Verify by hand:

```bash
node --check main.js                 # syntax
```

Then install into a scratch vault, reload the plugin, and exercise: connection status,
model list, **New**, send a message, a permission card, the `@` file popup (type to
filter, Tab to select), and the Link file button on mobile.

Against a real server:

```bash
curl -u opencode:<password> -s https://<host>/api/project | head -c 200
curl -u opencode:<password> -s https://<host>/api/model   | head -c 200
```

## Releasing

1. Bump `version` in `manifest.json`, `package.json`, and add the same key to `versions.json`.
2. Add an entry to `CHANGELOG.md`.
3. Commit.
4. Tag with the bare version (no `v` prefix, matching the sibling plugins) and push:

```bash
git tag 0.2.0 && git push origin 0.2.0
```

The workflow checks that the tag equals `manifest.json`'s version, then creates a release
with the three installable files attached. Obsidian/BRAT read those assets, not the source
tree, so a tag without a successful run is not an installable version.

## Style

Match the existing file: two-space indent, single quotes, `createEl`/`createDiv` helpers
for DOM, no frameworks. Prefer small functions over abstractions; the file is 300-odd lines
and is expected to stay readable in one sitting.
