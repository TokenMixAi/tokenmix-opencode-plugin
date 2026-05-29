import { describe, it, expect } from "vitest"
import { formatUSD } from "../src/format.js"

describe("formatUSD (micro-USD → display)", () => {
  it("uses 2 decimals for amounts >= $1, trimming trailing zeros", () => {
    expect(formatUSD(31_129_663)).toBe("31.13")
    expect(formatUSD(1_000_000)).toBe("1")
    expect(formatUSD(1_500_000)).toBe("1.5")
  })

  it("keeps more precision below $1", () => {
    expect(formatUSD(3823)).toBe("0.003823")
    expect(formatUSD(0)).toBe("0")
  })
})
