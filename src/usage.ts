// Per-session token usage, accumulated from `message.updated` events.
//
// message.updated fires repeatedly as an assistant message streams, each time
// with the running token totals for THAT message. So we store the latest value
// per messageID and sum across messages — never add successive updates of the
// same message (that would multiply-count a streaming reply).

export interface SessionUsage {
  input: number
  output: number
  messages: number
}

const sessions = new Map<string, Map<string, { input: number; output: number }>>()

export function recordAssistantTokens(
  sessionID: string,
  messageID: string,
  input: number,
  output: number,
): void {
  let perMessage = sessions.get(sessionID)
  if (!perMessage) {
    perMessage = new Map()
    sessions.set(sessionID, perMessage)
  }
  perMessage.set(messageID, { input, output }) // latest update for this message wins
}

export function getSessionUsage(sessionID: string): SessionUsage {
  const perMessage = sessions.get(sessionID)
  const total: SessionUsage = { input: 0, output: 0, messages: 0 }
  if (perMessage) {
    for (const u of perMessage.values()) {
      total.input += u.input
      total.output += u.output
      total.messages += 1
    }
  }
  return total
}

// Exposed for tests.
export function _resetUsage(): void {
  sessions.clear()
}
