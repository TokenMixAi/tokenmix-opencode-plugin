# @tokenmix/opencode-plugin

Adds three [tokenmix.ai](https://tokenmix.ai) account tools to [OpenCode](https://github.com/sst/opencode) so the agent can browse models, open the top-up page, and hint about balance from inside a coding session.

## Install

In your `opencode.json`:

```json
{
  "plugin": ["@tokenmix/opencode-plugin"]
}
```

OpenCode auto-installs the npm package on first run.

## What the plugin gives the agent

| Tool | What it does |
|---|---|
| `tokenmix_models` | List all tokenmix-served models and prices, optionally filtered by `type` (chat / image / video / audio / embedding) |
| `tokenmix_topup` | Opens `tokenmix.ai/dashboard/credits` in the user's default browser |
| `tokenmix_balance` | Prints a link to the dashboard for the user to read the balance (v0.2 will return live numbers once the API key wallet endpoint ships) |

The agent decides when to call these — for example, when the user asks "show me what models I can use" or "I'm running low, top me up."

## Companion CLI

Want zero-config setup of OpenCode + tokenmix? Try [`npx tokenmix opencode`](https://github.com/TokenMixAi/tokenmix-cli) — installs OpenCode, signs you in by browser, writes the config, and launches.

## Roadmap

- **v0.2** — Live balance via tokenmix `/v1/wallet` (API key authenticated)
- **v0.3** — `chat.message` hook to track per-session token usage and low-balance toast
- **v0.4** — Optional cache_control injection for anthropic-routed requests (cheaper repeated context)

## License

MIT
