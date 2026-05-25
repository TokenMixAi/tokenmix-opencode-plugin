import type { BunShell } from "../shell-types.js"
import { tool, type ToolDefinition } from "@opencode-ai/plugin/tool"

const TOPUP_URL = "https://tokenmix.ai/dashboard/credits"

// Resolved at plugin init by the factory — see index.ts.
let shell: BunShell | null = null

export function bindTopupShell($: BunShell): void {
  shell = $
}

// Best-effort cross-platform "open this URL in the user's default browser".
// Uses BunShell rather than `child_process` so we inherit OpenCode's existing runtime.
async function openInBrowser(url: string): Promise<void> {
  if (!shell) return
  if (process.platform === "darwin") {
    await shell`open ${url}`.quiet().nothrow()
    return
  }
  if (process.platform === "win32") {
    await shell`cmd /c start "" ${url}`.quiet().nothrow()
    return
  }
  // Linux / others
  await shell`xdg-open ${url}`.quiet().nothrow()
}

export const topupTool: ToolDefinition = tool({
  description:
    "Open the tokenmix.ai top-up page in the user's default browser. Use this when the user says they want to add credits, recharge, or fix a low-balance error.",
  args: {},
  async execute() {
    try {
      await openInBrowser(TOPUP_URL)
      return {
        title: "tokenmix top-up",
        output: `Opened ${TOPUP_URL} in your browser. Complete payment there and your balance will refresh within a few seconds.`,
      }
    } catch (err) {
      return {
        title: "tokenmix top-up",
        output: `Could not open the browser automatically. Please open this link manually:\n  ${TOPUP_URL}\n\n(${(err as Error).message})`,
      }
    }
  },
})
