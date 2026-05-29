import { tool, type ToolDefinition } from "@opencode-ai/plugin/tool"
import { getSessionUsage } from "../usage.js"

export const usageTool: ToolDefinition = tool({
  description:
    "Show token usage for the CURRENT OpenCode session — input, output, and total tokens routed through tokenmix so far. Use when the user asks how much they've used this session.",
  args: {},
  async execute(_args, context) {
    const u = getSessionUsage(context.sessionID)
    const total = u.input + u.output

    if (u.messages === 0) {
      return {
        title: "tokenmix usage",
        output: "No tokenmix-routed assistant messages tracked in this session yet.",
      }
    }

    return {
      title: "tokenmix usage",
      output: [
        `This session (${u.messages} assistant ${u.messages === 1 ? "message" : "messages"}):`,
        `  Input tokens:  ${u.input.toLocaleString()}`,
        `  Output tokens: ${u.output.toLocaleString()}`,
        `  Total tokens:  ${total.toLocaleString()}`,
      ].join("\n"),
      metadata: {
        input_tokens: u.input,
        output_tokens: u.output,
        total_tokens: total,
        messages: u.messages,
      },
    }
  },
})
