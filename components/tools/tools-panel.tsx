"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Droplets, FileText, Images, Loader2, LogOut } from "lucide-react"

import { MetaTool } from "@/components/tools/meta-tool"
import { RisingTool } from "@/components/tools/rising-tool"
import { WatermarkTool } from "@/components/tools/watermark-tool"

const TABS = [
  { key: "watermark", label: "Marca de agua", icon: Droplets, panel: WatermarkTool },
  { key: "template", label: "Plantilla", icon: FileText, panel: RisingTool },
  { key: "meta", label: "Publicaciones", icon: Images, panel: MetaTool },
] as const

type TabKey = (typeof TABS)[number]["key"]

export function ToolsPanel() {
  const router = useRouter()
  const [active, setActive] = React.useState<TabKey>("watermark")
  const [loggingOut, setLoggingOut] = React.useState(false)

  const ActivePanel = TABS.find((tab) => tab.key === active)?.panel ?? WatermarkTool

  const logout = async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await fetch("/api/tools/logout", { method: "POST" })
      router.refresh()
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-14">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Uso interno
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Herramientas WS
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Marca de agua, ficha de inmueble y publicaciones para redes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-foreground/10 px-4 text-xs font-semibold text-foreground no-underline backdrop-blur-sm transition-colors hover:bg-foreground/20"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Volver al sitio
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            disabled={loggingOut}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-foreground/10 px-4 text-xs font-semibold text-foreground backdrop-blur-sm transition-colors hover:bg-foreground/20 disabled:opacity-60"
          >
            {loggingOut ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <LogOut className="size-4" aria-hidden />
            )}
            Salir
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Herramientas"
        className="mt-8 flex w-full flex-wrap gap-1 rounded-xl border border-border bg-card p-1"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon
          const selected = tab.key === active
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={selected}
              aria-controls={`panel-${tab.key}`}
              id={`tab-${tab.key}`}
              type="button"
              onClick={() => setActive(tab.key)}
              className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                selected
                  ? "ws-black-surface text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-4" aria-hidden />
              {tab.label}
            </button>
          )
        })}
      </div>

      <div
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
        className="mt-6"
      >
        <ActivePanel />
      </div>
    </div>
  )
}
