// Module-level state shared between hooks and tools.
//
// The plugin sniffs the tokenmix credentials out of OpenCode's `chat.params`
// hook (which receives the resolved provider config) and caches them here so
// the `tokenmix_balance` tool can call /v1/wallet without forcing the user
// to configure anything in the plugin options.

export interface TokenmixContext {
  apiKey: string
  baseUrl: string
}

let cachedContext: TokenmixContext | null = null

export function setTokenmixContext(ctx: TokenmixContext): void {
  cachedContext = ctx
}

export function getTokenmixContext(): TokenmixContext | null {
  return cachedContext
}
