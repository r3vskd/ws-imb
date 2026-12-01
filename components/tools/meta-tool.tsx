"use client"

import * as React from "react"
import { Download, Loader2, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  blueLogo,
  canvasToBlob,
  downloadBlob,
  fileExtension,
  loadImageFromFile,
} from "@/lib/tools-client"

const BRAND_BLUE = "#2b78ff"
const REF_SIDE = 1080
const BASE_FONT_SIZES = [52, 48, 44, 40, 36]
const BASE_MARGIN = 72
const BASE_LOGO_H = 74

const PRESETS = [
  { key: "feed_vertical", label: "Feed vertical · Instagram / Facebook (4:5)", w: 1080, h: 1350 },
  { key: "feed_square", label: "Cuadrado · Instagram / Facebook (1:1)", w: 1080, h: 1080 },
  { key: "story_reel", label: "Historia / Reel (9:16)", w: 1080, h: 1920 },
  { key: "link_horizontal", label: "Publicación horizontal (1.91:1)", w: 1200, h: 628 },
  { key: "ig_landscape", label: "Instagram horizontal (1.91:1)", w: 1080, h: 566 },
  { key: "fb_square", label: "Facebook cuadrado (1:1)", w: 1200, h: 1200 },
  { key: "linkedin", label: "LinkedIn publicación", w: 1200, h: 627 },
  { key: "x_twitter", label: "X / Twitter", w: 1600, h: 900 },
  { key: "pinterest", label: "Pinterest Pin (2:3)", w: 1000, h: 1500 },
  { key: "youtube", label: "Miniatura YouTube (16:9)", w: 1280, h: 720 },
] as const

type Preset = (typeof PRESETS)[number]

const FONT = (size: number) => `600 ${size}px "Geist", "Segoe UI", Arial, sans-serif`

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = []
  for (const paragraph of text.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    if (!words.length) {
      lines.push("")
      continue
    }
    let current = ""
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate
      } else {
        if (current) lines.push(current)
        current = word
      }
    }
    if (current) lines.push(current)
  }
  return lines
}

function fitDescription(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  sizes: number[],
  maxLines = 5,
) {
  for (const size of sizes) {
    ctx.font = FONT(size)
    const lines = wrapLines(ctx, text, maxWidth)
    if (lines.length <= maxLines) return { size, lines }
  }

  const size = sizes[sizes.length - 1]
  ctx.font = FONT(size)
  const lines = wrapLines(ctx, text, maxWidth).slice(0, maxLines)
  let last = lines[lines.length - 1] ?? ""
  while (last && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.includes(" ") ? last.replace(/\s+\S+$/, "") : last.slice(0, -1)
  }
  lines[lines.length - 1] = `${last}…`
  return { size, lines }
}

async function buildPublication(file: File, description: string, preset: Preset) {
  const photo = await loadImageFromFile(file)
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => undefined)
  }

  const canvas = document.createElement("canvas")
  canvas.width = preset.w
  canvas.height = preset.h
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas no disponible.")

  // object-fit: cover
  const coverScale = Math.max(preset.w / photo.naturalWidth, preset.h / photo.naturalHeight)
  const drawW = Math.round(photo.naturalWidth * coverScale)
  const drawH = Math.round(photo.naturalHeight * coverScale)
  ctx.drawImage(photo, Math.round((preset.w - drawW) / 2), Math.round((preset.h - drawH) / 2), drawW, drawH)

  // Bottom scrim
  const aspect = preset.w / preset.h
  const scrimRatio = aspect <= 1 ? 0.62 : Math.max(0.45, 0.95 / aspect)
  const scrimH = Math.round(preset.h * scrimRatio)
  const gradient = ctx.createLinearGradient(0, preset.h - scrimH, 0, preset.h)
  for (let step = 0; step <= 10; step += 1) {
    const t = step / 10
    const alpha = (235 * Math.pow(t, 1.7)) / 255
    gradient.addColorStop(t, `rgba(6, 12, 24, ${alpha.toFixed(3)})`)
  }
  ctx.fillStyle = gradient
  ctx.fillRect(0, preset.h - scrimH, preset.w, scrimH)

  // Everything scales from a 1080 reference
  const scale = Math.max(0.5, Math.min(Math.min(preset.w, preset.h) / REF_SIDE, 2))
  const margin = Math.round(BASE_MARGIN * scale)
  const logoH = Math.round(BASE_LOGO_H * scale)
  const logo = await blueLogo()
  const logoW = Math.max(1, Math.round((logo.width * logoH) / logo.height))
  ctx.drawImage(logo, margin, Math.round(margin - 8 * scale), logoW, logoH)

  const desc = description.trim()
  if (desc) {
    const maxWidth = preset.w - margin * 2
    const sizes = BASE_FONT_SIZES.map((size) => Math.round(size * scale))
    const { size, lines } = fitDescription(ctx, desc, maxWidth, sizes, 5)
    ctx.font = FONT(size)
    ctx.textBaseline = "top"

    const lineH = Math.round(size * 1.16)
    const blockH = lines.length * lineH
    const underlineY = preset.h - margin - blockH - Math.round(46 * scale)

    ctx.fillStyle = BRAND_BLUE
    ctx.fillRect(margin, underlineY, Math.round(64 * scale), Math.round(6 * scale))

    ctx.fillStyle = "#ffffff"
    let y = preset.h - margin - blockH
    for (const line of lines) {
      ctx.fillText(line, margin, y)
      y += lineH
    }
  }

  return canvas
}

export function MetaTool() {
  const [file, setFile] = React.useState<File | null>(null)
  const [description, setDescription] = React.useState("")
  const [presetKey, setPresetKey] = React.useState<Preset["key"]>(PRESETS[0].key)
  const [preview, setPreview] = React.useState<string | null>(null)
  const [canvas, setCanvas] = React.useState<HTMLCanvasElement | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const preset = PRESETS.find((item) => item.key === presetKey) ?? PRESETS[0]

  React.useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const selectFile = (incoming: File | null) => {
    if (!incoming) return
    if (!["jpg", "jpeg", "png", "webp"].includes(fileExtension(incoming.name))) {
      setError("Formato no válido. Usa JPG, PNG o WEBP.")
      return
    }
    setFile(incoming)
    setError(null)
    setCanvas(null)
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current)
      return null
    })
  }

  const generate = async () => {
    if (!file || busy) return
    setBusy(true)
    setError(null)
    try {
      const result = await buildPublication(file, description, preset)
      setCanvas(result)
      const blob = await canvasToBlob(result, "image/jpeg", 0.92)
      setPreview((current) => {
        if (current) URL.revokeObjectURL(current)
        return URL.createObjectURL(blob)
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo generar la imagen.")
    } finally {
      setBusy(false)
    }
  }

  const download = async () => {
    if (!canvas) return
    const blob = await canvasToBlob(canvas, "image/jpeg", 0.92)
    downloadBlob(blob, "WS_publicacion.jpg")
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-6 text-center transition-colors hover:border-foreground/30">
          <Upload className="mb-2 size-5 text-muted-foreground" aria-hidden />
          <span className="text-sm font-semibold">
            {file ? file.name : "Selecciona una fotografía"}
          </span>
          <span className="mt-1 text-xs text-muted-foreground">JPG, PNG o WEBP</span>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
          />
        </label>

        <div>
          <label htmlFor="meta-preset" className="text-sm text-muted-foreground">
            Resolución
          </label>
          <select
            id="meta-preset"
            value={presetKey}
            onChange={(event) => setPresetKey(event.target.value as Preset["key"])}
            className="mt-1 h-10 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground"
          >
            {PRESETS.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-muted-foreground">
            {preset.w} × {preset.h} px
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="meta-description" className="text-sm text-muted-foreground">
          Descripción del inmueble
        </label>
        <textarea
          id="meta-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={4}
          placeholder="Casa en venta en…"
          className="mt-1 w-full resize-y rounded-md border border-border bg-card p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={() => void generate()}
          disabled={!file || busy}
          className="h-10 rounded-md border-0 bg-foreground/10 px-5 text-sm font-semibold text-foreground backdrop-blur-sm hover:bg-foreground/20"
        >
          {busy ? (
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
          ) : (
            <Upload className="mr-2 size-4" aria-hidden />
          )}
          {busy ? "Generando…" : "Generar publicación"}
        </Button>
        {canvas && (
          <Button
            type="button"
            onClick={() => void download()}
            className="h-10 rounded-md border-0 bg-foreground/10 px-5 text-sm font-semibold text-foreground backdrop-blur-sm hover:bg-foreground/20"
          >
            <Download className="mr-2 size-4" aria-hidden />
            Descargar JPG
          </Button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {preview && (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <img
            src={preview}
            alt="Vista previa de la publicación"
            className="mx-auto block max-h-[70vh] w-auto"
          />
        </div>
      )}
    </div>
  )
}
