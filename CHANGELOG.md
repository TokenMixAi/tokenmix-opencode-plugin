# Changelog

## [0.3.0] - 2026-05-29

### Added
- **`tokenmix_usage` tool** — reports the current session's token usage (input / output / total), tracked from `message.updated` events. Stores the latest value per message, so streaming replies aren't double-counted.
- **Low-balance toast** — after the assistant goes idle, the plugin checks your wallet (throttled to once a minute) and shows a one-time warning toast when available balance drops below a threshold (re-arms once you recover). Configure with `["@tokenmix/opencode-plugin", { "lowBalanceThreshold": 2 }]` (USD; default 1). Every wallet/TUI call is wrapped so a failure never disrupts the session.

### Internal
- Added a Vitest suite for the pure logic (usage accumulation, throttle + warn-once monitor, USD formatting); `formatUSD` extracted to a shared module.

## [0.2.0] - 2026-05-25

### Added
- **Live balance** in `tokenmix_balance`. The tool now calls `GET /v1/wallet` (API-key authenticated) and returns actual numbers — balance, gift credit, total spent, plus a top-up link.
- New `chat.params` hook sniffs the resolved provider config to pick up the active `sk-tm-...` API key and base URL. No extra plugin configuration required — works as long as OpenCode is pointed at tokenmix.

### Requires
- Backend must serve `GET /v1/wallet`. Shipped together with this plugin release; if the endpoint is not deployed yet, the tool gracefully falls back to a dashboard link.

## [0.1.2] - 2026-05-25

### Notes
- Skipped 0.1.1; identical code as 0.1.0 / 0.1.1 — republish to make `@tokenmix/opencode-plugin` (scoped) the canonical name. Two interim unscoped publishes (`tokenmix-coding-plugin@0.1.0`, `tokenmix-opencode-plugin@0.1.2`) were created during diagnostics and are now deprecated; install `@tokenmix/opencode-plugin` instead.

## [0.1.0] - 2026-05-25

First public release.

### Added
- Custom tools the OpenCode agent can call:
  - `tokenmix_balance` — returns a dashboard link for the user to check balance
  - `tokenmix_topup` — opens `tokenmix.ai/dashboard/credits` in the default browser
  - `tokenmix_models` — fetches `https://api.tokenmix.ai/api/models?per_page=500` and returns a markdown table grouped by model type, with input/output prices
- Compatible with `@opencode-ai/plugin >= 1.15.0`

### Notes
- v0.1 does not yet track per-session token usage or query live balance — these depend on a backend `/v1/wallet` endpoint (planned for v0.2).
- The plugin is registered as a server-side plugin (no TUI surface in v0.1).
