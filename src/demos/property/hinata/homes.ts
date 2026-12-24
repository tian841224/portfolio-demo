export type Layout = 'east' | 'west'

export const plans = {
  east: {
    code: 'A',
    name: '朝木',
    type: '1+1 房',
    area: 23.6,
    inside: 15.8,
    light: '東南向',
    rooms: ['客廳', '餐廚', '主臥', '書房'],
    captions: [
      '樹梢映在窗前，早晨的光一路照到沙發。',
      '沿牆收好廚具，替餐桌留下四人的位置。',
      '透過一層薄紗，讓自然光輕輕叫醒自己。',
      '一張靠窗的書桌，正好看見樹影。',
    ],
    details: '淺橡木與棉麻織品',
  },
  west: {
    code: 'B',
    name: '暮禾',
    type: '2 房',
    area: 29.2,
    inside: 19.6,
    light: '西南向',
    rooms: ['客廳', '餐廚', '主臥', '次臥'],
    captions: [
      '越過行道樹望向城市，日落前的客廳最溫暖。',
      'L 字廚具沿牆配置，四人餐桌就在爐台旁。',
      '胡桃木床頭接住傍晚最後一道光。',
      '單人床靠牆，側窗為書桌引入自然光。',
    ],
    details: '胡桃木與橄欖綠布沙發',
  },
}

export const homes = [
  { id: 'A5', layout: 'east', floor: 5, price: 1388, available: true },
  { id: 'A3', layout: 'east', floor: 3, price: 1288, available: true },
  { id: 'A2', layout: 'east', floor: 2, price: 1198, available: false },
  { id: 'B7', layout: 'west', floor: 7, price: 1828, available: true },
  { id: 'B6', layout: 'west', floor: 6, price: 1768, available: true },
  { id: 'B4', layout: 'west', floor: 4, price: 1668, available: false },
] as const

export type Home = (typeof homes)[number]
export type Visit = { home: Home; day: string; time: string }
export const price = (amount: number) => amount.toLocaleString('zh-TW')
export const times = ['10:00', '13:30', '15:30']

export function visitDays() {
  const date = new Date()
  return [1, 2, 3, 4].map((offset) => {
    const day = new Date(date.getTime() + offset * 86400000)
    return day.toLocaleDateString('zh-TW', {
      month: 'numeric',
      day: 'numeric',
      weekday: 'short',
      timeZone: 'Asia/Taipei',
    })
  })
}

// Six camera positions, ordered from the open areas through the common hall.
export const tour = [0, 1, 5, 4, 2, 3]
export const codes = ['living', 'dining', 'bedroom', 'study', 'bath', 'hall']
export const rooms = (layout: Layout) => [...plans[layout].rooms, '衛浴', '走廊']
export const captions = (layout: Layout) => [
  ...plans[layout].captions,
  '洗手台與馬桶沿牆配置，玻璃隔出淋浴區。',
  '臥室與衛浴各自開向共用走廊。',
]

export type Terms = { deposit: number; years: number; rate: number }
export const standard: Terms = { deposit: 25, years: 30, rate: 2.3 }
export function mortgage(home: Home, terms: Terms) {
  const { deposit, years, rate } = terms
  const down = Math.round((home.price * 10000 * deposit) / 100)
  const principal = home.price * 10000 - down
  const months = years * 12
  const r = rate / 1200
  // Amortizing loan. Round only for display, not during compounding.
  const monthly = r ? (principal * r) / (1 - Math.pow(1 + r, -months)) : principal / months
  const interest = Math.round(monthly * months - principal)
  return { down, principal, monthly: Math.round(monthly), interest, total: down + principal + interest }
}

export type VisitRecord = Visit & {
  status: '已預約' | '已改期' | '已取消'
  count: number
  intent: string
  reference: string
}
export const intents = ['看格局與動線', '採光與通風', '建材與設備', '付款與貸款']
export const visitsKey = 'hinata.visits.v2'
export function loadHistory(): VisitRecord[] {
  try {
    const rows: VisitRecord[] = JSON.parse(sessionStorage.getItem(visitsKey) ?? '[]')
    if (!Array.isArray(rows)) return []
    return rows.flatMap((v, i) => {
      const home = homes.find((h) => h.id === v?.home?.id)
      if (
        !home?.available ||
        typeof v.day !== 'string' ||
        !times.includes(v.time) ||
        !intents.includes(v.intent) ||
        typeof v.reference !== 'string' ||
        !Number.isInteger(v.count) ||
        v.count < 1 ||
        v.count > 5 ||
        !['已預約', '已改期', '已取消'].includes(v.status) ||
        (i > 0 && v.status === '已預約')
      )
        return []
      return [{ ...v, home }]
    })
  } catch {
    /* Fallback to in-memory bookings. */
  }
  return []
}
export function fullAt(day: string, dates: string[]) {
  return times[(dates.indexOf(day) + 1) % times.length]
}
export function book(history: VisitRecord[], date: Visit, count: number, intent: string, dates: string[]) {
  const previous = history[0]?.status === '已預約' ? history[0] : undefined
  if (
    !date.home.available ||
    !intents.includes(intent) ||
    !dates.includes(date.day) ||
    !times.includes(date.time) ||
    date.time === fullAt(date.day, dates) ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 5
  )
    return history
  if (
    previous &&
    previous.home.id === date.home.id &&
    previous.day === date.day &&
    previous.time === date.time &&
    previous.count === count &&
    previous.intent === intent
  )
    return history
  const sequence = String(history.length + 1).padStart(3, '0')
  const latest: VisitRecord = {
    ...date,
    count,
    intent,
    status: '已預約',
    reference: 'HN-' + date.home.id + '-' + sequence,
  }
  return [latest, ...history.map((v, i) => (!i && previous ? { ...v, status: '已改期' as const } : v))]
}
