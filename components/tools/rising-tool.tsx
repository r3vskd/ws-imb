"use client"

import * as React from "react"
import { Download, FileText, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { downloadBlob, logoAsset } from "@/lib/tools-client"
import {
  FICHA_AMENITIES,
  FICHA_FIELDS,
  FICHA_SECTIONS,
  FICHA_TEXT_BLOCKS,
  type FichaValues,
} from "@/lib/tools-ficha"
import { buildFichaPdf } from "@/lib/tools-pdf"

const FIELD_LABELS = new Map(FICHA_FIELDS.map((field) => [field.key, field.label]))

export function RisingTool() {
  const [values, setValues] = React.useState<FichaValues>(() =>
    Object.fromEntries(
      FICHA_SECTIONS.flatMap((section) => section.keys).map((key) => [key, ""]),
    ),
  )
  const [amenities, setAmenities] = React.useState<string[]>([])
  const [busy, setBusy] = React.useState<"filled" | "blank" | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const update = (key: string, value: string) => {
    setValues((current) => ({ ...current, [key]: value }))
  }

  const toggleAmenity = (name: string) => {
    setAmenities((current) =>
      current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
    )
  }

  const generate = async (blank: boolean) => {
    if (busy) return
    setBusy(blank ? "blank" : "filled")
    setError(null)
    try {
      const logo = await logoAsset()
      const blob = await buildFichaPdf({
        values,
        amenities,
        blank,
        logo,
      })
      downloadBlob(
        blob,
        blank ? "plantilla_inmueble_vacia.pdf" : "ficha_inmueble.pdf",
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo generar el PDF.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-6">
      <p className="rounded-xl border border-border bg-card p-3 text-xs leading-relaxed text-muted-foreground">
        Genera la ficha del inmueble en PDF (A4). La plantilla vacía sirve para rellenar a
        mano; el PDF rellenado usa los datos del formulario.
      </p>

      {FICHA_SECTIONS.map((section) => (
        <fieldset key={section.title} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <legend className="px-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {section.title}
          </legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {section.keys.map((key) => {
              const label = FIELD_LABELS.get(key) ?? key
              return (
                <div key={key} className="space-y-1">
                  <label htmlFor={`ficha-${key}`} className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {label}
                  </label>
                  <Input
                    id={`ficha-${key}`}
                    value={values[key] ?? ""}
                    onChange={(event) => update(key, event.target.value)}
                    className="h-9"
                  />
                </div>
              )
            })}
          </div>
        </fieldset>
      ))}

      <fieldset className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <legend className="px-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Amenities
        </legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 md:grid-cols-3">
          {FICHA_AMENITIES.map((name) => (
            <label key={name} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={amenities.includes(name)}
                onChange={() => toggleAmenity(name)}
                className="size-4 accent-foreground"
              />
              {name}
            </label>
          ))}
        </div>
      </fieldset>

      {FICHA_TEXT_BLOCKS.map((block) => (
        <div key={block.key} className="space-y-1">
          <label htmlFor={`ficha-${block.key}`} className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {block.label}
          </label>
          <textarea
            id={`ficha-${block.key}`}
            value={values[block.key] ?? ""}
            onChange={(event) => update(block.key, event.target.value)}
            rows={4}
            className="w-full resize-y rounded-md border border-border bg-card p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
          />
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={() => void generate(false)}
          disabled={busy !== null}
          className="h-10 rounded-md border-0 bg-foreground/10 px-5 text-sm font-semibold text-foreground backdrop-blur-sm hover:bg-foreground/20"
        >
          {busy === "filled" ? (
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
          ) : (
            <FileText className="mr-2 size-4" aria-hidden />
          )}
          Generar PDF rellenado
        </Button>
        <Button
          type="button"
          onClick={() => void generate(true)}
          disabled={busy !== null}
          className="h-10 rounded-md border-0 bg-foreground/10 px-5 text-sm font-semibold text-foreground backdrop-blur-sm hover:bg-foreground/20"
        >
          {busy === "blank" ? (
            <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
          ) : (
            <Download className="mr-2 size-4" aria-hidden />
          )}
          Descargar plantilla vacía
        </Button>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
