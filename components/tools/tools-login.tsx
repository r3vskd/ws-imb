"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Eye, EyeOff, LockKeyhole } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function ToolsLogin() {
  const router = useRouter()
  const [user, setUser] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [sending, setSending] = React.useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (sending) return

    setSending(true)
    setError(null)

    try {
      const res = await fetch("/api/tools/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, password }),
      })

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        setError(data?.error || "No se pudo iniciar sesión.")
        return
      }

      router.refresh()
    } catch {
      setError("Error de conexión. Intenta de nuevo.")
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground no-underline transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden />
          Volver al sitio
        </Link>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <img
            src="/ws-logo.png"
            alt="WS Asesoría Inmobiliaria"
            className="h-9 w-auto invert dark:invert-0"
          />

          <h1 className="mt-6 text-xl font-bold tracking-tight">Herramientas WS</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Acceso interno. Inicia sesión para usar la marca de agua, la plantilla y las
            publicaciones.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="tools-user" className="text-xs font-medium text-muted-foreground">
                Usuario
              </label>
              <Input
                id="tools-user"
                name="username"
                autoComplete="username"
                value={user}
                onChange={(event) => setUser(event.target.value)}
                required
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tools-password" className="text-xs font-medium text-muted-foreground">
                Contraseña
              </label>
              <div className="relative">
                <Input
                  id="tools-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden />
                  ) : (
                    <Eye className="size-4" aria-hidden />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={sending}
              className="h-10 w-full rounded-md border-0 bg-foreground/10 text-sm font-semibold text-foreground backdrop-blur-sm hover:bg-foreground/20"
            >
              <LockKeyhole className="mr-2 size-4" aria-hidden />
              {sending ? "Entrando…" : "Entrar"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
