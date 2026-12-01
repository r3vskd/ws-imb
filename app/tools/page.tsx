import type { Metadata } from "next"

import { ToolsLogin } from "@/components/tools/tools-login"
import { ToolsPanel } from "@/components/tools/tools-panel"
import { isAuthed } from "@/lib/tools-auth"

export const metadata: Metadata = {
  title: "Herramientas WS | Uso interno",
  robots: { index: false, follow: false },
}

export const dynamic = "force-dynamic"

export default async function ToolsPage() {
  const authed = await isAuthed()

  return (
    <main className="min-h-screen bg-background text-foreground">
      {authed ? <ToolsPanel /> : <ToolsLogin />}
    </main>
  )
}
