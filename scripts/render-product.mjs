// 產品頁用圖的原始檔：原創耳罩耳機的 SDF 光線步進渲染器
// 用法（主圖與特寫的寬度不同，對應 src/demos/product/assets.ts）：
//   node scripts/render-product.mjs public/product 1600 3 hero-silver hero-night hero-sand
//   node scripts/render-product.mjs public/product 1200 3 front detail crown canopy cushion arm
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import os from 'node:os'

const colors = {
  silver: { shell: [0.56, 0.57, 0.6], metal: [0.8, 0.81, 0.84], cushion: [0.16, 0.16, 0.17] },
  night: { shell: [0.055, 0.09, 0.18], metal: [0.16, 0.22, 0.36], cushion: [0.03, 0.035, 0.05] },
  sand: { shell: [0.66, 0.5, 0.32], metal: [0.86, 0.68, 0.46], cushion: [0.2, 0.14, 0.09] },
}
const shots = {
  'hero-silver': { color: 'silver', eye: [3.0, 0.9, 6.4], at: [0, 0.02, 0], fov: 26 },
  'hero-night': { color: 'night', eye: [3.0, 0.9, 6.4], at: [0, 0.02, 0], fov: 26 },
  'hero-sand': { color: 'sand', eye: [3.0, 0.9, 6.4], at: [0, 0.02, 0], fov: 26 },
  front: { color: 'silver', eye: [0, 0.35, 7.2], at: [0, 0.02, 0], fov: 25 },
  detail: { color: 'silver', eye: [4.6, 0.25, 2.3], at: [0.85, -0.45, 0], fov: 22 },
  crown: { color: 'silver', eye: [3.4, 1.9, 2.6], at: [1.08, 0.08, 0.14], fov: 15 },
  canopy: { color: 'silver', eye: [1.6, 3.6, 4.2], at: [0, 1.08, 0], fov: 20 },
  cushion: { color: 'silver', eye: [-2.6, 0.2, 3.9], at: [0.72, -0.48, 0], fov: 18 },
  arm: { color: 'silver', eye: [4.4, 1.0, 3.0], at: [1.1, 0.12, 0], fov: 17 },
}

const len = Math.hypot
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const norm = (a) => mul(a, 1 / len(a[0], a[1], a[2]))
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h) }

// 圓角的橢圓柱：軸向為 x
function cup(x, y, z, halfW, ry, rz, r) {
  const k = len(y / (ry - r), z / (rz - r))
  const d2 = (k - 1) * Math.min(ry - r, rz - r)
  const dx = Math.abs(x) - (halfW - r)
  return Math.min(Math.max(d2, dx), 0) + len(Math.max(d2, 0), Math.max(dx, 0)) - r
}
function capsule(px, py, pz, ax, ay, az, bx, by, bz, r) {
  const pax = px - ax, pay = py - ay, paz = pz - az, bax = bx - ax, bay = by - ay, baz = bz - az
  const h = clamp((pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz), 0, 1)
  return len(pax - bax * h, pay - bay * h, paz - baz * h) - r
}
// 頭帶：上半圓弧，截面為圓角矩形
function band(x, y, z, R, cy, thick, width, r, fromY) {
  const yy = y - cy
  let q
  if (yy >= fromY) q = len(x, yy) - R
  else {
    const ex = Math.sqrt(R * R - fromY * fromY)
    q = len(Math.abs(x) - ex, yy - fromY)
  }
  const a = Math.abs(q) - (thick - r), b = Math.abs(z) - (width - r)
  return Math.min(Math.max(a, b), 0) + len(Math.max(a, 0), Math.max(b, 0)) - r
}

// 回傳 [距離, 材質]；材質 0 外殼 1 金屬 2 耳墊織布 3 頭帶編織網
function map(x, y, z) {
  const ax = Math.abs(x)
  // 耳罩整體往內微傾
  const tilt = 0.12, c = Math.cos(tilt), s = Math.sin(tilt)
  const lx = c * (ax - 0.98) - s * (y + 0.5), ly = s * (ax - 0.98) + c * (y + 0.5)
  let shell = cup(lx - 0.1, ly, z, 0.23, 0.68, 0.53, 0.19)
  // 外側淺淺的凹面飾板
  const plate = cup(lx - 0.335, ly, z, 0.03, 0.5, 0.37, 0.025)
  const groove = Math.abs(cup(lx - 0.33, ly, z, 0.05, 0.54, 0.41, 0.03)) - 0.012
  shell = Math.max(shell, -Math.max(groove, 0.3 - lx))
  // 軟墊：橢圓環
  const ry = 0.5, rz = 0.37
  const k = len(ly / ry, z / rz)
  const ring = len((k - 1) * Math.min(ry, rz), (lx + 0.22) * 1.05) - 0.15
  const mesh = cup(lx + 0.16, ly, z, 0.04, 0.45, 0.32, 0.03)
  const top = band(x, y, z, 1.13, 0.22, 0.055, 0.15, 0.045, 0.06)
  const pad = band(x, y, z, 1.045, 0.22, 0.05, 0.125, 0.048, 0.55)
  // 伸縮桿與轉軸
  const stem = capsule(ax, y, z, 1.128, 0.29, 0, 1.13, 0.02, 0, 0.042)
  const hinge = capsule(ax, y, z, 1.12, 0.1, 0, 1.11, 0.16, 0, 0.072)
  // 旋鈕：邊緣刻紋
  const kx = x - 1.1, kz = z - 0.24
  const ridge = 0.004 * Math.sin(Math.atan2(kz, kx) * 40)
  const qr = len(kx, kz) - (0.085 + ridge) + 0.018, qh = Math.abs(y - 0.14) - 0.055 + 0.018
  const button = Math.min(Math.max(qr, qh), 0) + len(Math.max(qr, 0), Math.max(qh, 0)) - 0.018
  let d = shell, m = 0
  if (plate < d) { d = plate; m = 1 }
  if (top < d) { d = top; m = 0 }
  const metal = smin(Math.min(stem, button), hinge, 0.03)
  if (metal < d) { d = metal; m = 1 }
  if (ring < d) { d = ring; m = 2 }
  if (pad < d) { d = pad; m = 3 }
  if (mesh < d) { d = mesh; m = 2 }
  return [d, m]
}

function march(o, dir) {
  let t = 2.5
  for (let i = 0; i < 180 && t < 12; i++) {
    const [d, m] = map(o[0] + dir[0] * t, o[1] + dir[1] * t, o[2] + dir[2] * t)
    if (d < 0.0006) return [t, m]
    t += d * 0.8
  }
  return null
}
function normal(p) {
  const e = 0.0012
  const f = (x, y, z) => map(x, y, z)[0]
  return norm([
    f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]),
    f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]),
    f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e),
  ])
}
function ao(p, n) {
  let occ = 0, w = 1
  for (let i = 1; i <= 5; i++) {
    const h = 0.04 * i
    const q = add(p, mul(n, h))
    occ += (h - map(q[0], q[1], q[2])[0]) * w
    w *= 0.75
  }
  return clamp(1 - 2.6 * occ, 0, 1)
}
function shadow(p, l) {
  let res = 1, t = 0.03
  for (let i = 0; i < 40 && t < 3; i++) {
    const d = map(p[0] + l[0] * t, p[1] + l[1] * t, p[2] + l[2] * t)[0]
    res = Math.min(res, (9 * d) / t)
    if (res < 0.02) break
    t += clamp(d, 0.02, 0.2)
  }
  return clamp(res, 0, 1)
}
// 攝影棚環境：上方柔光箱與兩側長條燈
function studio(r, rough) {
  const soft = 0.08 + rough * 0.6
  const box = (v, c, w) => clamp((w + soft - Math.abs(v - c)) / (2 * soft), 0, 1)
  let e = 0.05 + 0.24 * clamp(r[1] * 0.5 + 0.5, 0, 1)
  e += 1.7 * box(r[1], 0.85, 0.2)
  const az = Math.atan2(r[0], r[2])
  e += 1.5 * box(az, -1.15, 0.16) * box(r[1], 0.15, 0.6)
  e += 1.1 * box(az, 1.5, 0.09) * box(r[1], 0.1, 0.55)
  e += 0.5 * box(az, 2.7, 0.3)
  return e
}
const lights = [
  { dir: norm([-0.5, 0.8, 0.6]), i: 1.15 },
  { dir: norm([0.85, 0.25, 0.35]), i: 0.45 },
  { dir: norm([0.2, 0.45, -0.9]), i: 0.8 },
]
// 織紋：用法線擾動做出布料與編織網的顆粒
function weave(p, n, freq, depth) {
  const [sx, sy, sz] = p.map((v) => Math.sin(v * freq)), [cx, cy, cz] = p.map((v) => Math.cos(v * freq))
  return norm(add(n, mul([cx * sy * sz, sx * cy * sz, sx * sy * cz], depth)))
}
function shade(p, rd, m, col) {
  let n = normal(p)
  if (m === 2) n = weave(p, n, 170, 0.28)
  if (m === 3) n = weave(p, n, 95, 0.75)
  const fabric = m >= 2
  const v = mul(rd, -1)
  // 金屬件帶一點髮絲紋
  const brushed = m === 1 ? 1 + 0.05 * Math.sin(len(p[1] + 0.5, p[2]) * 420) : 1
  const base = (m === 0 ? col.shell : m === 1 ? col.metal : col.cushion).map((v) => v * brushed)
  const rough = m === 0 ? 0.3 : m === 1 ? 0.12 : 0.85
  const metalness = fabric ? 0 : m === 1 ? 0.92 : 0.7
  const occ = ao(p, n)
  let diff = 0.22 * (0.6 + 0.4 * n[1]) * occ, spec = 0
  lights.forEach((light, index) => {
    const ndl = Math.max(dot(n, light.dir), 0)
    if (ndl <= 0) return
    const sh = index === 0 ? shadow(add(p, mul(n, 0.004)), light.dir) : 1
    diff += ndl * light.i * 0.62 * sh
    const h = norm(add(light.dir, v))
    const gloss = 2 / (rough * rough * rough + 0.004)
    spec += Math.pow(Math.max(dot(n, h), 0), gloss) * light.i * sh * (fabric ? 0.04 : 0.6)
  })
  const r = sub(rd, mul(n, 2 * dot(rd, n)))
  const env = studio(r, rough) * (fabric ? 0.05 : 1.1) * (0.45 + 0.55 * occ)
  const fres = Math.pow(1 - clamp(dot(n, v), 0, 1), 5)
  return base.map((b) => {
    const f0 = 0.04 * (1 - metalness) + b * metalness
    const reflect = (f0 + (1 - f0) * fres * (fabric ? 0.12 : 0.78)) * env
    return b * diff * (1 - metalness * 0.55) + reflect + spec * (0.3 + 0.7 * f0)
  })
}
const tone = (x) => Math.pow(clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1), 1 / 2.2)

function renderRows({ shot, width, height, spp, y0, step }) {
  const s = shots[shot], col = colors[s.color]
  const f = norm(sub(s.at, s.eye)), right = norm(cross(f, [0, 1, 0])), up = cross(right, f)
  const th = Math.tan((s.fov * Math.PI) / 360)
  const rows = []
  for (let y = y0; y < height; y += step) {
    const row = new Uint8Array(width * 4)
    for (let x = 0; x < width; x++) {
      let acc = [0, 0, 0], hits = 0
      for (let i = 0; i < spp; i++)
        for (let j = 0; j < spp; j++) {
          const u = ((x + (i + 0.5) / spp) / width) * 2 - 1
          const v = 1 - ((y + (j + 0.5) / spp) / height) * 2
          const dir = norm(add(add(f, mul(right, u * th * (width / height))), mul(up, v * th)))
          // 包圍球外的光線直接略過
          const oc = sub(s.eye, [0, 0.1, 0]), b = dot(oc, dir)
          if (b * b - (dot(oc, oc) - 4.4) < 0) continue
          const hit = march(s.eye, dir)
          if (!hit) continue
          const c = shade(add(s.eye, mul(dir, hit[0])), dir, hit[1], col)
          acc = add(acc, c.map(tone))
          hits++
        }
      if (hits) {
        row[x * 4] = (acc[0] / hits) * 255
        row[x * 4 + 1] = (acc[1] / hits) * 255
        row[x * 4 + 2] = (acc[2] / hits) * 255
        row[x * 4 + 3] = (hits / (spp * spp)) * 255
      }
    }
    rows.push([y, row])
  }
  return rows
}

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data])
  const out = Buffer.alloc(body.length + 8)
  out.writeUInt32BE(data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE(crc(body), body.length + 4)
  return out
}
function png(width, height, pixels) {
  const head = Buffer.alloc(13)
  head.writeUInt32BE(width, 0); head.writeUInt32BE(height, 4); head[8] = 8; head[9] = 6
  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 2
    for (let i = 0; i < stride; i++) raw[y * (stride + 1) + 1 + i] = (pixels[y * stride + i] - (y ? pixels[(y - 1) * stride + i] : 0)) & 255
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

if (isMainThread) {
  const [out, w, spp, ...names] = process.argv.slice(2)
  const width = Number(w), height = Math.round(width * 0.9), threads = os.cpus().length
  for (const shot of names) {
    const start = Date.now()
    const pixels = new Uint8Array(width * height * 4)
    await Promise.all(Array.from({ length: threads }, (_, i) => new Promise((res, rej) => {
      const worker = new Worker(new URL(import.meta.url), { workerData: { shot, width, height, spp: Number(spp), y0: i, step: threads } })
      worker.on('message', (rows) => { for (const [y, row] of rows) pixels.set(row, y * width * 4) })
      worker.on('exit', res); worker.on('error', rej)
    })))
    writeFileSync(`${out}/${shot}.png`, png(width, height, pixels))
    console.log(shot, `${((Date.now() - start) / 1000).toFixed(0)}s`)
  }
} else {
  parentPort.postMessage(renderRows(workerData))
}
