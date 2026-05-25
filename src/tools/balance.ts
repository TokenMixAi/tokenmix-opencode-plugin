import { tool, type ToolDefinition } from "@opencode-ai/plugin/tool"

const DASHBOARD_URL = "https://tokenmix.ai/dashboard"

export const balanceTool: ToolDefinition = tool({
  description:
    "Show the user's tokenmix.ai account balance. v0.1 prints a dashboard link; live balance comes in v0.2 once the wallet endpoint ships.",
  args: {},
  async execute() {
    return {
      title: "tokenmix balance",
      output: [
        `Open the dashboard to view your current balance and recent usage:`,
        `  ${DASHBOARD_URL}`,
        ``,
        `(Live balance from the API arrives in @tokenmix/opencode-plugin v0.2.)`,
      ].join("\n"),
    }
  },
})
