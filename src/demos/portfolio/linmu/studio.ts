import { photos, numberOf, no } from './photos'
export type Pin = [number, number]
export type Clip = { id: number; note: string; usage: string; final: boolean; pin: Pin | null }
export type Brief = {
  purpose: string
  hours: 4 | 8
  quantity: number
  fast: boolean
  budget: string
  idea: string
  omit: boolean
}
export type RecordPage = {
  id: number
  parent: number | null
  cancelled: boolean
  clips: Clip[]
  brief: Brief
}
export type Desk = {
  series: number
  filter: number
  picks: Clip[]
  previous: Clip[] | null
  groups: Clip[][]
  brief: Brief
  parent: number | null
  records: RecordPage[]
}
export const uses = ['主視覺', '內頁', '社群', '局部特寫', '色調參考']
export const purposes = ['品牌形象', '服裝型錄', '雜誌專題', '產品靜物']
export const key = 'linmu.studio.2'
export const idLabel = (id: number) => 'LM–' + no(id)
export const tw = (v: number) => 'NT$ ' + v.toLocaleString('en-US')
export const pinLabel = ([x, y]: Pin) => '橫向 ' + x + '%　縱向 ' + y + '%'
export const makeClip = (id: number): Clip => ({ id, usage: uses[0], note: '', pin: null, final: false })
export function initial(): Desk {
  return {
    series: 0,
    filter: 0,
    picks: [],
    previous: null,
    groups: [],
    parent: null,
    records: [],
    brief: {
      purpose: purposes[0],
      hours: 4,
      quantity: 5,
      fast: false,
      budget: '30000',
      idea: '',
      omit: false,
    },
  }
}
export function changeClip(d: Desk, clip: Clip) {
  const found = d.picks.some((p) => p.id === clip.id)
  return { ...d, picks: found ? d.picks.map((p) => (p.id === clip.id ? clip : p)) : [...d.picks, clip] }
}
export function replaceClips(d: Desk, picks: Clip[]): Desk {
  return { ...d, picks, previous: d.picks }
}
export function toggleClip(d: Desk, id: number) {
  return d.picks.some((p) => p.id === id)
    ? replaceClips(
        d,
        d.picks.filter((p) => p.id !== id),
      )
    : changeClip(d, makeClip(id))
}
export function finalClips(d: Desk) {
  return d.brief.omit ? [] : d.picks.filter((p) => p.final)
}
export function estimate(b: Brief) {
  const base = b.hours === 4 ? 18000 : 32000,
    included = b.hours === 4 ? 3 : 6
  const extra = Math.max(0, b.quantity - included),
    retouch = extra * 1600,
    rush = b.fast ? 3600 : 0
  const total = base + retouch + rush
  const budget = /^[1-9]\d{0,6}$/.test(b.budget) ? Number(b.budget) : null
  const gap = budget === null ? null : budget - total
  return { base, included, extra, retouch, rush, total, gap }
}
export function blocker(d: Desk) {
  const { gap } = estimate(d.brief)
  if (gap === null) return '請輸入可支用的預算，使用 1 至 7 位數的正整數。'
  if (gap < 0) return '超出預算 ' + tw(-gap) + '。請調整拍攝時數、張數、交期或預算。'
  if (d.picks.length && !d.brief.omit && !finalClips(d).length)
    return '候選照片尚未定稿。請回選片夾定稿，或勾選此次不附圖。'
  return ''
}
export function sameRecord(r: RecordPage, d: Desk) {
  return (
    JSON.stringify(r.brief) === JSON.stringify(d.brief) &&
    JSON.stringify(r.clips) === JSON.stringify(finalClips(d))
  )
}
export function commit(d: Desk): Desk {
  if (blocker(d) || d.records.some((r) => !r.cancelled && sameRecord(r, d))) return d
  const id = d.records.length + 1
  const r = { id, parent: d.parent, cancelled: false, clips: finalClips(d), brief: d.brief }
  return { ...d, parent: id, records: [r, ...d.records] }
}
export const summary = (r: RecordPage) => {
  const b = r.brief,
    q = estimate(b)
  return [
    'LIN MU 林沐攝影　／　' + idLabel(r.id) + '　' + (r.cancelled ? '已撤回' : '委託摘要'),
    r.parent ? '沿用 ' + idLabel(r.parent) + ' 修訂' : '新委託',
    b.purpose + '　' + b.hours + ' 小時　' + b.quantity + ' 張精修　' + (b.fast ? 3 : 10) + ' 個工作日',
    b.idea || '無其他拍攝說明',
    '',
    '定稿參考 ' + r.clips.length + ' 張',
    ...r.clips.map((c) => {
      const p = photos[c.id]
      return [numberOf(p), p.project.name + '／' + p.title, c.usage, c.pin ? pinLabel(c.pin) : '', c.note]
        .filter(Boolean)
        .join('　')
    }),
    '',
    '拍攝費（含 ' + q.included + ' 張精修）　' + tw(q.base),
    '加修 ' + q.extra + ' 張　' + tw(q.retouch),
    '趕件　' + tw(q.rush),
    '預估費用　' + tw(q.total),
    '委託預算　' + tw(Number(b.budget)),
    '費用不含模特兒、場租、交通及商業授權，細節另議。',
    '模擬委託，沒有寄出郵件或保留檔期。',
  ].join('\n')
}
function validClips(set: Clip[]) {
  return (
    Array.isArray(set) &&
    set.length <= photos.length &&
    new Set(set.map((c) => c.id)).size === set.length &&
    set.every(
      (c) =>
        Number.isInteger(c.id) &&
        !!photos[c.id] &&
        uses.includes(c.usage) &&
        typeof c.final === 'boolean' &&
        typeof c.note === 'string' &&
        c.note.length <= 160 &&
        (c.pin === null ||
          (Array.isArray(c.pin) &&
            c.pin.length === 2 &&
            c.pin.every((n) => Number.isInteger(n) && n >= 0 && n <= 100))),
    )
  )
}
function validBrief(b: Brief) {
  return (
    purposes.includes(b.purpose) &&
    [4, 8].includes(b.hours) &&
    Number.isInteger(b.quantity) &&
    b.quantity >= 1 &&
    b.quantity <= 15 &&
    typeof b.fast === 'boolean' &&
    typeof b.omit === 'boolean' &&
    typeof b.budget === 'string' &&
    b.budget.length <= 7 &&
    typeof b.idea === 'string' &&
    b.idea.length <= 400
  )
}
export function load(): Desk {
  try {
    const d: Desk = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (
      !Number.isInteger(d.series) ||
      d.series < 0 ||
      d.series >= 4 ||
      !Number.isInteger(d.filter) ||
      d.filter < 0 ||
      d.filter > 4 ||
      !validClips(d.picks) ||
      !(d.previous === null || validClips(d.previous)) ||
      !validBrief(d.brief) ||
      !d.groups.every(validClips) ||
      !d.records.every(
        (r, i) =>
          r.id === d.records.length - i &&
          typeof r.cancelled === 'boolean' &&
          validBrief(r.brief) &&
          validClips(r.clips) &&
          r.clips.every((c) => c.final) &&
          (r.parent === null || (Number.isInteger(r.parent) && r.parent > 0 && r.parent < r.id)),
      ) ||
      !(d.parent === null || d.records.some((r) => r.id === d.parent))
    )
      return initial()
    return d
  } catch {
    return initial()
  }
}
