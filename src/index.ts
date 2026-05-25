import type { Plugin } from "@opencode-ai/plugin"
import { balanceTool } from "./tools/balance.js"
import { topupTool, bindTopupShell } from "./tools/topup.js"
import { modelsTool } from "./tools/models.js"

// Plugin entry. OpenCode auto-loads this when `opencode.json` lists
// "@tokenmix/opencode-plugin" in its `plugin` array.
const tokenmixPlugin: Plugin = async (input) => {
  // BunShell is the only host-supplied capability our tools need.
  bindTopupShell(input.$)

  return {
    tool: {
      tokenmix_balance: balanceTool,
      tokenmix_topup: topupTool,
      tokenmix_models: modelsTool,
    },
  }
}

export default tokenmixPlugin
