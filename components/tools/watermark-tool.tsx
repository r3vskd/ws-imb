"use client"

import * as React from "react"
import { Download, Image as ImageIcon, Loader2, Upload } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  canvasToBlob,
  downloadBlob,
  fileExtension,
  fileStem,
  loadImageFromFile,
  whiteLogo,
} from "@/lib/tools-client"

const ALLOWED = ["jpg", "jpeg", "png", "webp"]
const DEFAULT_CENTER_WIDTH = 78
const DEFAULT_COLLAGE_WIDTH = 30

type Mode = "center" | "collage"

export function WatermarkTool() {
  const [files, setFiles] = React.useState<File[]>([])
  const [mode, setMode] = React.useState<Mode>("center")
  const [opacity, setOpacity] = React.useState(10)
  const [width, setWidth] = React.useState(DEFAULT_CENTER_WIDTH)
  const [busy, setBusy] = React.useState(false)
  const [status, setStatus] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [dragging, setDragging] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const addFiles = (incoming: FileList | File[] | null) => {
    if (!incoming) return
    const valid = Array.from(incoming).filter((file) =>
      ALLOWED.includes(fileExtension(file.name)),
    )
    setError(valid.length ? null : "Formato no válido. Usa JPG, PNG o WEBP.")
    setFiles(valid)
    setStatus("")
  }

  const changeMode = (next: Mode) => {
    setMode(next)
    setWidth(next === "collage" ? DEFAULT_COLLAGE_WIDTH : DEFAULT_CENTER_WIDTH)
  }

  const process = async () => {
    if (!files.length || busy) return
    setBusy(true)
    setError(null)
    setStatus("Preparando fotos…")

    try {
      const [logo, JSZipModule] = await Promise.all([whiteLogo(), import("jszip")])
      const JSZip = JSZipModule.default
      const zip = new JSZip()

      for (let index = 0; index < files.length; index += 1) {
        const file = files[index]
        setStatus(`Procesando ${index + 1} de ${files.length}…`)

        const image = await loadImageFromFile(file)
        const canvas = document.createElement("canvas")
        canvas.width = image.naturalWidth
        canvas.height = image.naturalHeight
        const ctx = canvas.getContext("2d")
        if (!ctx) throw new Error("Canvas no disponible.")
        ctx.drawImage(image, 0, 0)

        const markWidth = Math.max(1, Math.round((canvas.width * width) / 100))
        const markHeight = Math.max(1, Math.round((logo.height * markWidth) / logo.width))

        ctx.globalAlpha = Math.min(1, Math.max(0, opacity / 100))

        if (mode === "collage") {
          const rowsX = [
            [0.2, 0.7],
            [0.3, 0.8],
          ]
          const rowsY = [0.1, 0.3, 0.5, 0.7, 0.9]
          rowsY.forEach((yRatio, row) => {
            rowsX[row % 2].forEach((xRatio) => {
              const x = Math.round(canvas.width * xRatio - markWidth / 2)
              const y = Math.round(canvas.height * yRatio - markHeight / 2)
              ctx.drawImage(logo, x, y, markWidth, markHeight)
            })
          })
        } else {
          const x = Math.round((canvas.width - markWidth) / 2)
          const y = Math.round((canvas.height - markHeight) / 2)
          ctx.drawImage(logo, x, y, markWidth, markHeight)
        }

        ctx.globalAlpha = 1

        const ext = fileExtension(file.name)
        const type = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg"
        const outExt = ext === "png" ? "png" : ext === "webp" ? "webp" : "jpg"
        const blob = await canvasToBlob(canvas, type, 0.95)
        zip.file(`${fileStem(file.name)}_WS.${outExt}`, blob)
      }

      setStatus("Generando ZIP…")
      const archive = await zip.generateAsync({ type: "blob" })
      downloadBlob(archive, "WS_fotos_con_marca_de_agua.zip")
      setStatus(`Listo. Se descargaron ${files.length} foto(s) con marca de agua.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudieron procesar las fotos.")
      setStatus("")
    } finally {
      setBusy(false)
    }
  }

  const total = files.length

  return (
    <div className="space-y-6">
      <label
        onDragEnter={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          addFiles(event.dataTransfer.files)
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center transition-colors ${
          dragging
            ? "border-foreground/50 bg-foreground/10"
            : "border-border bg-card hover:border-foreground/30"
        }`}
      >
        <Upload className="mb-3 size-6 text-muted-foreground" aria-hidden />
        <span className="text-base font-semibold">Arrastra tus fotos aquí</span>
        <span className="mt-1 text-sm text-muted-foreground">
          o haz clic para seleccionar varias imágenes
        </span>
        <span className="mt-3 text-xs text-muted-foreground">
          {total
            ? `${total} foto${total === 1 ? "" : "s"} seleccionada${total === 1 ? "" : "s"}`
            : "Ninguna foto seleccionada"}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(event) => addFiles(event.target.files)}
        />
      </label>

      <fieldset>
        <legend className="mb-2 text-sm text-muted-foreground">Distribución de la marca</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              value: "center" as Mode,
              title: "Centrada",
              detail: "Una sola marca grande en el centro, como hasta ahora.",
            },
            {
              value: "collage" as Mode,
              title: "Collage intercalado",
              detail: "10 marcas distribuidas en cinco filas alternadas.",
            },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => changeMode(option.value)}
              aria-pressed={mode === option.value}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                mode === option.value
                  ? "border-foreground/40 bg-foreground/10"
                  : "border-border bg-card hover:border-foreground/20"
              }`}
            >
              <span className="block text-sm font-semibold">{option.title}</span>
              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                {option.detail}
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="watermark-opacity" className="text-sm text-muted-foreground">
            Opacidad de la marca
          </label>
          <input
            id="watermark-opacity"
            type="range"
            min={1}
            max={40}
            step={1}
            value={opacity}
            onChange={(event) => setOpacity(Number(event.target.value))}
            className="mt-2 w-full accent-foreground"
          />
          <div className="mt-1 text-sm font-semibold">{opacity}%</div>
        </div>
        <div>
          <label htmlFor="watermark-width" className="text-sm text-muted-foreground">
            Tamaño del logo respecto al ancho de la foto
          </label>
          <input
            id="watermark-width"
            type="range"
            min={30}
            max={95}
            step={1}
            value={width}
            onChange={(event) => setWidth(Number(event.target.value))}
            className="mt-2 w-full accent-foreground"
          />
          <div className="mt-1 text-sm font-semibold">{width}%</div>
        </div>
      </div>

      <p className="rounded-xl border border-border bg-card p-3 text-xs leading-relaxed text-muted-foreground">
        {mode === "collage"
          ? "Modo collage: 10 marcas en filas intercaladas."
          : "Modo centrado: una sola marca grande en el centro."}{" "}
        Logo blanco completo con “ASESORÍA INMOBILIARIA” y <b>{opacity}% de opacidad</b>.
        Cada fotografía sale por separado dentro del ZIP.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={() => void process()}
          disabled={!total || busy}
          className="h-10 rounded-md border-0 bg-foreground/10 px-5 text-sm font-semibold text-foreground backdrop-blur-sm hover:bg-foreground/20"
        >
          {busy ? (
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
          ) : (
            <Download className="mr-2 size-4" aria-hidden />
          )}
          {busy ? "Procesando…" : "Aplicar marca de agua y descargar ZIP"}
        </Button>
        {busy && <ImageIcon className="size-4 animate-pulse text-muted-foreground" aria-hidden />}
      </div>

      {status && <p className="text-sm text-muted-foreground">{status}</p>}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
