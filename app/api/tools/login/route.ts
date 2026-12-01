import { NextRequest, NextResponse } from "next/server"

import {
  TOOLS_COOKIE,
  TOOLS_COOKIE_PATH,
  checkCredentials,
  makeToken,
} from "@/lib/tools-auth"

const WINDOW_MS = 10 * 60 * 1000
const MAX_FAILURES = 5
const failures = new Map<string, { count: number; first: number }>()

function clientIp(req: NextRequest) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  )
}

function isBlocked(ip: string) {
  const entry = failures.get(ip)
  if (!entry) return false
  if (Date.now() - entry.first > WINDOW_MS) {
    failures.delete(ip)
    return false
  }
  return entry.count >= MAX_FAILURES
}

function recordFailure(ip: string) {
  const entry = failures.get(ip)
  if (!entry || Date.now() - entry.first > WINDOW_MS) {
    failures.set(ip, { count: 1, first: Date.now() })
    return
  }
  entry.count += 1
}

export async function POST(req: NextRequest) {
  const ip = clientIp(req)

  if (isBlocked(ip)) {
    return NextResponse.json(
      { error: "Demasiados intentos. Intenta de nuevo en unos minutos." },
      { status: 429 },
    )
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 })
  }

  const data = (body ?? {}) as { user?: unknown; password?: unknown }
  const user = typeof data.user === "string" ? data.user : ""
  const password = typeof data.password === "string" ? data.password : ""

  if (!checkCredentials(user, password)) {
    recordFailure(ip)
    return NextResponse.json(
      { error: "Usuario o contraseña incorrectos." },
      { status: 401 },
    )
  }

  failures.delete(ip)

  const res = NextResponse.json({ success: true })
  res.cookies.set(TOOLS_COOKIE, makeToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: TOOLS_COOKIE_PATH,
    maxAge: 60 * 60 * 8,
  })
  return res
}
