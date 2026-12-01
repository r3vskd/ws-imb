"use client"

export function fileExtension(name: string) {
  const match = /\.([a-z0-9]+)$/i.exec(name)
  return match ? match[1].toLowerCase() : ""
}

export function fileStem(name: string) {
  return name.replace(/\.[^.]+$/, "")
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = "anonymous"
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("No se pudo cargar la imagen."))
    image.src = url
  })
}

export async function loadImageFromFile(file: File) {
  const url = URL.createObjectURL(file)
  try {
    return await loadImageFromUrl(url)
  } finally {
    URL.revokeObjectURL(url)
  }
}

let whiteLogoPromise: Promise<HTMLCanvasElement> | null = null

/** Loads the WS logo and tints it solid white, keeping its alpha channel. */
export function whiteLogo() {
  if (!whiteLogoPromise) {
    whiteLogoPromise = (async () => {
      const image = await loadImageFromUrl("/ws-logo.png")
      const canvas = document.createElement("canvas")
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const ctx = canvas.getContext("2d")
      if (!ctx) throw new Error("Canvas no disponible.")
      ctx.drawImage(image, 0, 0)
      ctx.globalCompositeOperation = "source-in"
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      return canvas
    })()
  }
  return whiteLogoPromise
}

let blueLogoPromise: Promise<HTMLCanvasElement> | null = null

/** Loads the WS logo and tints it with the WS brand blue. */
export function blueLogo() {
  if (!blueLogoPromise) {
    blueLogoPromise = (async () => {
      const image = await loadImageFromUrl("/ws-logo.png")
      const canvas = document.createElement("canvas")
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const ctx = canvas.getContext("2d")
      if (!ctx) throw new Error("Canvas no disponible.")
      ctx.drawImage(image, 0, 0)
      ctx.globalCompositeOperation = "source-in"
      ctx.fillStyle = "#2b78ff"
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      return canvas
    })()
  }
  return blueLogoPromise
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No se pudo generar la imagen."))),
      type,
      quality,
    )
  })
}

let logoAssetPromise: Promise<{ dataUrl: string; width: number; height: number }> | null = null

/** Original WS logo as a data URL plus its natural size (for PDF embedding). */
export function logoAsset() {
  if (!logoAssetPromise) {
    logoAssetPromise = (async () => {
      const image = await loadImageFromUrl("/ws-logo.png")
      // Downscale: embedding the 2471px source could produce ~9 MB PDFs.
      const targetHeight = 120
      const targetWidth = Math.max(
        1,
        Math.round((image.naturalWidth * targetHeight) / image.naturalHeight),
      )
      const canvas = document.createElement("canvas")
      canvas.width = targetWidth
      canvas.height = targetHeight
      const ctx = canvas.getContext("2d")
      if (!ctx) throw new Error("Canvas no disponible.")
      ctx.drawImage(image, 0, 0, targetWidth, targetHeight)
      return {
        dataUrl: canvas.toDataURL("image/png"),
        width: canvas.width,
        height: canvas.height,
      }
    })()
  }
  return logoAssetPromise
}
