import {
  finishes,
  frames,
  get,
  height,
  ids,
  modify,
  money,
  quote,
  scale,
  start,
  types,
  type Cabinet,
} from './cabinet'
export type Space = { wall: number; ceiling: number; depth: number; aisle: number }
export type Design = { space: Space; c: Cabinet; install: boolean }
export type Version = { id: number; design: Design }
export type Studio = { design: Design; copies: Version[]; serial: number }
export const initial: Design = {
  space: { wall: 220, ceiling: 230, depth: 148, aisle: 60 },
  c: start,
  install: true,
}
export const fields = [
  { key: 'wall', title: '可用牆寬', min: 30, max: 600 },
  { key: 'ceiling', title: '可用淨高', min: 30, max: 360 },
  { key: 'depth', title: '牆面到前方障礙', min: 20, max: 400 },
  { key: 'aisle', title: '預留通道', min: 0, max: 180 },
] as const
export const presets: { name: string; c: Cabinet }[] = [
  { name: '客廳邊櫃', c: start },
  {
    name: '唱片矮櫃',
    c: {
      ...start,
      rows: 1,
      columns: 4,
      width: 40,
      frame: 1,
      cells: {
        A1: { type: 2, finish: 5 },
        B1: { type: 0, finish: 5 },
        C1: { type: 2, finish: 5 },
        D1: { type: 3, finish: 1 },
      },
    },
  },
  {
    name: '書房高櫃',
    c: {
      ...start,
      rows: 4,
      columns: 2,
      depth: 30,
      cells: {
        A1: { type: 3, finish: 2 },
        B1: { type: 3, finish: 2 },
        A2: { type: 0, finish: 4 },
        B2: { type: 2, finish: 2 },
        A3: { type: 1, finish: 3 },
        B3: { type: 0, finish: 4 },
        A4: { type: 0, finish: 4 },
        B4: { type: 1, finish: 3 },
      },
    },
  },
]
export const clearance = (c: Cabinet, id: string) => {
  const { type } = get(c, id)
  // The flap rotates around its bottom edge. The drawer travels d-10 cm,
  // and its pull extends a further 1.855 cm beyond the frame.
  return type === 2 ? 35 : type === 3 ? c.depth - 8 : 0
}
export function analyse(d: Design) {
  const { space: s, c } = d
  const width = c.columns * c.width
  const h = height(c)
  const keys = ids(c)
  const extension = Math.max(...keys.map((k) => clearance(c, k)))
  const front = s.depth - c.depth - extension
  const conflicts = keys.filter((k) => clearance(c, k) > 0 && c.depth + clearance(c, k) + s.aisle > s.depth)
  const gaps = [
    { name: '牆寬', need: width + 4, have: s.wall },
    { name: '淨高', need: h + 5, have: s.ceiling },
    { name: '前方空間', need: c.depth + extension + s.aisle, have: s.depth },
  ].map((item) => ({ ...item, margin: item.have - item.need }))
  return { width, h, extension, front, conflicts, gaps, ok: gaps.every((g) => g.margin >= 0) }
}
export function improve(d: Design) {
  if (analyse(d).ok) return
  const { c, space: s } = d
  const options: { next: Design; steps: string[]; rank: number }[] = []
  for (const width of [...new Set([c.width, 40])])
    for (const depth of [...new Set([c.depth, 30])]) {
      const columns = Math.min(c.columns, Math.floor((s.wall - 4) / width))
      const rows = Math.min(c.rows, Math.floor((s.ceiling - 15) / 37))
      if (columns < 1 || rows < 1 || s.depth < depth + s.aisle) continue
      let candidate = { ...c, columns, rows, width, depth }
      const steps: string[] = []
      if (columns < c.columns) steps.push('縮為 ' + columns + ' 列')
      if (rows < c.rows) steps.push('縮為 ' + rows + ' 層')
      if (width !== c.width) steps.push('單格改為 ' + width + ' cm')
      if (depth !== c.depth) steps.push('櫃深改為 ' + depth + ' cm')
      const bad = analyse({ ...d, c: candidate }).conflicts
      if (bad.length) {
        for (const id of bad) candidate = modify(candidate, id, { type: 0 })
        steps.push(bad.join('、') + ' 改為開放格')
      }
      // Preserve as many visible modules as possible, then favour unchanged fronts.
      options.push({
        next: { ...d, c: candidate },
        steps,
        rank: rows * columns * 100 - bad.length * 3 - steps.length,
      })
    }
  return options.sort((a, b) => b.rank - a.rank)[0]
}
export function invoice(d: Design) {
  const base = quote(d.c)
  const anchors = d.c.rows >= 3 ? Math.ceil(d.c.columns / 2) : 0
  const shipping = 600 + 80 * base.lines.length
  const assemble = d.install ? 900 + 210 * base.lines.length : 0
  const extras = [
    { item: '防傾倒固定組 × ' + anchors, price: anchors * 260 },
    { item: '配送費', price: shipping },
    { item: d.install ? '到府安裝' : '自行安裝', price: assemble },
  ]
  return { ...base, extras, anchors, total: base.total + extras.reduce((sum, line) => sum + line.price, 0) }
}
export function changes(a: Design, b: Design) {
  const all = new Set([...ids(a.c), ...ids(b.c)])
  const label = (c: Cabinet, id: string) => {
    if (!ids(c).includes(id)) return '—'
    const status = get(c, id)
    return types[status.type].name + '・' + finishes[status.finish].name
  }
  return [...all]
    .map((id) => ({ id, left: label(a.c, id), right: label(b.c, id) }))
    .filter((pair) => pair.left !== pair.right)
}

export function printable(d: Design) {
  const fit = analyse(d)
  if (!fit.ok) throw new Error('請先修正空間尺寸。')
  const { c, space: s } = d
  const { lines, frame, total, extras } = invoice(d)
  const rows = [
    { item: frames[c.frame] + '框架與腳座', price: frame },
    ...lines.map((l) => ({ item: l.key + '　' + l.item, price: l.price })),
    ...extras,
  ]
  const cells = ids(c)
    .map(
      (id) =>
        '<div style="border-top:10px solid ' +
        finishes[get(c, id).finish].hex +
        '">' +
        id +
        '　' +
        types[get(c, id).type].name +
        '</div>',
    )
    .join('')
  const body = rows
    .map((row) => '<tr><td>' + row.item + '</td><td>' + money(row.price) + '</td></tr>')
    .join('')
  return `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>合間 MODU 模組櫃估價單</title><style>
    body{margin:4% auto;padding:16px;max-width:740px;font:15px/1.6 sans-serif;color:#272823}h1{letter-spacing:-.025em}
    section {display:grid;gap:3px;grid-template-columns:repeat(${c.columns},1fr);margin:18px 0}
    section div{border:1px solid #ccc;padding:7px;font-size:12px;print-color-adjust:exact}
    table{width:100%;border-collapse:collapse}tr{border-top:1px solid #ccc}td{padding:5px 0}td+td,h2{text-align:right}
    @media print{body{font-size:12px;margin:auto;padding:0}td{padding:3px 0}section{break-inside:avoid}}
    </style><body><h1>MODU　合間模組櫃估價單</h1>
    <p>${scale(c)}（寬 × 高 × 深）・${c.columns} 列 ${c.rows} 層・單格寬 ${c.width} cm</p>
    <p>牆面 ${s.wall} × ${s.ceiling} cm　牆前淨深 ${s.depth} cm　預留通道 ${s.aisle} cm<br>
    最大伸出 ${fit.extension} cm　開啟後餘深 ${fit.front} cm</p>
    <section>${cells}</section><table><tbody>${body}</tbody></table>
    <h2>合計 NT$ ${money(total)}</h2><small>展示試算，費用含稅。格位從左到右、從下往上編號。三層以上需固定於合適牆面。陳設品不含在內，現場須另行確認。</small></body></html>`
}
export const storageKey = 'modu.design.v2'
export const fresh = (): Studio => ({ design: initial, copies: [], serial: 0 })
export function validDesign(d: Design) {
  const { space: s, c } = d
  return (
    typeof d.install === 'boolean' &&
    fields.every((f) => Number.isInteger(s[f.key]) && s[f.key] >= f.min && s[f.key] <= f.max) &&
    [1, 2, 3, 4, 5].includes(c.columns) &&
    [1, 2, 3, 4].includes(c.rows) &&
    [30, 40].includes(c.depth) &&
    [40, 60].includes(c.width) &&
    [0, 1].includes(c.frame) &&
    Object.entries(c.cells).every(
      ([k, v]) =>
        /^[A-E][1-4]$/.test(k) &&
        Number.isInteger(v.type) &&
        types[v.type] &&
        Number.isInteger(v.finish) &&
        finishes[v.finish],
    )
  )
}
export function loadStudio() {
  try {
    const raw: Studio = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (
      validDesign(raw.design) &&
      Number.isSafeInteger(raw.serial) &&
      raw.serial >= 0 &&
      Array.isArray(raw.copies) &&
      raw.copies.every(
        (v) => validDesign(v.design) && Number.isSafeInteger(v.id) && v.id <= raw.serial && v.id > 0,
      )
    )
      return raw
  } catch {
    /* The sample project remains usable without storage. */
  }
  return fresh()
}
