// micro-USD (1 USD = 1_000_000) → display string. Mirrors tokenmix.ai / the CLI:
// 2 decimals for amounts >= $1 (trailing zeros trimmed), more precision below $1.
export function formatUSD(microUsd: number): string {
  const usd = microUsd / 1_000_000
  if (Math.abs(usd) >= 1) return usd.toFixed(2).replace(/\.?0+$/, "")
  return usd.toFixed(6).replace(/\.?0+$/, "")
}
