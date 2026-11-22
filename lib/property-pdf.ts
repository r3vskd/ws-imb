"use client"

import type { Locale } from "@/lib/i18n"
import { dict, localizePropertyTitle } from "@/lib/i18n-dict"
import { displayArea, type Property } from "@/lib/properties"
import { featureLabel } from "@/lib/property-features"

const BLUE_DARK: [number, number, number] = [10, 51, 106]
const BLUE: [number, number, number] = [15, 79, 158]
const BLUE_MID: [number, number, number] = [47, 109, 181]
const BLUE_LIGHT: [number, number, number] = [234, 242, 255]
const WHITE: [number, number, number] = [255, 255, 255]

const PAGE_W = 210
const PAGE_H = 297
const MARGIN = 16
const CONTENT_W = PAGE_W - MARGIN * 2

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
}

/** Builds and downloads a blue/white technical data sheet for the property. */
export async function downloadPropertyPdf(property: Property, locale: Locale) {
  const { jsPDF } = await import("jspdf")
  const doc = new jsPDF({ unit: "mm", format: "a4" })

  const d = dict.propiedades.detail
  const title = localizePropertyTitle(property.title, locale)
  const operation =
    property.type === "Venta"
      ? dict.propiedades.typeVenta[locale]
      : dict.propiedades.typeRenta[locale]
  const category = dict.category[property.category]?.[locale] ?? property.category

  let y = 0

  const setFont = (style: "normal" | "bold", size: number) => {
    doc.setFont("helvetica", style)
    doc.setFontSize(size)
  }

  const drawHeader = (continuation = false) => {
    doc.setFillColor(...BLUE_DARK)
    if (!continuation) {
      doc.rect(0, 0, PAGE_W, 40, "F")
      doc.setFillColor(...BLUE)
      doc.rect(0, 40, PAGE_W, 2, "F")

      doc.setTextColor(...WHITE)
      setFont("bold", 17)
      doc.text(d.ficha[locale].toUpperCase(), MARGIN, 16)
      setFont("normal", 8.5)
      doc.text("WS Asesoría Inmobiliaria · Mérida, Yucatán", MARGIN, 22)

      setFont("bold", 12)
      const titleLines = doc.splitTextToSize(title, CONTENT_W) as string[]
      doc.text(titleLines.slice(0, 2), MARGIN, 30)
      y = 52
    } else {
      doc.rect(0, 0, PAGE_W, 14, "F")
      doc.setTextColor(...WHITE)
      setFont("bold", 8.5)
      doc.text(title, MARGIN, 9, { maxWidth: CONTENT_W })
      y = 24
    }
  }

  const addPage = () => {
    doc.addPage()
    drawHeader(true)
  }

  const ensure = (needed: number) => {
    if (y + needed > PAGE_H - 18) addPage()
  }

  const sectionTitle = (label: string) => {
    ensure(14)
    y += 3
    doc.setTextColor(...BLUE)
    setFont("bold", 10)
    doc.text(label.toUpperCase(), MARGIN, y)
    doc.setDrawColor(...BLUE)
    doc.setLineWidth(0.4)
    doc.line(MARGIN, y + 1.8, MARGIN + CONTENT_W, y + 1.8)
    y += 7
  }

  const rows = (items: Array<[string, string]>) => {
    const colW = CONTENT_W / 2 - 4
    for (let i = 0; i < items.length; i += 2) {
      const pair = items.slice(i, i + 2)
      const lineCounts = pair.map(
        ([, value]) => (doc.splitTextToSize(value, colW) as string[]).length,
      )
      const rowH = 8 + (Math.max(...lineCounts) - 1) * 4.2
      ensure(rowH)
      pair.forEach(([label, value], col) => {
        const x = MARGIN + col * (colW + 8)
        doc.setTextColor(...BLUE_MID)
        setFont("normal", 8)
        doc.text(label, x, y)
        doc.setTextColor(...BLUE_DARK)
        setFont("bold", 10)
        doc.text(doc.splitTextToSize(value, colW), x, y + 4.4)
      })
      y += rowH
    }
  }

  const paragraphs = (text: string) => {
    doc.setTextColor(...BLUE_DARK)
    setFont("normal", 9.5)
    const lines = doc.splitTextToSize(text, CONTENT_W) as string[]
    const lineHeight = 4.6
    for (const line of lines) {
      ensure(lineHeight + 1)
      doc.text(line, MARGIN, y)
      y += lineHeight
    }
  }

  drawHeader()

  // Badge + price
  doc.setFillColor(...BLUE_LIGHT)
  const badge = `${operation.toUpperCase()} · ${property.zone.toUpperCase()}`
  const badgeW = Math.min(doc.getTextWidth(badge) + 8, CONTENT_W)
  doc.roundedRect(MARGIN, y - 4, badgeW, 7, 1.5, 1.5, "F")
  doc.setTextColor(...BLUE)
  setFont("bold", 8)
  doc.text(badge, MARGIN + 4, y + 0.6, { maxWidth: badgeW - 8 })
  y += 12

  doc.setTextColor(...BLUE_DARK)
  setFont("bold", 20)
  doc.text(property.price, MARGIN, y)
  y += 10

  sectionTitle(d.datosGenerales[locale])
  rows([
    [d.operacion[locale], operation],
    [d.tipo[locale], category],
    [d.ubicacion[locale], property.zone],
    [d.precio[locale], property.price],
  ])

  sectionTitle(d.superficies[locale])
  const surfaces: Array<[string, string]> = [
    [d.construccion[locale], displayArea(property)],
  ]
  if (property.landArea) surfaces.push([d.terreno[locale], property.landArea])
  rows(surfaces)

  sectionTitle(d.distribucion[locale])
  const layout: Array<[string, string]> = []
  if (property.bedrooms > 0) layout.push([d.recamaras[locale], String(property.bedrooms)])
  if (property.bathrooms > 0) layout.push([d.banos[locale], String(property.bathrooms)])
  if (layout.length > 0) {
    rows(layout)
  } else {
    doc.setTextColor(...BLUE_MID)
    setFont("normal", 9)
    doc.text(d.noAplica[locale], MARGIN, y)
    y += 8
  }

  sectionTitle(d.amenidades[locale])
  if (property.highlights.length > 0) {
    const colW = CONTENT_W / 2 - 3
    const labels = property.highlights.map((id) => featureLabel(id, locale))
    for (let i = 0; i < labels.length; i += 2) {
      ensure(6)
      labels.slice(i, i + 2).forEach((label, col) => {
        const x = MARGIN + col * (colW + 6)
        doc.setTextColor(...BLUE)
        setFont("normal", 9)
        doc.text("•", x, y)
        doc.setTextColor(...BLUE_DARK)
        doc.text(doc.splitTextToSize(label, colW - 4), x + 3, y)
      })
      y += 5.4
    }
    y += 2
  } else {
    doc.setTextColor(...BLUE_MID)
    setFont("normal", 9)
    doc.text(d.sinAmenidades[locale], MARGIN, y)
    y += 8
  }

  sectionTitle(d.descripcion[locale])
  paragraphs(property.description?.trim() || d.sinDescripcion[locale])

  // Footer on every page
  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    doc.setDrawColor(...BLUE_MID)
    doc.setLineWidth(0.3)
    doc.line(MARGIN, PAGE_H - 12, PAGE_W - MARGIN, PAGE_H - 12)
    doc.setTextColor(...BLUE_MID)
    setFont("normal", 7.5)
    doc.text(
      "WS Asesoría Inmobiliaria · Mérida, Yucatán · 999 258 3858 / 999 228 4783",
      MARGIN,
      PAGE_H - 7.5,
    )
    doc.text(`${page} / ${pages}`, PAGE_W - MARGIN, PAGE_H - 7.5, { align: "right" })
  }

  doc.save(`Ficha-Tecnica-${slugify(title) || "Propiedad"}.pdf`)
}
