import { describe, it, expect, beforeEach } from "vitest"
import { recordAssistantTokens, getSessionUsage, _resetUsage } from "../src/usage.js"

describe("session usage tracking", () => {
  beforeEach(() => _resetUsage())

  it("keeps the latest value per message (streaming updates don't double-count)", () => {
    recordAssistantTokens("s1", "m1", 10, 5)
    recordAssistantTokens("s1", "m1", 100, 50) // later streaming update, same message
    expect(getSessionUsage("s1")).toEqual({ input: 100, output: 50, messages: 1 })
  })

  it("sums across messages within a session", () => {
    recordAssistantTokens("s1", "m1", 100, 50)
    recordAssistantTokens("s1", "m2", 30, 20)
    expect(getSessionUsage("s1")).toEqual({ input: 130, output: 70, messages: 2 })
  })

  it("isolates sessions from each other", () => {
    recordAssistantTokens("s1", "m1", 100, 50)
    recordAssistantTokens("s2", "m1", 1, 2)
    expect(getSessionUsage("s2")).toEqual({ input: 1, output: 2, messages: 1 })
  })

  it("returns zeros for an unknown session", () => {
    expect(getSessionUsage("nope")).toEqual({ input: 0, output: 0, messages: 0 })
  })
})
