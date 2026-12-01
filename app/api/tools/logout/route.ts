import { NextResponse } from "next/server"

import { TOOLS_COOKIE, TOOLS_COOKIE_PATH } from "@/lib/tools-auth"

export async function POST() {
  const res = NextResponse.json({ success: true })
  res.cookies.set(TOOLS_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: TOOLS_COOKIE_PATH,
    maxAge: 0,
  })
  return res
}
