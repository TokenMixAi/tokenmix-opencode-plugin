// Decides WHEN to check the wallet and WHETHER to warn — kept pure (no IO, no
// clock of its own) so it's deterministic and unit-testable. The plugin feeds it
// `Date.now()` and the fetched balance; this class owns only the throttle + the
// "warn once per crossing" state.

export class BalanceMonitor {
  // -Infinity so the very first check is always allowed, regardless of the
  // wall-clock base (real Date.now() is huge; tests may pass small timestamps).
  private lastCheckMs = Number.NEGATIVE_INFINITY
  private warnedLow = false

  constructor(
    private readonly thresholdMicroUsd: number,
    private readonly minIntervalMs: number,
  ) {}

  // True at most once per `minIntervalMs`; records the check time when it returns true.
  shouldCheck(nowMs: number): boolean {
    if (nowMs - this.lastCheckMs < this.minIntervalMs) return false
    this.lastCheckMs = nowMs
    return true
  }

  // True only on the transition into "low" — so the user is warned once per dip,
  // not on every idle. Recovering above the threshold re-arms the warning.
  evaluate(availableMicroUsd: number): boolean {
    const low = availableMicroUsd < this.thresholdMicroUsd
    if (low && !this.warnedLow) {
      this.warnedLow = true
      return true
    }
    if (!low) this.warnedLow = false
    return false
  }
}
