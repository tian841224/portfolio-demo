import { flat, outline, type Sheet } from './artwork'
import { mul } from './carton'
import { stocks, type Draft } from './studio'
import { hull, light, view, type Camera, type Surface } from './project'
type Context = CanvasRenderingContext2D
function coat(ctx: Context, surface: Surface, sheet: Sheet, v: Draft) {
  const { panel, normal, frame } = surface
  const { o, u: ux, v: uy } = frame
  const inside = normal[2] < 0
  const n = inside ? mul(normal, -1) : normal
  const l = light(n)
  const { canvas, x, y, width, height } = sheet
  ctx.save()
  ctx.transform(ux[0], ux[1], uy[0], uy[1], o[0], o[1])
  outline(ctx, panel.shape)
  ctx.clip()
  if (inside) {
    ctx.fillStyle = stocks[v.paper].inner
    ctx.fillRect(x, y, width, height)
  } else ctx.drawImage(canvas, x, y, width, height)
  ctx.fillStyle = 'rgba(28,19,10,' + Math.min(0.51, (inside ? 0.22 : 0.026) + 0.32 * (1 - l) ** 1.5) + ')'
  ctx.fillRect(x, y, width, height)
  // Gloss follows the angle to the key light while a softbox reflection
  // travels over the stock as the customer rotates the sample.
  const sheen = v.paper === 2 ? 0.55 : v.paper === 1 ? 0.1 : 0.18
  const center = (0.68 + n[0] * 0.6) * v.w + Math.min(...panel.shape.map((p) => p[0]))
  const band = ctx.createLinearGradient(center - v.w * 0.69, 0, center + v.w * 0.53, v.h * 0.26)
  const strength = Math.max(0, 1 - 2.5 * Math.abs(n[0] + 0.32) - 1.15 * Math.abs(n[1] + 0.05)) * sheen
  band.addColorStop(0, '#fff0')
  band.addColorStop(0.39, 'rgba(255,255,252,' + strength * 0.5 + ')')
  band.addColorStop(0.52, 'rgba(255,255,252,' + strength + ')')
  band.addColorStop(0.91, '#fff0')
  ctx.fillStyle = band
  ctx.fillRect(x, y, width, height)
  const edge = ctx.createLinearGradient(0, y, 0, y + height)
  edge.addColorStop(0, '#fff9f029')
  edge.addColorStop(1, '#2b180d14')
  ctx.fillStyle = edge
  ctx.fillRect(x, y, width, height)
  // Hairline inner bevel and folded board edge.
  ctx.lineJoin = 'round'
  ctx.strokeStyle = 'rgba(35,23,14,.28)'
  ctx.lineWidth = 0.71
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255,249,231,.52)'
  ctx.lineWidth = 0.31
  ctx.stroke()
  ctx.restore()
}
export function paint(
  ctx: Context,
  width: number,
  height: number,
  sheet: Sheet,
  v: Draft,
  fold: number,
  cam: Camera,
  plan: boolean,
  guides: boolean,
) {
  ctx.save()
  ctx.clearRect(0, 0, width, height)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  if (plan) {
    const scale = 0.9 * Math.min(width / sheet.width, height / sheet.height)
    ctx.translate(width * 0.5, height * 0.5)
    ctx.scale(scale, scale)
    ctx.translate(-sheet.width / 2 - sheet.x, -sheet.height / 2 - sheet.y)
    flat(ctx, sheet, v, guides)
  } else {
    const { tx, ty, scale, surfaces, shade, contact, span, y1 } = view(v, fold, cam, width, height)
    ctx.translate(tx, ty)
    ctx.scale(scale, scale)
    if (shade.length) {
      const path = hull(shade)
      ctx.save()
      // Blur is screen-space while the projection and contact edge are measured
      // in millimetres, so a small box and a tall one cast different shadows.
      const pixelScale = ctx.getTransform().a
      for (const [amount, alpha] of [
        [6, 0.13],
        [2.1, 0.105],
        [0.75, 0.055],
      ]) {
        ctx.filter = 'blur(' + Math.max(1, pixelScale * amount) + 'px)'
        ctx.fillStyle = 'rgba(65,45,28,' + alpha + ')'
        outline(ctx, path)
        ctx.fill()
      }
      if (contact.length > 2) {
        ctx.filter = 'blur(' + Math.max(1, pixelScale * 1.23) + 'px)'
        ctx.fillStyle = 'rgba(39,24,11,.5)'
        outline(ctx, hull(contact))
        ctx.fill()
      }
      ctx.restore()
    } else if (cam.pitch < 15) {
      ctx.save()
      const focus = (width * 0.5 - tx) / scale
      ctx.translate(focus, y1 + 2)
      ctx.scale(span * 0.57, 8)
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      grad.addColorStop(0, 'rgba(35,29,22,' + Math.max(0.04, 0.21 - cam.pitch * 0.011) + ')')
      grad.addColorStop(1, '#16161600')
      ctx.fillStyle = grad
      ctx.fillRect(-1, -1, 2, 2)
      ctx.restore()
    }
    for (const face of surfaces) coat(ctx, face, sheet, v)
  }
  ctx.restore()
}
