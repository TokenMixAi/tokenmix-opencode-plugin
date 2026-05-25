// Minimal client for tokenmix public endpoints used by plugin tools.
// We do NOT bundle axios — plain fetch keeps the plugin tiny and avoids
// dependency conflicts with OpenCode's runtime.

const DEFAULT_BASE_URL = "https://api.tokenmix.ai"

export interface ApiModel {
  model_id: string
  short_id: string
  name: string
  model_type: "chat" | "embedding" | "image" | "audio" | "video" | "completion"
  input_price?: number
  output_price?: number
  image_price?: number
  video_price?: number
  context_length?: number
  status?: number
  vendor?: { name: string; slug: string }
}

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

// Backend pagination param is `per_page`, not `page_size`. Max 500 (anything >500 falls back to 20).
// 162 active models today, so per_page=500 fetches the full list in one call.
export async function listPublicModels(baseUrl: string = DEFAULT_BASE_URL): Promise<ApiModel[]> {
  const res = await fetch(`${baseUrl}/api/models?per_page=500`, {
    headers: { Accept: "application/json" },
  })
  if (!res.ok) {
    throw new Error(`tokenmix /api/models returned HTTP ${res.status}`)
  }
  const body = (await res.json()) as ApiResponse<ApiModel[]>
  if (body.code !== 0) {
    throw new Error(`tokenmix /api/models error: ${body.message}`)
  }
  return body.data || []
}

// Resolve the tokenmix base URL the agent is currently talking to.
// We accept either a full https URL or fall back to the public default.
export function resolveBaseUrl(input?: string | null): string {
  if (!input) return DEFAULT_BASE_URL
  const trimmed = input.replace(/\/v1\/?$/, "").replace(/\/+$/, "")
  if (!trimmed) return DEFAULT_BASE_URL
  if (!/^https?:\/\//.test(trimmed)) return DEFAULT_BASE_URL
  return trimmed
}

// GET /v1/wallet — API key authenticated wallet info for the key's owner.
// Backend returns micro-USD (1 USD = 1_000_000); the plugin formats for display.
export interface WalletInfo {
  balance: number
  frozen: number
  gift_balance: number
  total_used: number
  total_topup: number
  currency: string
}

export async function fetchWallet(baseUrl: string, apiKey: string): Promise<WalletInfo> {
  const res = await fetch(`${baseUrl}/v1/wallet`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
  })
  if (!res.ok) {
    throw new Error(`tokenmix /v1/wallet returned HTTP ${res.status}`)
  }
  const body = (await res.json()) as ApiResponse<WalletInfo>
  if (body.code !== 0) {
    throw new Error(`tokenmix /v1/wallet error: ${body.message}`)
  }
  return body.data
}
