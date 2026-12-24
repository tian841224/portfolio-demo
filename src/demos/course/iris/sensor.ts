import { defocus, exposure, evening, type Settings } from './optics'

// Each exposure composites a fixed distant plate, a bamboo spindle and
// a freely turning wheel. Integrate the rotor over the shutter interval.
function wheelAt(rotor: HTMLImageElement, shutter: number, size: number) {
  const rotation = (2 * Math.PI * 2.5) / shutter
  const wheel = document.createElement('canvas')
  const span = Math.ceil(size * 1.12)
  wheel.width = wheel.height = span
  const layer = wheel.getContext('2d')!
  layer.translate(span / 2, span / 2)
  layer.globalCompositeOperation = 'lighter'
  const samples = Math.min(85, Math.max(2, Math.round((rotation * size) / 3)))
  layer.globalAlpha = 1 / samples
  for (let i = 0; i < samples; i++) {
    layer.save()
    layer.rotate(-0.36 + rotation * (i / (samples - 1) - 0.5))
    layer.drawImage(rotor, -size * 0.494, -size * 0.52, size, size)
    layer.restore()
  }
  return wheel
}

// Mirror the outer pixels beyond the sensor so defocusing a corner does
// not change the framing or introduce a dark border under wide apertures.
function plate(background: HTMLImageElement, width: number, height: number, margin: number) {
  const padded = document.createElement('canvas')
  padded.width = width + 2 * margin
  padded.height = height + 2 * margin
  const ctx = padded.getContext('2d')!
  ctx.translate(margin, margin)
  for (const dx of [-1, 0, 1])
    for (const dy of [-1, 0, 1]) {
      ctx.save()
      ctx.translate(dx === 1 ? width * 2 : 0, dy === 1 ? height * 2 : 0)
      ctx.scale(dx ? -1 : 1, dy ? -1 : 1)
      ctx.drawImage(background, 0, 0, width, height)
      ctx.restore()
    }
  return padded
}

export function camera(
  canvas: HTMLCanvasElement,
  background: HTMLImageElement,
  rotor: HTMLImageElement,
  lesson = 0,
) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  const width = canvas.width,
    height = canvas.height
  const night = evening(lesson)
  const x = width * (night ? 0.26 : 0.307),
    y = height * 0.464
  const margin = Math.ceil(defocus({ near: true, aperture: 2, iso: 100, shutter: 250 }, width) * 3)
  const sky = plate(background, width, height, margin)
  const cache = new Map<number, HTMLCanvasElement>()
  return function expose(s: Settings) {
    const blur = defocus(s, width, lesson)
    ctx.save()
    if (s.near) ctx.filter = 'blur(' + blur + 'px)'
    ctx.drawImage(sky, -margin, -margin)
    ctx.restore()
    ctx.save()
    if (!s.near) ctx.filter = 'blur(' + blur + 'px)'
    if (night) {
      const h = height * 0.849
      const w = (rotor.naturalWidth / rotor.naturalHeight) * h
      ctx.drawImage(rotor, x - w * 0.5, -height * 0.04, w, h)
    } else {
      const wheel = cache.get(s.shutter) ?? wheelAt(rotor, s.shutter, height * 0.638)
      cache.set(s.shutter, wheel)
      const span = wheel.width
      const pole = ctx.createLinearGradient(x - width / 108, 0, x + width / 108, 0)
      pole.addColorStop(0, '#9b7247')
      pole.addColorStop(0.2, '#f3d6a8')
      pole.addColorStop(0.6, '#ab7345')
      pole.addColorStop(1, '#543b2a')
      ctx.fillStyle = pole
      ctx.fillRect(x - width / 108, y, width / 54, height)
      ctx.drawImage(wheel, x - span / 2, y - span / 2)
    }
    ctx.restore()

    // Relative exposure in linear light, simplified sRGB transfer and a
    // seeded estimate of luminance/chroma noise for stable comparisons.
    const image = ctx.getImageData(0, 0, width, height)
    const pixels = image.data
    const gain = 2 ** (exposure(s, lesson) / 2.2)
    const noise = Math.sqrt(s.iso / 100) * 3.4
    const histogram = new Uint32Array(64)
    let seed = 197
    for (let i = 0; i < pixels.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const grain = (((seed & 255) + ((seed >> 8) & 255) - 255) / 128) * noise
      const tint = (((seed >>> 24) - 128) / 512) * noise
      pixels[i] = pixels[i] * gain + grain + tint
      pixels[i + 1] = pixels[i + 1] * gain + grain
      pixels[i + 2] = pixels[i + 2] * gain + grain - tint
      const luminance = (pixels[i] * 54 + pixels[i + 1] * 183 + pixels[i + 2] * 19) >> 10
      histogram[luminance]++
    }
    ctx.putImageData(image, 0, 0)
    return histogram
  }
}
