import type { Plugin } from "@opencode-ai/plugin"
import { balanceTool } from "./tools/balance.js"
import { topupTool, bindTopupShell } from "./tools/topup.js"
import { modelsTool } from "./tools/models.js"
import { setTokenmixContext } from "./state.js"
import { resolveBaseUrl } from "./api/client.js"

// Heuristic: a string is a tokenmix API key if it starts with sk-tm-.
// We deliberately do NOT cache arbitrary API keys here.
function isTokenmixKey(v: unknown): v is string {
  return typeof v === "string" && v.startsWith("sk-tm-")
}

// Plugin entry. OpenCode auto-loads this when `opencode.json` lists
// "@tokenmix/opencode-plugin" in its `plugin` array.
const tokenmixPlugin: Plugin = async (input) => {
  bindTopupShell(input.$)

  return {
    tool: {
      tokenmix_balance: balanceTool,
      tokenmix_topup: topupTool,
      tokenmix_models: modelsTool,
    },

    // Sniff the resolved provider config so tokenmix_balance can call /v1/wallet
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
  }
}

export default tokenmixPlugin
