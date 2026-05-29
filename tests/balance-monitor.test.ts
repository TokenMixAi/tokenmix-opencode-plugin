import { describe, it, expect } from "vitest"
import { BalanceMonitor } from "../src/balance-monitor.js"

describe("BalanceMonitor.shouldCheck (throttle)", () => {
  it("allows the first check, then throttles within the interval", () => {
    const m = new BalanceMonitor(1_000_000, 60_000)
    expect(m.shouldCheck(0)).toBe(true)
    expect(m.shouldCheck(30_000)).toBe(false) // within 60s
    expect(m.shouldCheck(60_000)).toBe(true) // interval elapsed
    expect(m.shouldCheck(90_000)).toBe(false)
  })
})

describe("BalanceMonitor.evaluate (warn once per crossing)", () => {
  it("warns once when crossing below, not again while still low", () => {
    const m = new BalanceMonitor(1_000_000, 0)
    expect(m.evaluate(2_000_000)).toBe(false) // above threshold
    expect(m.evaluate(500_000)).toBe(true) // crossed below → warn
    expect(m.evaluate(400_000)).toBe(false) // still low → no repeat
  })

  it("re-arms after recovering above the threshold", () => {
    const m = new BalanceMonitor(1_000_000, 0)
    expect(m.evaluate(500_000)).toBe(true) // low → warn
    expect(m.evaluate(2_000_000)).toBe(false) // recovered → reset
    expect(m.evaluate(500_000)).toBe(true) // low again → warn again
  })
})
