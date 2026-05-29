import { tool, type ToolDefinition } from "@opencode-ai/plugin/tool"
import { fetchWallet } from "../api/client.js"
import { getTokenmixContext } from "../state.js"
import { formatUSD } from "../format.js"

const DASHBOARD_URL = "https://tokenmix.ai/dashboard"

export const balanceTool: ToolDefinition = tool({
  description:
    "Check the user's tokenmix.ai account balance. Returns the live balance, gift balance, total spent so far, and a top-up link.",
  args: {},
  async execute() {
    const ctx = getTokenmixContext()
    if (!ctx) {
      return {
        title: "tokenmix balance",
        output: [
          `Balance is unavailable: the active LLM provider is not tokenmix.ai, or the plugin has not yet seen a chat round to discover the credentials.`,
          `View your balance at ${DASHBOARD_URL}.`,
        ].join("\n"),
      }
    }

    try {
      const wallet = await fetchWallet(ctx.baseUrl, ctx.apiKey)
      const balanceUSD = formatUSD(wallet.balance)
      const giftUSD = formatUSD(wallet.gift_balance)
      const totalSpentUSD = formatUSD(wallet.total_used)
      const availableUSD = formatUSD(wallet.balance + wallet.gift_balance)

      const lines = [
        `Available: $${availableUSD} ${wallet.currency}`,
        `  Balance:      $${balanceUSD}`,
        `  Gift credit:  $${giftUSD}`,
        `  Total spent:  $${totalSpentUSD}`,
      ]
      if (wallet.frozen > 0) {
        lines.push(`  Reserved:     $${formatUSD(wallet.frozen)} (frozen by in-flight requests)`)
      }
      lines.push(``, `Top up at ${DASHBOARD_URL}/credits`)

      return {
        title: "tokenmix balance",
        output: lines.join("\n"),
        metadata: {
          balance_micro_usd: wallet.balance,
          gift_balance_micro_usd: wallet.gift_balance,
          available_usd: availableUSD,
          currency: wallet.currency,
        },
      }
    } catch (err) {
      return {
        title: "tokenmix balance",
        output: `Failed to fetch tokenmix balance: ${(err as Error).message}\n\nView at ${DASHBOARD_URL}`,
      }
    }
  },
})
