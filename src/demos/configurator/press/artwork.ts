import { bleed, carton, glue, safe, segments, trim, type Point } from './carton'
import { art, check, stocks, variants, type Draft } from './studio'
import citrus from './citrus.webp'
import peach from './peach.webp'
import lime from './lime.webp'
export const photographs = [citrus, peach, lime]
type Context = CanvasRenderingContext2D
export function outline(ctx: Context, points: Point[], close = true) {
  ctx.beginPath()
  points.forEach(([x, y], i) => {
    if (!i) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  if (close) ctx.closePath()
}
function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = Math.ceil(w)
  c.height = Math.ceil(h)
  return c
}
// Handlaid, non-repeating highlights are not baked into the artwork. This
// tile is used only by the on-screen stock simulation.
export function fibers(index: number) {
  const c = canvas(240, 240)
  const ctx = c.getContext('2d')!
  let seed = 87
  function unit() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const d = ctx.createImageData(240, 240)
  const amount = [24, 55, 16][index]
  for (let i = 0; i < d.data.length; i += 4) {
    const light = unit() > 0.45
    d.data[i] = light ? 255 : 63
    d.data[i + 1] = light ? 250 : 49
    d.data[i + 2] = light ? 228 : 24
    d.data[i + 3] = amount * unit()
  }
  ctx.putImageData(d, 0, 0)
  if (index !== 2)
    for (let i = 0; i < 320; i++) {
      const x = unit() * 240,
        y = unit() * 240
      ctx.strokeStyle = index === 1 ? '#7b491539' : '#815a2919'
      ctx.lineWidth = unit() * 0.9
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + 2 + unit() * 7, y + unit() * 9 - 4.5)
      ctx.stroke()
    }
  return c
}
function mono(photo: HTMLImageElement) {
  const c = canvas(photo.naturalWidth, photo.naturalHeight)
  const ctx = c.getContext('2d')!
  ctx.drawImage(photo, 0, 0)
  const img = ctx.getImageData(0, 0, c.width, c.height)
  const p = img.data
  for (let i = 0; i < p.length; i += 4) {
    const y = (p[i] * 0.28 + p[i + 1] * 0.62 + p[i + 2] * 0.1) / 255
    p[i] = 13
    p[i + 1] = 65
    p[i + 2] = 49
    p[i + 3] *= Math.min(1, 1.1 - 0.96 * y)
  }
  ctx.putImageData(img, 0, 0)
  return c
}
export type Sheet = ReturnType<typeof atlas>
export function atlas(v: Draft, photo: HTMLImageElement, res = 5) {
  const t = trim(v),
    { w, h, d } = v
  const width = t.w + 2 * bleed,
    height = t.h + 2 * bleed,
    x = t.x - bleed,
    y = t.y - bleed
  const c = canvas(width * res, height * res)
  const ctx = c.getContext('2d')!
  ctx.scale(res, res)
  ctx.translate(-x, -y)
  const spot = !!v.process
  const variant = variants[v.fruit]
  const dark = spot ? '#0d4131' : variant.deep
  const color = spot ? dark : variant.base
  const light = '#fffefa'
  const pic = spot ? mono(photo) : photo
  const panels = carton(v, 0)
  const isBrandSide = (id: string) => ['top', 'right', 'bottom'].includes(id)
  // Extend printing beneath the die edge. The second pass clips the final
  // panel-specific art to its own face. The side seam has an ink-free tab.
  ctx.lineJoin = 'round'
  for (const p of panels) {
    ctx.fillStyle = ctx.strokeStyle = isBrandSide(p.id) ? color : light
    ctx.lineWidth = 2 * bleed
    outline(ctx, p.shape)
    ctx.stroke()
    ctx.fill()
  }
  function text(
    value: string,
    x: number,
    y: number,
    size: number,
    max: number,
    ink = dark,
    book = false,
    bold = true,
    maxHeight = size,
  ) {
    ctx.save()
    ctx.fillStyle = ink
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const font = book ? 'Georgia,"Times New Roman",serif' : 'Arial,"Noto Sans TC",sans-serif'
    ctx.font = (bold ? '700 ' : '500 ') + size + 'px ' + font
    const m = ctx.measureText(value)
    // Center the actual ink extent (not a Latin font's baseline), including CJK.
    const offset = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * 0.5
    // Restrict the ink itself, including descenders on Latin brands and the
    // full height of CJK glyphs. Keep unusually long names proportional.
    const inkWidth = Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight, 1)
    const inkHeight = Math.max(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, 1)
    const scale = Math.min(1, maxHeight / inkHeight, max / (inkWidth * 0.83))
    ctx.translate(x, y)
    ctx.scale(Math.min(scale, max / inkWidth), scale)
    ctx.fillText(value, 0, offset)
    ctx.restore()
  }
  function line(x1: number, y1: number, x2: number, y2: number, ink = dark) {
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.lineWidth = 0.25
    ctx.strokeStyle = ink
    ctx.stroke()
  }
  function front() {
    const r = art(v)
    text('SINGLE ORIGIN    /    TAIWAN', w * 0.5, h * 0.068, Math.min(w * 0.038, 3.15), w - 12)
    text(v.brand.trim(), w * 0.5, h * 0.19, Math.min(w * 0.393, h * 0.26), w - 12, dark, true, true, h * 0.19)
    ctx.drawImage(pic, r.x, r.y, r.w, r.h)
    text(v.name.trim(), w * 0.5, h * 0.769, h * 0.062, w - 14, dark, true)
    text(variant.en, w * 0.5, h * 0.831, Math.min(h * 0.028, 3.7), w - 12)
    text('12 TEA BAGS     /     36 g', w * 0.5, h * 0.941, 3.25, w - 13, spot ? light : dark)
  }
  function right() {
    const ink = spot ? light : dark
    text('LOT', d / 2, h * 0.12, 3.4, d - 12, ink)
    text('0' + (v.fruit + 1), d / 2, h * 0.26, d * 0.58, d - 10, ink, true, false, h * 0.216)
    line(6, h * 0.39, d - 6, h * 0.39, ink)
    const label = ['橙 香', '蜜 桃', '青 檸'][v.fruit].split(' ')
    label.forEach((a, i) => text(a, d / 2, h * (0.505 + i * 0.118), h * 0.082, d - 10, ink, true))
    text('台 灣 茶', d / 2, h * 0.8, 3.65, d - 11, ink)
    text('F R U I T    T E A', d / 2, h * 0.94, 3.1, d - 10, ink)
  }
  function back() {
    text(v.brand.trim(), w / 2, h * 0.125, h * 0.09, w - 12, dark, true)
    line(7, h * 0.215, w - 7, h * 0.215)
    text(v.name.trim(), w / 2, h * 0.298, h * 0.043, w - 15)
    const stories = [
      ['香橙果皮調和烏龍茶葉', '溫潤果香，尾韻微甜。'],
      ['蜜桃香氣融入紅茶', '柔和醇厚，圓潤回甘。'],
      ['青檸搭配四季春茶葉', '清爽明亮，微帶花香。'],
    ]
    const body = [...stories[v.fruit], '', '產地　台灣', '淨重　3 公克 × 12 入', '請置於乾燥陰涼處']
    body.forEach((v, i) =>
      text(v, w / 2, h * (0.389 + i * 0.055), Math.min(4, h * 0.027), w - 12, dark, false, false),
    )
    line(7, h * 0.745, w - 7, h * 0.745)
    text('包 裝 設 計 樣 稿', w / 2, h * 0.81, 3.2, w - 12)
    text('PRESS   /   SAMPLE', w / 2, h * 0.94, 3.1, w - 12, spot ? light : dark)
  }
  function left() {
    text('BREW', d / 2, h * 0.102, 4.4, d - 12)
    const steps = [
      ['01', '取一包茶'],
      ['02', '加入熱水'],
      ['03', '靜置三分鐘'],
    ]
    steps.forEach(([a, b], i) => {
      const top = h * (0.17 + i * 0.218)
      line(7, top, d - 7, top)
      text(a, d / 2, top + h * 0.079, Math.min(10, d * 0.22), d - 12, dark, true, false)
      text(b, d / 2, top + h * 0.161, 3.4, d - 10)
    })
    text('FORMOSA', d / 2, h * 0.94, 3.15, d - 10, spot ? light : dark)
  }
  for (const p of panels) {
    ctx.save()
    outline(ctx, p.shape)
    ctx.clip()
    ctx.fillStyle = isBrandSide(p.id) ? color : light
    ctx.fillRect(x, y, width, height)
    if (['front', 'left', 'back'].includes(p.id)) {
      ctx.fillStyle = color
      ctx.fillRect(0, h * 0.883, width, h * 0.117 + bleed)
    }
    switch (p.id) {
      case 'front':
        front()
        break
      case 'right':
        ctx.translate(w, 0)
        right()
        break
      case 'back':
        ctx.translate(w + d, 0)
        back()
        break
      case 'left':
        ctx.translate(2 * w + d, 0)
        left()
        break
      case 'top':
        // The top flap comes off the back panel. Turning its artwork through 180°
        // makes it upright when read from above the front of the finished carton.
        ctx.translate(2 * w + d, 0)
        ctx.rotate(Math.PI)
        text(
          v.brand.trim(),
          w * 0.5,
          d * 0.49,
          Math.min(w * 0.255, d * 0.49),
          w - 14,
          spot ? light : dark,
          true,
        )
        break
      case 'bottom':
        text('MOCKUP ONLY', w / 2, h + d / 2, 4, w - 16, spot ? light : dark)
        break
    }
    ctx.restore()
  }
  // Extend the bottom stripe across the trim of the back and left.
  ctx.fillStyle = color
  ctx.fillRect(w + d, h, w, bleed)
  ctx.fillRect(width + x - bleed, h * 0.883, bleed, h * 0.117)
  ctx.fillStyle = light
  outline(ctx, panels.find((p) => p.id === 'glue')!.shape)
  ctx.fill()
  if (v.paper === 1) {
    ctx.save()
    ctx.globalCompositeOperation = 'source-atop'
    ctx.fillStyle = '#d4b07c35'
    ctx.fillRect(x, y, width, height)
    ctx.restore()
  }
  ctx.save()
  ctx.globalCompositeOperation = 'multiply'
  ctx.fillStyle = stocks[v.paper].field
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = ctx.createPattern(fibers(v.paper), 'repeat')!
  const grain = v.paper === 1 ? 0.31 : 0.21
  ctx.scale(grain, grain)
  ctx.fillRect(x / grain, y / grain, width / grain, height / grain)
  ctx.restore()
  return { canvas: c, x, y, width, height, res, source: v }
}
export const colors = { cut: '#c31931', fold: '#007745', bleed: '#be48cb', safe: '#175bdd' }
export function flat(ctx: Context, sheet: Sheet, v: Draft, guides: boolean) {
  const { width, height, x, y } = sheet
  ctx.drawImage(sheet.canvas, x, y, width, height)
  if (!guides) return
  const panels = carton(v, 0)
  const lines = segments(panels)
  ctx.save()
  // Bleed follows the joined outline. Clip away every face interior so that
  // internal crease lines are never mislabeled as external trim allowance.
  ctx.save()
  for (const p of panels) {
    outline(ctx, p.shape)
    ctx.rect(x - 10, y - 10, width + 20, height + 20)
    ctx.clip('evenodd')
  }
  ctx.lineWidth = 2 * bleed
  ctx.strokeStyle = '#c44cd548'
  ctx.lineJoin = 'round'
  for (const p of panels) {
    outline(ctx, p.shape)
    ctx.stroke()
  }
  ctx.restore()
  for (const [set, kind] of [
    [lines.cuts, 'cut'],
    [lines.folds, 'fold'],
  ] as const) {
    ctx.setLineDash(kind === 'fold' ? [2, 1.5] : [])
    for (const seg of set) {
      outline(ctx, seg, false)
      ctx.lineWidth = 1.15
      ctx.strokeStyle = '#ffffffbd'
      ctx.stroke()
      ctx.lineWidth = 0.62
      ctx.strokeStyle = colors[kind]
      ctx.stroke()
    }
  }
  ctx.setLineDash([1.7, 1.8])
  ctx.strokeStyle = colors.safe
  for (const p of panels.filter((t) => ['front', 'right', 'back', 'left', 'top', 'bottom'].includes(t.id))) {
    const x = Math.min(...p.shape.map((a) => a[0])),
      y = Math.min(...p.shape.map((a) => a[1]))
    const right = Math.max(...p.shape.map((a) => a[0])),
      bottom = Math.max(...p.shape.map((a) => a[1]))
    ctx.lineWidth = 0.48
    ctx.strokeRect(x + safe, y + safe, right - x - 2 * safe, bottom - y - 2 * safe)
  }
  ctx.setLineDash([])
  if (check(v).length) {
    const box = art(v)
    ctx.strokeStyle = colors.cut
    ctx.lineWidth = 0.9
    ctx.strokeRect(box.x, box.y, box.w, box.h)
  }
  ctx.translate(-glue / 2, v.h / 2)
  ctx.rotate(-Math.PI / 2)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#56625a'
  ctx.font = '600 4.5px sans-serif'
  ctx.fillText('糊 口 留 白', 0, 1)
  ctx.restore()
}
