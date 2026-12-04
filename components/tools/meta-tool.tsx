"use client"

import * as React from "react"
import { Download, ImagePlus, Loader2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  canvasToBlob,
  downloadBlob,
  fileExtension,
  loadImageFromFile,
  loadImageFromUrl,
} from "@/lib/tools-client"

const PAGE_BG = "#efe9dd"
const LIGHT_CARD = "#faf6ee"
const MARINE = "#123a6b"
const INK = "#1b1b1d"
const SERIF = 'Georgia, "Times New Roman", "Cormorant Garamond", serif'
const SANS = '"Geist", "Segoe UI", Arial, sans-serif'
const ICONS_SRC = "/publication_template_icons.jpg"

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
type Rect = { x: number; y: number; w: number; h: number }

type PublicationData = {
  title: string
  location: string
  price: string
  modelsEnabled: boolean
  models: string
  description: string
  delivery: string
}

function roundRectPath(ctx: CanvasRenderingContext2D, rect: Rect, radius: number) {
  const r = Math.max(0, Math.min(radius, rect.w / 2, rect.h / 2))
  ctx.beginPath()
  ctx.moveTo(rect.x + r, rect.y)
  ctx.arcTo(rect.x + rect.w, rect.y, rect.x + rect.w, rect.y + rect.h, r)
  ctx.arcTo(rect.x + rect.w, rect.y + rect.h, rect.x, rect.y + rect.h, r)
  ctx.arcTo(rect.x, rect.y + rect.h, rect.x, rect.y, r)
  ctx.arcTo(rect.x, rect.y, rect.x + rect.w, rect.y, r)
  ctx.closePath()
}

function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  radius: number,
  fill: string,
) {
  roundRectPath(ctx, rect, radius)
  ctx.fillStyle = fill
  ctx.fill()
}

function roundedClip(ctx: CanvasRenderingContext2D, rect: Rect, radius: number) {
  roundRectPath(ctx, rect, radius)
  ctx.clip()
}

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

type FitOptions = {
  text: string
  maxWidth: number
  maxHeight: number
  font: (size: number) => string
  startSize: number
  minSize: number
  lineFactor?: number
}

/** Chooses the largest size that fits, ellipsizing when even the minimum overflows. */
function fitParagraph(ctx: CanvasRenderingContext2D, options: FitOptions) {
  const { text, maxWidth, maxHeight, font, startSize, minSize, lineFactor = 1.3 } = options
  let size = Math.round(startSize)

  while (size > minSize) {
    ctx.font = font(size)
    const lines = wrapLines(ctx, text, maxWidth)
    const lineH = size * lineFactor
    if (lines.length * lineH <= maxHeight) return { lines, lineH, size }
    size -= 1
  }

  ctx.font = font(minSize)
  const lineH = minSize * lineFactor
  const maxLines = Math.max(1, Math.floor(maxHeight / lineH))
  const lines = wrapLines(ctx, text, maxWidth).slice(0, maxLines)
  let last = lines[lines.length - 1] ?? ""
  while (last && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.includes(" ") ? last.replace(/\s+\S+$/, "") : last.slice(0, -1)
  }
  lines[lines.length - 1] = `${last}…`
  return { lines, lineH, size: minSize }
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  rect: Rect,
  radius: number,
) {
  ctx.save()
  roundedClip(ctx, rect, radius)
  const scale = Math.max(rect.w / image.naturalWidth, rect.h / image.naturalHeight)
  const drawW = Math.round(image.naturalWidth * scale)
  const drawH = Math.round(image.naturalHeight * scale)
  ctx.drawImage(
    image,
    rect.x + Math.round((rect.w - drawW) / 2),
    rect.y + Math.round((rect.h - drawH) / 2),
    drawW,
    drawH,
  )
  ctx.restore()
}

function drawCard(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  radius: number,
  background: string,
  border?: string,
) {
  fillRoundRect(ctx, rect, radius, background)
  if (border) {
    roundRectPath(ctx, rect, radius)
    ctx.strokeStyle = border
    ctx.lineWidth = 1
    ctx.stroke()
  }
}

function setTracking(ctx: CanvasRenderingContext2D, px: number) {
  if ("letterSpacing" in ctx) {
    ;(ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`
  }
}

function resetTracking(ctx: CanvasRenderingContext2D) {
  setTracking(ctx, 0)
}

async function buildPublication(
  files: File[],
  data: PublicationData,
  preset: Preset,
  iconsImage: HTMLImageElement | null,
) {
  const images = await Promise.all(files.slice(0, 2).map(loadImageFromFile))
  const canvas = document.createElement("canvas")
  canvas.width = preset.w
  canvas.height = preset.h
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas no disponible.")
  if (document.fonts?.ready) await document.fonts.ready.catch(() => undefined)

  const W = preset.w
  const H = preset.h
  const M = Math.round(Math.min(W, H) * 0.04)
  const contentW = W - M * 2
  const gap = Math.max(6, Math.round(Math.min(W, H) * 0.015))
  const radius = Math.round(Math.min(W, H) * 0.018)

  ctx.fillStyle = PAGE_BG
  ctx.fillRect(0, 0, W, H)

  // Header — title (left, marine) + location (right)
  const headerH = Math.round(H * 0.075)
  const title = data.title.trim()
  if (title) {
    const start = Math.max(16, Math.round(Math.min(W, H) * 0.045))
    const fitted = fitParagraph(ctx, {
      text: title,
      maxWidth: contentW * 0.62,
      maxHeight: headerH,
      font: (size) => `700 ${size}px ${SERIF}`,
      startSize: start,
      minSize: Math.max(10, Math.round(start * 0.55)),
      lineFactor: 1.18,
    })
    ctx.font = `700 ${fitted.size}px ${SERIF}`
    ctx.fillStyle = MARINE
    ctx.textBaseline = "top"
    ctx.textAlign = "left"
    let y = M
    for (const line of fitted.lines) {
      ctx.fillText(line, M, y)
      y += fitted.lineH
    }
  }

  const location = data.location.trim()
  if (location) {
    const start = Math.max(11, Math.round(Math.min(W, H) * 0.021))
    const fitted = fitParagraph(ctx, {
      text: location,
      maxWidth: contentW * 0.34,
      maxHeight: headerH,
      font: (size) => `600 ${size}px ${SANS}`,
      startSize: start,
      minSize: Math.max(8, Math.round(start * 0.6)),
      lineFactor: 1.3,
    })
    ctx.font = `600 ${fitted.size}px ${SANS}`
    ctx.fillStyle = INK
    ctx.textAlign = "right"
    ctx.textBaseline = "top"
    let y = M
    for (const line of fitted.lines) {
      ctx.fillText(line, W - M, y)
      y += fitted.lineH
    }
    ctx.textAlign = "left"
  }

  let y = M + headerH + Math.round(gap * 0.8)

  const wide = W / H > 1.5

  // Two photos side by side, close together
  const photosH = Math.round(H * (wide ? 0.22 : 0.3))
  const photoW = Math.floor((contentW - gap) / 2)
  const photoRects: Rect[] = [
    { x: M, y, w: photoW, h: photosH },
    { x: M + photoW + gap, y, w: contentW - photoW - gap, h: photosH },
  ]
  photoRects.forEach((rect, index) => {
    const image = images[index] ?? images[0]
    if (image) drawCover(ctx, image, rect, radius)
  })
  y += photosH + gap

  // Card 1 — models available (marine blue)
  const blueH = Math.round(
    H * (wide ? (data.modelsEnabled ? 0.19 : 0.155) : data.modelsEnabled ? 0.165 : 0.135),
  )
  const blueRect: Rect = { x: M, y, w: contentW, h: blueH }
  drawCard(ctx, blueRect, radius, MARINE)
  {
    const padX = Math.round(contentW * 0.03)
    const padY = Math.round(Math.min(blueH * 0.16, contentW * 0.03))
    const innerW = blueRect.w - padX * 2
    let innerY = blueRect.y + padY

    if (data.modelsEnabled) {
      const labelSize = Math.max(8, Math.round(Math.min(W, H) * 0.014))
      ctx.font = `600 ${labelSize}px ${SANS}`
      setTracking(ctx, Math.round(labelSize * 0.2))
      ctx.fillStyle = "rgba(255,255,255,0.72)"
      ctx.textBaseline = "top"
      ctx.textAlign = "left"
      ctx.fillText("MODELOS DISPONIBLES", blueRect.x + padX, innerY)
      resetTracking(ctx)
      innerY += labelSize + Math.round(padY * 0.5)

      const models = data.models.trim()
      if (models) {
        const modelSize = Math.max(12, Math.round(Math.min(W, H) * 0.026))
        const modelFit = fitParagraph(ctx, {
          text: models,
          maxWidth: innerW,
          maxHeight: Math.round(blueH * 0.34),
          font: (size) => `700 ${size}px ${SERIF}`,
          startSize: modelSize,
          minSize: Math.max(9, Math.round(modelSize * 0.6)),
          lineFactor: 1.2,
        })
        ctx.font = `700 ${modelFit.size}px ${SERIF}`
        ctx.fillStyle = "#ffffff"
        for (const line of modelFit.lines) {
          ctx.fillText(line, blueRect.x + padX, innerY)
          innerY += modelFit.lineH
        }
        innerY += Math.round(padY * 0.35)
      }
    }

    const desc = data.description.trim()
    if (desc) {
      const remaining = blueRect.y + blueRect.h - padY - innerY
      if (remaining > 8) {
        const start = Math.max(11, Math.round(Math.min(W, H) * 0.019))
        const fitted = fitParagraph(ctx, {
          text: desc,
          maxWidth: innerW,
          maxHeight: remaining,
          font: (size) => `${size}px ${SERIF}`,
          startSize: start,
          minSize: Math.max(9, Math.round(start * 0.65)),
          lineFactor: 1.32,
        })
        ctx.font = `${fitted.size}px ${SERIF}`
        ctx.fillStyle = "rgba(255,255,255,0.92)"
        for (const line of fitted.lines) {
          ctx.fillText(line, blueRect.x + padX, innerY)
          innerY += fitted.lineH
        }
      }
    }
  }
  y += blueH + gap

  // Card 2 — location & delivery (light)
  const lightH = Math.round(
    H * (wide ? 0.14 : data.modelsEnabled ? 0.125 : 0.145),
  )
  const lightRect: Rect = { x: M, y, w: contentW, h: lightH }
  drawCard(ctx, lightRect, radius, LIGHT_CARD, "rgba(18,58,107,0.12)")
  {
    const padX = Math.round(contentW * 0.03)
    const padY = Math.round(Math.min(lightH * 0.16, contentW * 0.03))
    const innerW = lightRect.w - padX * 2
    const labelSize = Math.max(8, Math.round(Math.min(W, H) * 0.014))
    let innerY = lightRect.y + padY

    ctx.font = `600 ${labelSize}px ${SANS}`
    setTracking(ctx, Math.round(labelSize * 0.2))
    ctx.fillStyle = MARINE
    ctx.textBaseline = "top"
    ctx.textAlign = "left"
    ctx.fillText("UBICACIÓN Y ENTREGA", lightRect.x + padX, innerY)
    resetTracking(ctx)
    innerY += labelSize + Math.round(padY * 0.5)

    const delivery = data.delivery.trim()
    if (delivery) {
      const remaining = lightRect.y + lightRect.h - padY - innerY
      const start = Math.max(11, Math.round(Math.min(W, H) * 0.019))
      const fitted = fitParagraph(ctx, {
        text: delivery,
        maxWidth: innerW,
        maxHeight: remaining,
        font: (size) => `${size}px ${SERIF}`,
        startSize: start,
        minSize: Math.max(9, Math.round(start * 0.65)),
        lineFactor: 1.32,
      })
      ctx.font = `${fitted.size}px ${SERIF}`
      ctx.fillStyle = "#243247"
      for (const line of fitted.lines) {
        ctx.fillText(line, lightRect.x + padX, innerY)
        innerY += fitted.lineH
      }
    }
  }
  y += lightH + gap

  // Price — long horizontal card, right aligned
  const priceH = Math.round(H * 0.065)
  const priceW = Math.round(contentW * 0.56)
  const priceRect: Rect = { x: W - M - priceW, y, w: priceW, h: priceH }
  drawCard(ctx, priceRect, radius, MARINE)
  {
    const pad = Math.round(priceRect.h * 0.32)
    const labelSize = Math.max(8, Math.round(Math.min(W, H) * 0.013))
    const priceRaw = data.price.trim()
    let price = priceRaw
    const match = priceRaw.match(/^\$?\s*([\d.,]+)\s*(.*)$/)
    if (match) {
      const digits = match[1].replace(/[.,]/g, "")
      const value = Number(digits)
      if (digits.length >= 4 && Number.isFinite(value)) {
        const suffix = match[2].trim()
        price = `$${new Intl.NumberFormat("en-US").format(value)}${suffix ? ` ${suffix}` : ""}`
      } else if (price && !price.startsWith("$")) {
        price = `$${price}`
      }
    } else if (price && !price.startsWith("$")) {
      price = `$${price}`
    }

    ctx.textBaseline = "middle"
    ctx.textAlign = "left"
    ctx.font = `600 ${labelSize}px ${SANS}`
    setTracking(ctx, Math.round(labelSize * 0.2))
    ctx.fillStyle = "rgba(255,255,255,0.7)"
    ctx.fillText("PRECIO", priceRect.x + pad, priceRect.y + priceRect.h / 2)
    resetTracking(ctx)

    if (price) {
      const start = Math.max(14, Math.round(priceRect.h * 0.42))
      const priceFit = fitParagraph(ctx, {
        text: price,
        maxWidth: priceRect.w - pad * 2 - 70,
        maxHeight: priceRect.h * 0.7,
        font: (size) => `700 ${size}px ${SANS}`,
        startSize: start,
        minSize: Math.max(10, Math.round(start * 0.6)),
        lineFactor: 1.15,
      })
      ctx.font = `700 ${priceFit.size}px ${SANS}`
      ctx.fillStyle = "#ffffff"
      ctx.textAlign = "right"
      ctx.fillText(
        priceFit.lines[0] ?? "",
        priceRect.x + priceRect.w - pad,
        priceRect.y + priceRect.h / 2,
      )
    }
    ctx.textAlign = "left"
    ctx.textBaseline = "alphabetic"
  }
  y += priceH + gap

  // Bottom strip — publication icons image
  if (iconsImage) {
    const proportionalH = Math.round(
      (contentW * iconsImage.naturalHeight) / iconsImage.naturalWidth,
    )
    const iconsH = Math.min(Math.round(H * 0.075), proportionalH)
    if (iconsH > 0 && H - M - iconsH >= y - gap) {
      const rect: Rect = { x: M, y: H - M - iconsH, w: contentW, h: iconsH }
      drawCover(ctx, iconsImage, rect, radius)
    }
  }

  return canvas
}

export function MetaTool() {
  const [files, setFiles] = React.useState<File[]>([])
  const [previews, setPreviews] = React.useState<string[]>([])
  const [title, setTitle] = React.useState("")
  const [location, setLocation] = React.useState("")
  const [price, setPrice] = React.useState("")
  const [modelsEnabled, setModelsEnabled] = React.useState(false)
  const [models, setModels] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [delivery, setDelivery] = React.useState("")
  const [presetKey, setPresetKey] = React.useState<Preset["key"]>(PRESETS[0].key)
  const [preview, setPreview] = React.useState<string | null>(null)
  const [canvas, setCanvas] = React.useState<HTMLCanvasElement | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [iconsImage, setIconsImage] = React.useState<HTMLImageElement | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const preset = PRESETS.find((item) => item.key === presetKey) ?? PRESETS[0]

  React.useEffect(() => {
    loadImageFromUrl(ICONS_SRC)
      .then(setIconsImage)
      .catch(() => setIconsImage(null))
  }, [])

  React.useEffect(() => {
    return () => previews.forEach((url) => URL.revokeObjectURL(url))
  }, [previews])

  React.useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const selectFiles = (incoming: FileList | null) => {
    if (!incoming) return
    const valid = Array.from(incoming)
      .filter((file) => ["jpg", "jpeg", "png", "webp"].includes(fileExtension(file.name)))
      .slice(0, 2)
    if (!valid.length) {
      setError("Formato no válido. Usa JPG, PNG o WEBP.")
      return
    }
    previews.forEach((url) => URL.revokeObjectURL(url))
    setFiles(valid)
    setPreviews(valid.map((file) => URL.createObjectURL(file)))
    setCanvas(null)
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current)
      return null
    })
    setError(valid.length < 2 ? "Se necesitan 2 fotos." : null)
  }

  const removeAll = () => {
    previews.forEach((url) => URL.revokeObjectURL(url))
    setFiles([])
    setPreviews([])
    setCanvas(null)
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current)
      return null
    })
  }

  const generate = async () => {
    if (files.length < 2 || busy) return
    setBusy(true)
    setError(null)
    try {
      const result = await buildPublication(
        files,
        { title, location, price, modelsEnabled, models, description, delivery },
        preset,
        iconsImage,
      )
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
        <div>
          <span className="text-sm text-muted-foreground">
            Fotos de la publicación <span className="text-xs">(2)</span>
          </span>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {[0, 1].map((slot) => (
              <div
                key={slot}
                className="relative aspect-[3/4] overflow-hidden rounded-xl border border-dashed border-border bg-card"
              >
                {previews[slot] ? (
                  <img
                    src={previews[slot]}
                    alt={`Foto ${slot + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-[11px] text-muted-foreground">
                    Foto {slot + 1}
                  </span>
                )}
                <span className="absolute left-1.5 top-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {slot + 1}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="h-8 rounded-md border-0 bg-foreground/10 px-3 text-xs font-semibold text-foreground hover:bg-foreground/20"
            >
              <ImagePlus className="mr-1.5 size-3.5" aria-hidden />
              {files.length ? "Cambiar fotos" : "Elegir 2 fotos"}
            </Button>
            {files.length > 0 && (
              <button
                type="button"
                onClick={removeAll}
                className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden />
                Quitar
              </button>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(event) => selectFiles(event.target.files)}
            />
          </div>
        </div>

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
            {preset.w} × {preset.h} px · 2 fotos, título, ubicación, tarjetas y precio
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label htmlFor="meta-title" className="text-xs font-medium text-muted-foreground">
            Título
          </label>
          <input
            id="meta-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Casa en Conkal"
            className="h-9 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="meta-location" className="text-xs font-medium text-muted-foreground">
            Ubicación
          </label>
          <input
            id="meta-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Conkal, Yucatán"
            className="h-9 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="meta-price" className="text-xs font-medium text-muted-foreground">
            Precio
          </label>
          <input
            id="meta-price"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="$4,500,000 MXN"
            className="h-9 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
          />
        </div>
      </div>

      <div className="space-y-2 rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <input
            id="meta-models-enabled"
            type="checkbox"
            checked={modelsEnabled}
            onChange={(event) => setModelsEnabled(event.target.checked)}
            className="size-4 accent-foreground"
          />
          <label htmlFor="meta-models-enabled" className="text-sm font-medium">
            La propiedad tiene varios modelos
          </label>
        </div>
        {modelsEnabled && (
          <input
            id="meta-models"
            value={models}
            onChange={(event) => setModels(event.target.value)}
            placeholder="Modelo A · 2 recámaras / Modelo B · 3 recámaras"
            className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
          />
        )}
        <div className="space-y-1">
          <label htmlFor="meta-description" className="text-xs font-medium text-muted-foreground">
            Descripción · Modelos disponibles
          </label>
          <textarea
            id="meta-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            placeholder="Descripción de la tarjeta azul…"
            className="w-full resize-y rounded-md border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
          />
        </div>
      </div>

      <div className="space-y-1 rounded-2xl border border-border bg-card p-4">
        <label htmlFor="meta-delivery" className="text-xs font-medium text-muted-foreground">
          Descripción · Ubicación y entrega
        </label>
        <textarea
          id="meta-delivery"
          value={delivery}
          onChange={(event) => setDelivery(event.target.value)}
          rows={3}
          placeholder="Ubicación, accesos, fecha de entrega…"
          className="w-full resize-y rounded-md border border-border bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={() => void generate()}
          disabled={files.length < 2 || busy}
          className="h-10 rounded-md border-0 bg-foreground/10 px-5 text-sm font-semibold text-foreground backdrop-blur-sm hover:bg-foreground/20"
        >
          {busy ? (
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
          ) : (
            <ImagePlus className="mr-2 size-4" aria-hidden />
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
