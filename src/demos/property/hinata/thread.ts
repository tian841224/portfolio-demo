import type { BufferGeometry } from 'three'

export const quiltGrid = { columns: 49, rows: 77, first: 23, span: 14 }
const step = 64 / quiltGrid.columns
const runnerCenter = (quiltGrid.first + quiltGrid.span * 0.5) * step - 2
const runnerRadius = quiltGrid.span * 0.5 * step

const ramp = (t: number) => Math.min(1, Math.max(0, t))

// The backed sheet and the runner share a broad baked light field. Resolve
// the smaller creases and hems as fixed vertex tints. The UV
// coordinate refers to the original cloth. Both beds face local -X.
export function thread(
  cloth: BufferGeometry,
  layer: 'quilt' | 'throw' | 'pillow' | 'turnback',
  width = 0,
  intensity = 1,
) {
  const { uv: tex, color, normal } = cloth.attributes
  // Keep one stitch at the same physical size along the long and short
  // edges. The source weave is 768 x 512 pixels.
  const density = layer === 'throw' ? 21 : 26
  const sx = ((layer === 'quilt' ? 64 : 19) * density) / 768
  const sy = ((width + 25) * density) / 512
  for (let i = 0; i < tex.count; i++) {
    const u = tex.getX(i)
    const v = 0.5 - tex.getY(i)
    const nx = -normal.getX(i),
      ny = normal.getY(i),
      nz = -normal.getZ(i)
    const lit = ramp(0.31 * nx + 0.63 * ny + 0.71 * nz)
    let k = 1
    if (layer === 'turnback') {
      k = 0.52 + 0.32 * lit
    } else if (layer === 'pillow') {
      tex.setXY(i, u * 2.45, (0.5 - v) * 2.1)
      // Soft light skimming the fabric gathered against the headboard.
      const edge = Math.abs(v) * 2
      k = (0.48 + 0.43 * lit) * (0.98 - 0.23 * edge ** 4)
    } else {
      tex.setXY(i, u * sx, (0.5 - v) * sy)
      const y = v * (width + 25)
      const skirt = ramp((Math.abs(y) - width * 0.5 + 8) / 10)
      if (layer === 'quilt') {
        const x = 64 * u - 2
        const foot = ramp((x - 44) / 12)
        const gathered = Math.max(skirt, foot)
        // Alternating valleys become closer together over the mattress edge.
        const ridge = Math.sin(y * 0.58 + Math.sin(x * 0.25 + y * 0.11) * 1.1 + 0.7)
        const wave = Math.cos(x * 0.84 + Math.sin(y * 0.17 + x * 0.28) * 2)
        const crease = Math.max(0, 0.55 * wave + 0.85 * ridge)
        const dip = Math.max(0, -0.55 * ridge + 0.62 * wave)
        const contact = Math.max(0, 1 - Math.abs(Math.abs(x - runnerCenter) - runnerRadius) / 2.6)
        const lip = ramp(1 - Math.abs(x - 7) / 3)
        k = (0.41 + 0.45 * lit) * (1 - (0.26 + 0.11 * gathered) * Math.min(1, crease) ** 3 - 0.16 * dip ** 3)
        k *= 1 - 0.41 * contact - 0.42 * lip
        k = 1 - (1 - k) * intensity
      } else {
        const border = Math.abs(u - 0.5) * 2
        const hem = ramp((border - 0.78) / 0.15)
        k = (0.53 + 0.39 * lit) * (1 - 0.28 * hem + 0.08 * Math.sin(y * 0.64 + u * 18))
      }
    }
    color.setXYZ(i, color.getX(i) * k, color.getY(i) * k, color.getZ(i) * k)
  }
}
