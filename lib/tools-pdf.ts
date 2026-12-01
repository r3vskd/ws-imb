"use client"

import {
  FICHA_AMENITIES,
  FICHA_FIELDS,
  FICHA_SECTIONS,
  FICHA_TEXT_BLOCKS,
  formatValue,
  type FichaValues,
} from "@/lib/tools-ficha"

const PAGE_W = 210
const PAGE_H = 297
const MX = 18
const CONTENT_W = PAGE_W - MX * 2
const BAND_H = 26
const CONTENT_TOP = 38
const CONTENT_BOTTOM = 18

const ACCENT: [number, number, number] = [43, 120, 255]
const INK: [number, number, number] = [17, 26, 45]
const MUTED: [number, number, number] = [91, 107, 133]
const LINE: [number, number, number] = [200, 210, 224]
const BAND: [number, number, number] = [11, 18, 32]
const WHITE: [number, number, number] = [255, 255, 255]

const FIELD_META = new Map(FICHA_FIELDS.map((field) => [field.key, field]))

type Logo = { dataUrl: string; width: number; height: number }

export type FichaPdfInput = {
  values: FichaValues
  amenities: string[]
  blank?: boolean
  logo?: Logo | null
}

export async function buildFichaPdf({
  values,
  amenities,
  blank = false,
  logo = null,
}: FichaPdfInput): Promise<Blob> {
  const { jsPDF } = await import("jspdf")
  const doc = new jsPDF({ unit: "mm", format: "a4" })
  let y = CONTENT_TOP

  const ensure = (height: number) => {
    if (y + height > PAGE_H - CONTENT_BOTTOM - 6) {
      doc.addPage()
      y = CONTENT_TOP
    }
  }

  const sectionBar = (title: string) => {
    ensure(12)
    doc.setFillColor(...ACCENT)
    doc.rect(MX, y, CONTENT_W, 8, "F")
    doc.setTextColor(...WHITE)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10.5)
    doc.text(title, MX + 4, y + 5.4)
    y += 11
  }

  const fieldGrid = (keys: string[]) => {
    const labelW = 34
    const valueW = 53
    const rows: string[][] = []
    for (let i = 0; i < keys.length; i += 2) rows.push(keys.slice(i, i + 2))

    rows.forEach((pair) => {
      const prepared = pair.map((key, column) => {
        const meta = FIELD_META.get(key)
        const value = blank || !meta ? "" : formatValue(values[key], meta.format)
        doc.setFont("helvetica", "normal")
        doc.setFontSize(10.5)
        const lines = value ? (doc.splitTextToSize(value, valueW - 4) as string[]) : []
        return { meta, value, lines, column }
      })

      const rowHeight = Math.max(
        11,
        ...prepared.map((item) => 11 + Math.max(0, item.lines.length - 1) * 4.4),
      )
      ensure(rowHeight)

      prepared.forEach(({ meta, value, lines, column }) => {
        if (!meta) return
        const x = MX + column * (labelW + valueW)
        doc.setTextColor(...MUTED)
        doc.setFont("helvetica", "bold")
        doc.setFontSize(7.5)
        doc.text(meta.label.toUpperCase(), x, y + 3)
        if (value) {
          doc.setTextColor(...INK)
          doc.setFont("helvetica", "normal")
          doc.setFontSize(10.5)
          doc.text(lines, x, y + 7.5)
        } else if (blank) {
          doc.setDrawColor(...LINE)
          doc.setLineWidth(0.3)
          doc.line(x, y + 9.5, x + valueW - 2, y + 9.5)
        }
      })

      y += rowHeight
    })
  }

  const amenitiesGrid = (selected: string[]) => {
    const columns = 3
    const columnW = CONTENT_W / columns
    const boxW = 4.5
    const groups: string[][] = []
    for (let i = 0; i < FICHA_AMENITIES.length; i += columns) {
      groups.push(FICHA_AMENITIES.slice(i, i + columns))
    }
    groups.forEach((group) => {
      ensure(8)
      group.forEach((name, column) => {
        const x = MX + column * columnW
        const isOn = selected.includes(name)
        if (isOn) {
          doc.setFillColor(...ACCENT)
          doc.rect(x, y - 0.5, boxW, boxW, "F")
        } else {
          doc.setDrawColor(...MUTED)
          doc.setLineWidth(0.3)
          doc.rect(x, y - 0.5, boxW, boxW, "S")
        }
        doc.setTextColor(...INK)
        doc.setFont("helvetica", "normal")
        doc.setFontSize(9.5)
        doc.text(name, x + boxW + 2, y + 2.4, { maxWidth: columnW - boxW - 5 })
      })
      y += 8
    })
  }

  const textBox = (text: string) => {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    const lines = text ? (doc.splitTextToSize(text, CONTENT_W - 10) as string[]) : []
    const height = Math.max(24, lines.length * 5 + 10)
    ensure(height + 2)
    doc.setDrawColor(...LINE)
    doc.setLineWidth(0.3)
    doc.rect(MX, y, CONTENT_W, height, "S")
    if (text) {
      doc.setTextColor(...INK)
      doc.text(lines, MX + 5, y + 7)
    }
    y += height + 2
  }

  FICHA_SECTIONS.forEach((section) => {
    sectionBar(section.title)
    fieldGrid(section.keys)
    y += 4
  })

  sectionBar("Amenities")
  amenitiesGrid(blank ? [] : amenities)
  y += 4

  FICHA_TEXT_BLOCKS.forEach((block) => {
    sectionBar(block.label)
    textBox(blank ? "" : (values[block.key] ?? ""))
    y += 3
  })

  // Frame (top band + footer) on every page
  const total = doc.getNumberOfPages()
  const date = new Date().toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })

  for (let page = 1; page <= total; page += 1) {
    doc.setPage(page)
    doc.setFillColor(...BAND)
    doc.rect(0, 0, PAGE_W, BAND_H, "F")

    if (logo) {
      const logoH = 13
      const logoW = (logoH * logo.width) / logo.height
      doc.addImage(logo.dataUrl, "PNG", MX, (BAND_H - logoH) / 2, logoW, logoH)
    }

    doc.setTextColor(...WHITE)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(15)
    doc.text("FICHA DE INMUEBLE", PAGE_W - MX, 13, { align: "right" })
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8.5)
    doc.setTextColor(169, 181, 199)
    doc.text("WS · Asesoría Inmobiliaria", PAGE_W - MX, 18.5, { align: "right" })

    doc.setDrawColor(...LINE)
    doc.setLineWidth(0.3)
    doc.line(MX, PAGE_H - CONTENT_BOTTOM + 4, PAGE_W - MX, PAGE_H - CONTENT_BOTTOM + 4)
    doc.setTextColor(...MUTED)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.text(date, MX, PAGE_H - CONTENT_BOTTOM + 9)
    doc.text(`Página ${page}`, PAGE_W - MX, PAGE_H - CONTENT_BOTTOM + 9, { align: "right" })
  }

  return doc.output("blob")
}
