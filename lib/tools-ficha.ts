export type FieldFormat = "text" | "money" | "area" | "number"

export type FieldDef = { key: string; label: string; format: FieldFormat }

export const FICHA_FIELDS: FieldDef[] = [
  { key: "referencia", label: "Referencia", format: "text" },
  { key: "tipo", label: "Tipo de inmueble", format: "text" },
  { key: "operacion", label: "Operación", format: "text" },
  { key: "precio", label: "Precio", format: "money" },
  { key: "estado", label: "Estado", format: "text" },
  { key: "antiguedad", label: "Antigüedad", format: "text" },
  { key: "direccion", label: "Dirección", format: "text" },
  { key: "zona", label: "Zona / Barrio", format: "text" },
  { key: "ciudad", label: "Ciudad", format: "text" },
  { key: "cp", label: "Código postal", format: "text" },
  { key: "sup_construida", label: "Sup. construida", format: "area" },
  { key: "sup_util", label: "Sup. útil", format: "area" },
  { key: "terraza", label: "Terraza", format: "area" },
  { key: "jardin", label: "Jardín", format: "area" },
  { key: "parcela", label: "Parcela", format: "area" },
  { key: "planta", label: "Planta", format: "text" },
  { key: "orientacion", label: "Orientación", format: "text" },
  { key: "dormitorios", label: "Dormitorios", format: "number" },
  { key: "banos", label: "Baños", format: "number" },
  { key: "aseos", label: "Aseos", format: "number" },
  { key: "salones", label: "Salones", format: "number" },
  { key: "cocina", label: "Cocina", format: "text" },
  { key: "garaje", label: "Plaza de garaje", format: "text" },
  { key: "trastero", label: "Trastero", format: "text" },
]

export const FICHA_SECTIONS: { title: string; keys: string[] }[] = [
  {
    title: "Datos generales",
    keys: ["referencia", "tipo", "operacion", "precio", "estado", "antiguedad"],
  },
  { title: "Ubicación", keys: ["direccion", "zona", "ciudad", "cp"] },
  {
    title: "Superficies y medidas",
    keys: ["sup_construida", "sup_util", "terraza", "jardin", "parcela"],
  },
  {
    title: "Distribución y estancia",
    keys: [
      "dormitorios",
      "banos",
      "aseos",
      "salones",
      "planta",
      "orientacion",
      "cocina",
      "garaje",
      "trastero",
    ],
  },
]

export const FICHA_AMENITIES = [
  "Ascensor",
  "Piscina",
  "Jardín",
  "Terraza",
  "Balcón",
  "Aire acondicionado",
  "Calefacción",
  "Armarios empotrados",
  "Amueblado",
  "Electrodomésticos",
  "Puerta blindada",
  "Alarma",
  "Domótica",
  "Vistas al mar",
  "Barbacoa",
  "Gimnasio",
  "Portero",
  "Trastero",
]

export const FICHA_TEXT_BLOCKS = [
  { key: "description", label: "Descripción del inmueble" },
  { key: "notes", label: "Observaciones / Extras" },
]

export type FichaValues = Record<string, string>

const moneyFormatter = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 })

export function formatValue(raw: string | undefined, format: FieldFormat): string {
  const value = (raw ?? "").trim()
  if (!value) return ""

  if (format === "money") {
    const normalized = Number(value.replace(/\./g, "").replace(",", "."))
    return Number.isFinite(normalized) ? `${moneyFormatter.format(normalized)} €` : value
  }

  if (format === "area") {
    const normalized = Number(value.replace(",", "."))
    return Number.isFinite(normalized) ? `${Number(normalized.toFixed(2))} m²` : value
  }

  return value
}
