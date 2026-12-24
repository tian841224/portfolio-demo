import { bleed, safe, trim, type Size } from './carton'

export type Draft = Size & {
  quantity: number
  paper: number
  process: number
  fruit: number
  brand: string
  name: string
  scale: number
  x: number
  y: number
}
export const variants = [
  {
    file: 'citrus',
    name: '香橙烏龍',
    en: 'MANDARIN OOLONG',
    base: '#ff6c1f',
    deep: '#162f29',
    highlight: '#ffb317',
  },
  {
    file: 'peach',
    name: '水蜜桃紅茶',
    en: 'PEACH BLACK TEA',
    base: '#f29cab',
    deep: '#48182e',
    highlight: '#ffcc99',
  },
  {
    file: 'lime',
    name: '青檸四季春',
    en: 'LIME SPRING TEA',
    base: '#b3cb46',
    deep: '#163b31',
    highlight: '#eae473',
  },
]
export const stocks = [
  {
    name: '雪白象牙卡',
    weight: 350,
    unitCents: 960,
    field: '#fffaf0',
    inner: '#f7f2e4',
    note: '柔霧面，適合清楚呈現水果原色',
  },
  {
    name: '自然牛皮卡',
    weight: 325,
    unitCents: 820,
    field: '#d9b686',
    inner: '#c7a174',
    note: '未上白墨，底色會透出紙張纖維',
  },
  {
    name: '亮面銅西卡',
    weight: 350,
    unitCents: 1180,
    field: '#fffefd',
    inner: '#f6f5ee',
    note: '平滑亮面，旋轉觀察表面反射',
  },
]
export const processes = ['四色彩印', '單色墨綠']
export const quantities = [200, 500, 1000, 2000, 5000]
export const dimensions = [
  ['w', '面寬', 68, 120],
  ['d', '側深', 42, 76],
  ['h', '高度', 110, 185],
] as const
export const initial: Draft = {
  w: 88,
  d: 56,
  h: 136,
  quantity: 500,
  paper: 0,
  process: 0,
  fruit: 0,
  brand: 'Mori',
  name: variants[0].name,
  scale: 100,
  x: 0,
  y: 0,
}
const between = (x: number, a: number, b: number) => Number.isInteger(x) && x >= a && x <= b
export const currency = (n: number) => '$' + n.toLocaleString('zh-TW')
export function legal(v: Draft) {
  return (
    !!v &&
    dimensions.every(([k, , a, b]) => between(v[k], a, b)) &&
    quantities.includes(v.quantity) &&
    between(v.paper, 0, 2) &&
    between(v.process, 0, 1) &&
    between(v.fruit, 0, 2) &&
    typeof v.brand === 'string' &&
    v.brand.length <= 9 &&
    typeof v.name === 'string' &&
    v.name.length <= 12 &&
    between(v.scale, 65, 140) &&
    between(v.x, -16, 16) &&
    between(v.y, -16, 16)
  )
}
export function art(v: Draft) {
  const size = (Math.min(v.w * 0.86, v.h * 0.71) * v.scale) / 100
  return { x: (v.w - size) / 2 + v.x, y: v.h * 0.5 - size / 4 + v.y, w: size, h: size / 2 }
}
export function check(v: Draft) {
  const img = art(v)
  const errors: string[] = []
  if (!v.brand.trim() || !v.name.trim()) errors.push('請填寫品牌字樣和茶品名稱。')
  if (img.x < safe || img.x + img.w > v.w - safe || img.y < safe || img.y + img.h > v.h - safe)
    errors.push('圖案超出 4 mm 安全區。')
  if (img.y < v.h * 0.294 || img.y + img.h > v.h * 0.717)
    errors.push('圖案靠近品牌或品名，請縮小或移回中央。')
  return errors
}
export function estimate(v: Draft) {
  const t = trim(v),
    width = t.w + 2 * bleed,
    height = t.h + 2 * bleed
  // Press has a 630 × 470 mm printable area. Do not mix paper grain
  // directions on a sheet. Each copy includes its own 3 mm bleed.
  const regular = Math.floor(630 / width) * Math.floor(470 / height)
  const rotated = Math.floor(630 / height) * Math.floor(470 / width)
  const capacity = Math.max(regular, rotated)
  const count = Math.ceil(v.quantity / capacity)
  const waste = Math.max(20, Math.ceil(count / 20))
  const totalSheets = count + waste
  // Keep every rate in integer cents until rounding that line to whole NT$.
  const roundUp = (cents: number) => Math.floor((cents + 99) / 100)
  const board = roundUp(totalSheets * stocks[v.paper].unitCents)
  const press = (v.process ? 690 : 1620) + roundUp((v.process ? 180 : 430) * totalSheets)
  const die = 1150 + roundUp((width + height) * 145)
  const finish = 460 + roundUp(v.quantity * 125)
  const net = board + press + die + finish
  const tax = Math.floor((net * 5 + 50) / 100)
  return {
    width,
    height,
    capacity,
    turned: rotated > regular,
    count,
    waste,
    totalSheets,
    board,
    press,
    die,
    finish,
    net,
    tax,
    total: net + tax,
  }
}
// Compute the nearest hundredth per box before formatting for display.
export function average(total: number, quantity: number) {
  const cents = Math.floor((total * 100 + quantity / 2) / quantity)
  return (cents / 100).toFixed(2)
}
export const faces = ['正面', '右側', '背面', '左側', '上蓋', '底蓋', '結構與報價']
export type Status = '待校對' | '退回修改' | '已核可' | '已撤回'
export type Proof = { version: number; sample: Draft; status: Status; message: string; face: number }
export type Studio = { draft: Draft; proofs: Proof[]; editable: boolean }
export type Action =
  | { type: 'edit'; draft: Draft }
  | { type: 'next' }
  | { type: 'submit' }
  | { type: 'withdraw' | 'approve'; version: number }
  | { type: 'return'; version: number; message: string; face: number }
export const storeKey = 'press.mori.1'
export const fresh = (): Studio => ({ draft: { ...initial }, proofs: [], editable: true })
function trimmed(v: Draft) {
  return { ...v, brand: v.brand.trim(), name: v.name.trim() }
}
export function same(a: Draft, b: Draft) {
  const left = trimmed(a),
    right = trimmed(b)
  return (Object.keys(initial) as (keyof Draft)[]).every((k) => left[k] === right[k])
}
export function change(s: Studio, a: Action): Studio {
  const prev = s.proofs.at(-1)
  if (a.type === 'edit') return s.editable && legal(a.draft) ? { ...s, draft: { ...a.draft } } : s
  if (a.type === 'submit') {
    if (
      !s.editable ||
      check(s.draft).length ||
      (prev && prev.status !== '已撤回' && same(prev.sample, s.draft))
    )
      return s
    const p: Proof = {
      version: s.proofs.length + 1,
      sample: trimmed(s.draft),
      status: '待校對',
      face: 0,
      message: '',
    }
    return { draft: { ...p.sample }, editable: false, proofs: [...s.proofs, p] }
  }
  if (a.type === 'next') return !s.editable && prev?.status === '已核可' ? { ...s, editable: true } : s
  if (!prev || s.editable || prev.version !== a.version || prev.status !== '待校對') return s
  if (
    a.type === 'return' &&
    (!a.message.trim() || a.message.length > 180 || !between(a.face, 0, faces.length - 1))
  )
    return s
  const next: Proof =
    a.type === 'return'
      ? { ...prev, status: '退回修改', face: a.face, message: a.message.trim() }
      : { ...prev, status: a.type === 'withdraw' ? '已撤回' : '已核可' }
  return {
    draft: { ...prev.sample },
    editable: a.type !== 'approve',
    proofs: [...s.proofs.slice(0, -1), next],
  }
}
export function load() {
  try {
    const value: Studio = JSON.parse(sessionStorage.getItem(storeKey) || 'null')
    if (!value || !Array.isArray(value.proofs) || !legal(value.draft)) return fresh()
    let s = fresh()
    // Rebuild versions through the same checks used by the review buttons.
    for (const p of value.proofs) {
      if (!s.editable) s = change(s, { type: 'next' })
      s = change(change(s, { type: 'edit', draft: p.sample }), { type: 'submit' })
      if (p.status === '已核可') s = change(s, { type: 'approve', version: p.version })
      if (p.status === '退回修改') s = change(s, { type: 'return', ...p })
      if (p.status === '已撤回') s = change(s, { type: 'withdraw', version: p.version })
      const replay = s.proofs.at(-1)
      if (
        !replay ||
        replay.version !== p.version ||
        replay.status !== p.status ||
        !same(replay.sample, p.sample)
      )
        return fresh()
    }
    if (value.editable && !s.editable) s = change(s, { type: 'next' })
    return change(s, { type: 'edit', draft: value.draft })
  } catch {
    return fresh()
  }
}
export function spec(p: Proof) {
  const v = p.sample,
    t = trim(v),
    q = estimate(v),
    paper = stocks[v.paper]
  return [
    '摺作製盒　PRESS　｜　示範規格單，非量產文件',
    '樣稿 V' + p.version + '・' + p.status,
    v.brand + '　' + v.name + '　／　' + variants[v.fruit].en,
    '反向插舌盒　面寬 ' + v.w + ' × 側深 ' + v.d + ' × 高度 ' + v.h + ' mm',
    '刀模外框 ' + t.w + ' × ' + t.h + ' mm，每邊出血 ' + bleed + ' mm，安全距 ' + safe + ' mm',
    '紙材　' + paper.name + ' ' + paper.weight + ' g/m²，' + processes[v.process] + '，單面',
    '圖案　' + v.scale + '%，橫移 ' + v.x + ' mm，縱移 ' + v.y + ' mm',
    '印量　' + v.quantity + ' 盒。每張 ' + q.capacity + ' 盒，含損耗共 ' + q.totalSheets + ' 張。',
    '紙張 ' +
      currency(q.board) +
      '　印刷 ' +
      currency(q.press) +
      '　刀模 ' +
      currency(q.die) +
      '　成型 ' +
      currency(q.finish),
    '稅額 ' + currency(q.tax) + '　試算含稅 NT' + currency(q.total),
    p.message ? '客戶修改意見　' + faces[p.face] + '・' + p.message : '',
    '所有價格和校對結果僅用於本機操作展示。未送印、收款或成立實際訂單。',
  ]
    .filter(Boolean)
    .join('\n')
}
