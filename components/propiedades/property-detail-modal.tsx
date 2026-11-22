"use client"

import * as React from "react"
import { ArrowRight, Bath, BedDouble, FileText, Home, MapPin, MessageCircle, Ruler } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { useLocale } from "@/lib/i18n"
import { dict, localizePropertyTitle } from "@/lib/i18n-dict"
import { displayArea, type Property } from "@/lib/properties"
import { featureLabel } from "@/lib/property-features"
import { downloadPropertyPdf } from "@/lib/property-pdf"
import { ENABLE_FICHA_TECNICA } from "@/lib/features"

interface PropertyDetailModalProps {
  property: Property | null
  onClose: () => void
  onWhatsApp: (property: Property) => void
}

function Spec({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType
  label: string
  value: string
}) {
  return (
    <div className="rounded-xl border border-border bg-foreground/5 p-3">
      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </div>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  )
}

export function PropertyDetailModal({ property, onClose, onWhatsApp }: PropertyDetailModalProps) {
  const { locale } = useLocale()
  const p = dict.propiedades
  const d = p.detail

  const image =
    property?.image ||
    (property?.type === "Venta" ? "/ventas-placeholder.jpg" : "/rentas-placeholder.jpg")

  return (
    <Dialog open={!!property} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        overlayClassName="bg-black/45 backdrop-blur-md"
        className="max-h-[92vh] max-w-3xl gap-0 overflow-y-auto rounded-2xl border-border p-0 [&>button]:right-3 [&>button]:top-3 [&>button]:rounded-full [&>button]:bg-black/50 [&>button]:p-2 [&>button]:text-white [&>button]:opacity-100 [&>button]:backdrop-blur-sm [&>button:hover]:bg-black/70"
      >
        {property && (
          <>
            <div className="relative shrink-0">
              <img
                src={image}
                alt={localizePropertyTitle(property.title, locale)}
                className="h-56 w-full object-cover sm:h-72"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">
                  <span>
                    {property.type === "Venta" ? p.typeVenta[locale] : p.typeRenta[locale]}
                  </span>
                  <span className="h-3 w-px bg-white/40" aria-hidden />
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" aria-hidden />
                    {property.zone}
                  </span>
                </div>
                <DialogTitle className="mt-1.5 text-xl font-bold leading-tight text-white sm:text-2xl">
                  {localizePropertyTitle(property.title, locale)}
                </DialogTitle>
                <p className="mt-1 text-lg font-bold text-white">{property.price}</p>
              </div>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              <div>
                <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {d.ficha[locale]}
                </h4>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {property.bedrooms > 0 && (
                    <Spec icon={BedDouble} label={d.recamaras[locale]} value={String(property.bedrooms)} />
                  )}
                  {property.bathrooms > 0 && (
                    <Spec icon={Bath} label={d.banos[locale]} value={String(property.bathrooms)} />
                  )}
                  <Spec icon={Home} label={d.construccion[locale]} value={displayArea(property)} />
                  {property.landArea && (
                    <Spec icon={Ruler} label={d.terreno[locale]} value={property.landArea} />
                  )}
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {d.descripcion[locale]}
                </h4>
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                  {property.description?.trim() || d.sinDescripcion[locale]}
                </p>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {d.amenidades[locale]}
                </h4>
                {property.highlights.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {property.highlights.map((id) => (
                      <span
                        key={id}
                        className="rounded-full border border-border bg-foreground/5 px-2.5 py-1 text-[11px] font-medium text-foreground/80"
                      >
                        {featureLabel(id, locale)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{d.sinAmenidades[locale]}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
                {ENABLE_FICHA_TECNICA && (
                  <Button
                    type="button"
                    onClick={() => void downloadPropertyPdf(property, locale)}
                    className="group h-9 w-fit rounded-md border-0 bg-foreground/10 px-4 text-xs font-semibold text-foreground backdrop-blur-sm hover:bg-foreground/20"
                  >
                    <FileText className="mr-2 size-4" aria-hidden />
                    {d.ficha[locale]}
                  </Button>
                )}
                <Button
                  onClick={() => onWhatsApp(property)}
                  className="group h-9 w-fit rounded-md border-0 bg-foreground/10 px-4 text-xs font-semibold text-foreground backdrop-blur-sm hover:bg-foreground/20"
                >
                  <MessageCircle className="mr-2 size-4" aria-hidden />
                  {p.consultar[locale]}
                  <ArrowRight className="ml-2 size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
