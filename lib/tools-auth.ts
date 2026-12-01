import { createHmac, timingSafeEqual } from "crypto"
import { cookies } from "next/headers"

const TOOLS_USER = process.env.TOOLS_USER || "user"
const TOOLS_PASSWORD = process.env.TOOLS_PASSWORD || "982-wpa"
const TOOLS_SECRET = process.env.TOOLS_SECRET || "ws-tools-panel-2026"

export const TOOLS_COOKIE = "ws_tools"
export const TOOLS_COOKIE_PATH = "/tools"

export function makeToken() {
  return createHmac("sha256", TOOLS_SECRET)
    .update(`${TOOLS_USER}:${TOOLS_PASSWORD}`)
    .digest("hex")
}

export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

export function checkCredentials(user: string, password: string) {
  const userOk = safeEqual(user, TOOLS_USER)
  const passwordOk = safeEqual(password, TOOLS_PASSWORD)
  return userOk && passwordOk
}

export async function isAuthed() {
  const store = await cookies()
  const value = store.get(TOOLS_COOKIE)?.value
  return Boolean(value) && safeEqual(value as string, makeToken())
}
