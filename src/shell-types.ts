// Minimal BunShell type alias. We import this rather than `@opencode-ai/plugin`'s
// internal "./shell.js" path so our package doesn't depend on internal layout.
//
// At runtime the actual BunShell object is passed in via PluginInput.$.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type BunShell = any
