import { tool, type ToolDefinition } from "@opencode-ai/plugin/tool"
import { listPublicModels, type ApiModel } from "../api/client.js"

const TYPE_LABEL: Record<string, string> = {
  chat: "Chat",
  embedding: "Embedding",
  image: "Image",
  audio: "Audio",
  video: "Video",
  completion: "Completion",
}

// Match tokenmix's site-wide price formatter: 6 decimals, trim trailing zeros.
function fmt(p: number | undefined): string {
  if (!p) return "—"
  return p.toFixed(6).replace(/\.?0+$/, "")
}

function renderTable(models: ApiModel[]): string {
  const grouped = new Map<string, ApiModel[]>()
  for (const m of models) {
    const list = grouped.get(m.model_type) ?? []
    list.push(m)
    grouped.set(m.model_type, list)
  }

  const out: string[] = []
  for (const [type, list] of grouped) {
    out.push(`### ${TYPE_LABEL[type] ?? type} (${list.length})`)
    out.push("")
    const isToken = type === "chat" || type === "embedding" || type === "audio" || type === "completion"
    if (isToken) {
      out.push("| model | input ($/M) | output ($/M) | vendor |")
      out.push("|---|---|---|---|")
    } else if (type === "image") {
      out.push("| model | price ($/img) | vendor |")
      out.push("|---|---|---|")
    } else if (type === "video") {
      out.push("| model | price ($/s) | vendor |")
      out.push("|---|---|---|")
    } else {
      out.push("| model | vendor |")
      out.push("|---|---|")
    }
    for (const m of list) {
      const id = "`" + (m.short_id || m.model_id) + "`"
      const vendor = m.vendor?.name ?? "—"
      if (isToken) {
        out.push(`| ${id} | ${fmt(m.input_price)} | ${fmt(m.output_price)} | ${vendor} |`)
      } else if (type === "image") {
        out.push(`| ${id} | ${fmt(m.image_price)} | ${vendor} |`)
      } else if (type === "video") {
        out.push(`| ${id} | ${fmt(m.video_price)} | ${vendor} |`)
      } else {
        out.push(`| ${id} | ${vendor} |`)
      }
    }
    out.push("")
  }
  return out.join("\n")
}

export const modelsTool: ToolDefinition = tool({
  description:
    "List models available on tokenmix.ai (Chat, Image, Video, Audio, Embedding) with prices. Use this when the user asks what models they can use, or to recommend an alternative model.",
  args: {
    type: tool.schema
      .enum(["chat", "embedding", "image", "audio", "video", "completion"])
      .optional()
      .describe("Optional: only return models of this type."),
  },
  async execute(args) {
    let models: ApiModel[]
    try {
      models = await listPublicModels()
    } catch (err) {
      return {
        title: "tokenmix models",
        output: `Failed to fetch tokenmix model list: ${(err as Error).message}`,
      }
    }
    const filtered = args.type ? models.filter((m) => m.model_type === args.type) : models
    if (filtered.length === 0) {
      return {
        title: "tokenmix models",
        output: args.type ? `No models found for type '${args.type}'.` : `No models found.`,
      }
    }
    return {
      title: `tokenmix models (${filtered.length})`,
      output: renderTable(filtered),
      metadata: { count: filtered.length, type: args.type ?? "all" },
    }
  },
})
