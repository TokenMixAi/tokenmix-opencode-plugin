import type { Plugin } from "@opencode-ai/plugin"
import { balanceTool } from "./tools/balance.js"
import { topupTool, bindTopupShell } from "./tools/topup.js"
import { modelsTool } from "./tools/models.js"
import { usageTool } from "./tools/usage.js"
import { setTokenmixContext, getTokenmixContext } from "./state.js"
import { resolveBaseUrl, fetchWallet } from "./api/client.js"
import { recordAssistantTokens } from "./usage.js"
import { BalanceMonitor } from "./balance-monitor.js"
import { formatUSD } from "./format.js"

const TOPUP_URL = "tokenmix.ai/dashboard/credits"
const DEFAULT_LOW_BALANCE_USD = 1
const WALLET_CHECK_INTERVAL_MS = 60_000

// Heuristic: a string is a tokenmix API key if it starts with sk-tm-.
// We deliberately do NOT cache arbitrary API keys here.
function isTokenmixKey(v: unknown): v is string {
  return typeof v === "string" && v.startsWith("sk-tm-")
}

// Plugin entry. OpenCode auto-loads this when `opencode.json` lists
// "@tokenmix/opencode-plugin" in its `plugin` array.
//
// Options (opencode.json: ["@tokenmix/opencode-plugin", { lowBalanceThreshold: 2 }]):
//   lowBalanceThreshold — USD below which a one-time toast warns the user (default 1).
const tokenmixPlugin: Plugin = async (input, options) => {
  bindTopupShell(input.$)

  const thresholdUsd =
    typeof options?.lowBalanceThreshold === "number" && options.lowBalanceThreshold >= 0
      ? options.lowBalanceThreshold
      : DEFAULT_LOW_BALANCE_USD
  const monitor = new BalanceMonitor(thresholdUsd * 1_000_000, WALLET_CHECK_INTERVAL_MS)

  return {
    tool: {
      tokenmix_balance: balanceTool,
      tokenmix_topup: topupTool,
      tokenmix_models: modelsTool,
      tokenmix_usage: usageTool,
    },

    // Sniff the resolved provider config so the wallet tools can call /v1/wallet
    // without forcing the user to configure anything in plugin options.
    // chat.params runs before every LLM call and gives us the fully-resolved provider.
    "chat.params": async (hookInput) => {
      const opts = (hookInput.provider?.options ?? {}) as Record<string, unknown>
      const apiKey = opts.apiKey ?? opts.api_key
      const baseURL = (opts.baseURL ?? opts.base_url ?? opts.baseUrl) as unknown
      if (isTokenmixKey(apiKey)) {
        setTokenmixContext({
          apiKey,
          baseUrl: resolveBaseUrl(typeof baseURL === "string" ? baseURL : null),
        })
      }
    },

    // Track per-session token usage and proactively warn on low balance.
    // Every branch is defensive: a failure here must never disrupt the session.
    event: async ({ event }) => {
      if (event.type === "message.updated") {
        const info = event.properties.info
        if (info.role === "assistant") {
          recordAssistantTokens(
            info.sessionID,
            info.id,
            info.tokens?.input ?? 0,
            info.tokens?.output ?? 0,
          )
        }
        return
      }

      if (event.type === "session.idle") {
        const ctx = getTokenmixContext()
        if (!ctx) return
        if (!monitor.shouldCheck(Date.now())) return
        try {
          const wallet = await fetchWallet(ctx.baseUrl, ctx.apiKey)
          const available = wallet.balance + wallet.gift_balance
          if (monitor.evaluate(available)) {
            try {
              await input.client.tui.showToast({
                body: {
                  title: "TokenMix",
                  message: `Balance low: $${formatUSD(available)} ${wallet.currency} left. Top up at ${TOPUP_URL}`,
                  variant: "warning",
                },
              })
            } catch {
              // No TUI attached (headless server) — nothing to show.
            }
          }
        } catch {
          // Wallet fetch failed (offline / transient) — retry on the next idle.
        }
      }
    },
  }
}

export default tokenmixPlugin
