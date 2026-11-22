import { spawn } from "node:child_process"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const nextBin = require.resolve("next/dist/bin/next")

// Next's dev server must not inherit a production NODE_ENV: the flight CSS
// loader then parses globals.css as a plain module and fails on `@import`.
const child = spawn(process.execPath, [nextBin, "dev"], {
  stdio: "inherit",
  env: { ...process.env, NODE_ENV: "development" },
})

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal))
}

child.on("exit", (code) => process.exit(code ?? 0))
