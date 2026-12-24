import {
  books,
  branches,
  change,
  date,
  daysOnHold,
  holdLimit,
  loanLimit,
  inUse,
  reserved,
  onLoan,
  sections,
  search,
  titleId,
  transitDays,
  type Action,
  type Book,
  type Branch,
  type Copy,
} from './catalog'

export const editions = ['平裝本', '大字版'] as const
export type Edition = 0 | 1
export type Volume = Book & { branch: Branch; edition: Edition; barcode: string }
export type Entry = { id: number; day: number; summary: string }
export type Library = { day: number; items: Volume[]; saved: number[]; log: Entry[] }
export type Filters = { q: string; section: number; only: boolean; branch: number; edition: number }
export const defaults: Filters = { q: '', section: -1, only: false, branch: -1, edition: -1 }
export const libraryKey = 'stacks.holdings.v2'

// Artwork and the catalogue entry share a work ID. Each physical copy carries its own ID and state.
function fixture(work: number, code: number, branch: Branch, edition: Edition, level: number, copy: Copy): Volume {
  const source = books[work]
  const id = code * 100 + work
  return {
    ...source,
    id,
    branch,
    edition,
    level,
    copy,
    year: edition === 1 ? 2027 : source.year,
    call: source.call + (edition === 1 ? ' 大字' : ''),
    barcode: (branch === 0 ? 'CY-' : 'QH-') + String(id + 1).padStart(4, '0'),
  }
}

const stock: Volume[] = [
  ...books.map((b) =>
    fixture(b.id, 0, 0, 0, b.level, b.copy.status === 'loan' ? { ...b.copy, waiting: true } : b.copy),
  ),
  ...[0, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15, 17].map((work) => {
    const out: Copy = [0, 4, 6, 11].includes(work) ? { status: 'away', ahead: work === 4 ? 1 : 0 } : { status: 'shelf' }
    return fixture(work, 1, 1, 0, 1 + ((work + 1) % 4), out)
  }),
  ...[0, 1, 6, 10, 14].map((work, i) =>
    fixture(work, 2, i % 2 === 0 ? 1 : 0, 1, 4, work === 1 ? { status: 'away', ahead: 0 } : { status: 'shelf' }),
  ),
  ...[0, 3, 8].map((work) =>
    fixture(work, 3, 0, 0, books[work].level, work === 0 ? { status: 'away', ahead: 1 } : { status: 'shelf' }),
  ),
]

export const start = (): Library => ({ day: 0, items: stock, saved: [], log: [] })
export const siblings = (lib: Library, id: number) => lib.items.filter((b) => titleId(b.id) === titleId(id))
export const at = (b: Volume) => branches[b.branch] + ' · ' + sections[b.bay][0] + ' 架第 ' + b.level + ' 層'
export const name = (b: Volume) => editions[b.edition] + ' · ' + b.barcode

export function findVolumes(lib: Library, filters: Filters) {
  const { q, section, only, branch, edition } = filters
  const words = q.trim().toLowerCase().split(/\s+/)
  const pool = lib.items.filter(
    (b) => (branch === -1 || b.branch === branch) && (edition === -1 || b.edition === edition),
  )
  return search(pool, '', section, only).filter((b) => {
    const hay = [
      b.title,
      b.author,
      b.imprint,
      b.year,
      b.call,
      sections[b.bay][1],
      at(b),
      name(b),
      b.barcode.replace('-', ''),
    ]
      .join(' ')
      .toLowerCase()
    return words.every((w) => hay.includes(w))
  })
}

export function grouped(matches: Volume[]) {
  return books.flatMap((book) => {
    const copies = matches.filter((v) => titleId(v.id) === book.id)
    if (!copies.length) return []
    const item = copies.find(inUse) ?? copies.find((v) => v.copy.status === 'shelf') ?? copies[0]
    return [{ item, count: copies.length, available: copies.filter((v) => v.copy.status === 'shelf').length }]
  })
}

export function savedList(lib: Library) {
  return lib.saved.map((id) => grouped(siblings(lib, id))[0].item)
}
export function bookmark(lib: Library, id: number) {
  const work = titleId(id)
  if (!lib.items.some((v) => v.id === id)) return lib
  return { ...lib, saved: lib.saved.includes(work) ? lib.saved.filter((i) => i !== work) : [work, ...lib.saved] }
}

const confirmations: Record<Action, string> = {
  borrow: '借閱成功',
  hold: '預約成功',
  transfer: '已送出跨館調書',
  renew: '已續借 14 天',
  wait: '已有其他讀者預約',
  cancel: '已取消預約',
  advance: '預約順序已更新',
  return: '已歸還，書籍重新上架',
}
function note(lib: Library, id: number, summary: string): Library {
  return { ...lib, log: [{ day: lib.day, id, summary }, ...lib.log].slice(0, 120) }
}

export function action(lib: Library, id: number, kind: Action, pickup?: Branch): Library {
  const b = lib.items.find((b) => b.id === id)
  if (!b || (pickup !== undefined && pickup !== 0 && pickup !== 1)) return lib
  const items = change(lib.items, id, kind, { day: lib.day, branch: b.branch, pickup: pickup ?? b.branch })
  if (lib.items === items) return lib
  const result = items.find((v) => v.id === id)!.copy
  const message =
    kind === 'return' && result.status === 'away'
      ? '已歸還，交給下一位預約讀者'
      : kind === 'advance' && result.status === 'ready'
        ? '已輪到你，請至服務台取書'
        : kind === 'advance' && result.status === 'transit'
          ? '已輪到你，正在配送'
          : confirmations[kind]
  return note({ ...lib, items }, id, message)
}

function tick(lib: Library): Library {
  const day = lib.day + 1
  let next = { ...lib, day }
  const items = lib.items.map((b) => {
    const c = b.copy
    let copy: Copy | undefined
    let message = ''
    if (c.status === 'transit' && c.arrives <= day) {
      copy = { status: 'ready', pickup: c.pickup, expires: day + daysOnHold }
      message = '已到' + branches[c.pickup] + '，請於 ' + date(copy.expires) + ' 前取書'
    }
    if (c.status === 'ready' && c.expires < day) {
      copy = c.pickup === b.branch ? { status: 'shelf' } : { status: 'returning', arrives: day + transitDays }
      message = '逾期未取，已取消預約'
    }
    if (c.status === 'returning' && c.arrives <= day) {
      copy = { status: 'shelf' }
      message = '已送回' + branches[b.branch] + '重新上架'
    }
    if (c.status === 'loan' && c.due === day - 1) message = '已逾期，請盡速歸還'
    if (message) next = note(next, b.id, message)
    return copy ? { ...b, copy } : b
  })
  return { ...next, items }
}

export function advance(lib: Library, by: 1 | 7): Library {
  return Array.from({ length: by }).reduce<Library>(tick, lib)
}

const validDay = (v: number) => Number.isSafeInteger(v) && v >= 0 && Number.isFinite(new Date(2027, 4, 8 + v).getTime())
const validBranch = (i: number) => i === 0 || i === 1
const validCopy = (c: Copy, day: number, branch: Branch) => {
  if (!c) return false
  switch (c.status) {
    case 'shelf':
      return true
    case 'away':
    case 'hold':
      return Number.isSafeInteger(c.ahead) && c.ahead >= 0 && (c.status === 'away' || validBranch(c.pickup ?? branch))
    case 'loan':
      return (
        validDay(c.due) && typeof c.renewed === 'boolean' && (c.waiting === undefined || typeof c.waiting === 'boolean')
      )
    case 'ready':
      return validBranch(c.pickup) && validDay(c.expires) && c.expires >= day && c.expires <= day + daysOnHold
    case 'transit':
      return validBranch(c.pickup) && c.pickup !== branch && c.arrives === day + transitDays
    case 'returning':
      return c.arrives === day + transitDays
    default:
      return false
  }
}

type SavedLibrary = Omit<Library, 'items'> & { items: { id: number; copy: Copy }[] }
export function snapshot(lib: Library) {
  return JSON.stringify({ ...lib, items: lib.items.map(({ id, copy }) => ({ id, copy })) })
}
export function restore(raw: string | null): Library {
  try {
    const data = JSON.parse(raw ?? 'null') as SavedLibrary
    if (
      !data ||
      !validDay(data.day) ||
      !Array.isArray(data.items) ||
      data.items.length !== stock.length ||
      !data.items.every((item, i) => item.id === stock[i].id && validCopy(item.copy, data.day, stock[i].branch)) ||
      !Array.isArray(data.saved) ||
      new Set(data.saved).size !== data.saved.length ||
      !data.saved.every((id) => books.some((b) => b.id === id)) ||
      !Array.isArray(data.log) ||
      data.log.length > 120 ||
      !data.log.every(
        (line) =>
          validDay(line.day) &&
          line.day <= data.day &&
          typeof line.summary === 'string' &&
          stock.some((b) => b.id === line.id),
      )
    )
      return start()
    const items = stock.map((v, i) => ({ ...v, copy: data.items[i].copy }))
    const active = items.filter(inUse)
    if (
      active.filter(reserved).length > holdLimit ||
      active.filter(onLoan).length > loanLimit ||
      new Set(active.map((v) => titleId(v.id))).size !== active.length
    )
      return start()
    return { ...data, items }
  } catch {
    return start()
  }
}

const stamp = (day: number) => new Date(Date.UTC(2027, 4, 8 + day)).toISOString().slice(0, 10).replaceAll('-', '')
export function calendar(lib: Library) {
  const data = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Stacks//Library Demo//ZH-TW', 'CALSCALE:GREGORIAN']
  for (const book of lib.items) {
    const c = book.copy
    if (c.status !== 'loan' && c.status !== 'ready') continue
    const end = c.status === 'loan' ? c.due : c.expires
    if (end < lib.day) continue
    const place = c.status === 'loan' ? book.branch : c.pickup
    const action = c.status === 'loan' ? '還書' : '取書'
    data.push(
      'BEGIN:VEVENT',
      'UID:' + book.barcode + '-' + c.status + '-' + stamp(end) + '@stacks.invalid',
      'DTSTAMP:' + stamp(lib.day) + 'T000000Z',
      'DTSTART;VALUE=DATE:' + stamp(end),
      'DTEND;VALUE=DATE:' + stamp(end + 1),
      'SUMMARY:川頁模擬・' + action + '《' + book.title + '》',
      'LOCATION:' + branches[place] + '服務台',
      'DESCRIPTION:' + editions[book.edition] + ' ' + book.barcode,
      'END:VEVENT',
    )
  }
  return [...data, 'END:VCALENDAR', ''].join('\r\n')
}
