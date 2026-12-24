import orbit from './orbit.webp'
import pier from './pier.webp'
import south from './south.webp'

export const films = [
  {
    id: 'pier',
    title: '零號碼頭',
    english: 'Pier Zero',
    still: pier,
    alt: '雨夜，拖船船長握著無線電，望向岸邊的燈火',
    hall: 1,
    system: 'Dolby 7.1',
    genre: '懸疑',
    minutes: 112,
    rating: '輔 15 級',
    language: '國語、台語',
    director: '葉其文',
    cast: '徐若芸、林天禾、莊以修',
    line: '失聯六年的父親，今夜在無線電裡喊了她的名字。',
    story:
      '颱風夜，拖船船長程青在封港前接到最後一份委託。她得把一艘無人的漁船拖回早已拆除的零號碼頭。航行途中，一個熟悉的聲音從廢棄頻道傳來，指引她偏離航線。',
    remaining: [
      [0, 17, 0],
      [47, 31, 14],
      [3, 43, 34],
    ],
    fare: 320,
    times: ['13:10', '18:20', '21:00'],
  },
  {
    id: 'orbit',
    title: '暮星之際',
    english: 'Orbit N° 9',
    still: orbit,
    alt: '太空旅人站在岩岸上望向兩顆星球之間的落日',
    hall: 3,
    system: 'Dolby Atmos',
    genre: '科幻',
    minutes: 128,
    rating: '輔 12 級',
    language: '英語',
    director: '安妮・韋斯特',
    cast: '卡雅・穆爾、德瑞克・班克斯',
    line: '只剩一次日落，她必須決定要把誰的記憶送回地球。',
    story:
      '一場繞行九年的救援任務來到終點。地質學家黎獨自登陸被判定無人生還的殖民星，沿著海面上一列熄滅的信標，找到另一段不曾離開的時間。',
    remaining: [
      [0, 27, 12],
      [41, 53, 30],
      [30, 35, 47],
    ],
    fare: 340,
    times: ['14:20', '18:40', '21:30'],
  },
  {
    id: 'south',
    title: '南向三公里',
    english: 'Southbound',
    still: south,
    alt: '海邊的老車行，姊姊坐著吃冰棒，弟弟在修一輛紅色機車',
    hall: 2,
    system: '數位 2D',
    genre: '劇情',
    minutes: 96,
    rating: '普遍級',
    language: '國語、台語',
    director: '楊知夏',
    cast: '江槐、方晴安',
    line: '回家只要三公里，姊弟倆卻繞了一整個夏天。',
    story:
      '一九九五年夏天，阿南回東海岸處理老車行的頂讓。分開十多年的姊弟約好，只要修好母親留下的紅色機車，就一起騎回外婆家。誰都沒想到，最難找的是一顆小小的螺絲。',
    remaining: [
      [0, 19, 28],
      [24, 31, 0],
      [47, 18, 39],
    ],
    fare: 280,
    times: ['12:00', '16:10', '19:30'],
  },
]
export type Film = (typeof films)[number]
export const dates = ['04/16（五）', '04/17（六）', '04/18（日）']
export const snacks = [
  { name: '海鹽爆米花', description: '中桶・現爆玉米佐薄鹽', price: 95 },
  { name: '蜂蜜檸檬茶', description: '冰飲・500 ml', price: 65 },
  { name: '雙人分享餐', description: '大桶爆米花 1 份、檸檬茶 2 杯', price: 240 },
]
export const payments = ['示範信用卡', '行動支付'] as const
export const rows = [...'ABCDEFGH']
export const seats = Array.from({ length: 10 }, (_, i) => i + 1)
const all = rows.flatMap((row) => seats.map((n) => row + n))
const pattern = [
  '.......xx.',
  '..xx......',
  'xx....xx..',
  '..xxx...xx',
  'xx....xx..',
  '...xxx..xx',
  '..xx..x...',
  '......xx..',
]
export const maxSeats = 6
export const holdTime = 5 * 60 * 1000
export const dollars = (n: number) => 'NT$ ' + n.toLocaleString('zh-TW')
const slot = (start: string, minutes: number) => {
  const [hr, min] = start.split(':').map(Number)
  const at = hr * 60 + min + minutes
  return String(Math.floor(at / 60)).padStart(2, '0') + ':' + String(at % 60).padStart(2, '0')
}

export function screening(film: Film, day: number, index: number) {
  const time = film.times[index]
  return {
    id: [film.id, day, index].join('-'),
    film,
    day,
    index,
    time,
    ends: slot(time, film.minutes),
    past: day === 0 && index === 0,
    label: dates[day] + ' ' + time,
  }
}
export type Show = ReturnType<typeof screening>
const programme = films.flatMap((f) => dates.flatMap((_, d) => f.times.map((_, i) => screening(f, d, i))))
export const findShow = (id: string) => programme.find((show) => show.id === id)

export type Selection = { show: string; chosen: string[]; discounts: number; food: number[]; until: number }
export type Ticket = Selection & {
  code: string
  amount: number
  method: (typeof payments)[number]
  refunded: boolean
}
export type Cart = { tickets: Ticket[]; draft?: Selection }
export const storageKey = 'frame.boxoffice.v1'

export function vacant(show: Show, tickets: Ticket[]) {
  // Each room has a fixed layout. Inventory belongs to a specific screening.
  const occupied = new Set(tickets.filter((t) => !t.refunded && t.show === show.id).flatMap((t) => t.chosen))
  const capacity = show.film.remaining[show.day][show.index]
  if (!capacity) return []
  if (show.id === 'pier-2-0') return ['B2', 'D8', 'F5'].filter((id) => !occupied.has(id))
  const seed = ((show.day + 2) % 3) * 3 + ((show.index + 2) % 3) + films.indexOf(show.film) * 4 - 4
  const offset = (seed + 80) % 80
  const available = all.filter(
    (_, i) => pattern[(Math.floor(i / 10) + 3 * offset) % 8][(i + offset) % 10] !== 'x',
  )
  // Group the initial bookings in twos. Truncate before subtracting local
  // sales so that buying and refunding a seat can only change that seat.
  const adjacent = pairs(new Set(available))[0] ?? []
  const ranking = available
    .map((id, i) => ({ id, rank: (Math.floor(i / 2) * 37 + offset) % 83 }))
    .sort((a, b) => a.rank - b.rank)
  const offered = [...new Set([...adjacent, ...ranking.map((x) => x.id)])].slice(0, capacity)
  return all.filter((id) => offered.includes(id) && !occupied.has(id))
}
export function pairs(free: Set<string>) {
  return [...'EFDCBGHA'].flatMap((row) =>
    [5, 4, 6, 3, 7, 1, 9]
      .filter((n) => free.has(row + n) && free.has(row + (n + 1)))
      .map((n) => [row + n, row + (n + 1)]),
  )
}
export function selection(show: Show, tickets: Ticket[], suggest = true): Selection {
  const available = vacant(show, tickets)
  const chosen = suggest ? (pairs(new Set(available))[0] ?? available.slice(0, 1)) : []
  return { show: show.id, chosen, discounts: 0, food: [0, 0, 0], until: 0 }
}
export function valid(show: Show, draft: Selection, tickets: Ticket[]) {
  const free = vacant(show, tickets)
  return (
    !show.past &&
    draft.show === show.id &&
    draft.chosen.length > 0 &&
    draft.chosen.length <= maxSeats &&
    new Set(draft.chosen).size === draft.chosen.length &&
    draft.chosen.every((id) => free.includes(id)) &&
    Number.isInteger(draft.discounts) &&
    draft.discounts >= 0 &&
    draft.discounts <= draft.chosen.length &&
    draft.food.length === snacks.length &&
    draft.food.every((n) => Number.isInteger(n) && n >= 0 && n <= 6)
  )
}
export function bill(show: Show, draft: Selection) {
  const regular = draft.chosen.length - draft.discounts
  const items = [
    { name: '全票', count: regular, price: show.film.fare, seats: draft.chosen.slice(0, regular) },
    {
      name: '優待票',
      count: draft.discounts,
      price: show.film.fare - 40,
      seats: draft.chosen.slice(regular),
    },
    ...snacks.map((snack, i) => ({ ...snack, count: draft.food[i], seats: undefined })),
  ].filter((i) => i.count > 0)
  return { items, total: items.reduce((sum, i) => sum + i.count * i.price, 0) }
}
export function purchase(cart: Cart, show: Show, method: Ticket['method'], now: number): Cart {
  const { draft, tickets } = cart
  if (
    !draft ||
    !payments.includes(method) ||
    !Number.isFinite(draft.until) ||
    draft.until <= now ||
    !valid(show, draft, tickets)
  )
    throw new Error('選位已失效，請返回座位圖重新確認。')
  const ticket: Ticket = {
    ...draft,
    code: 'FM-' + String(23561 + tickets.length),
    method,
    amount: bill(show, draft).total,
    refunded: false,
  }
  return { tickets: [ticket, ...tickets] }
}
export function refund(cart: Cart, code: string): Cart {
  const ticket = cart.tickets.find((t) => t.code === code)
  if (!ticket || ticket.refunded) throw new Error('這筆訂單無法退票。')
  return { ...cart, tickets: cart.tickets.map((t) => (t === ticket ? { ...t, refunded: true } : t)) }
}
export function loadCart(): Cart {
  try {
    const cart: Cart = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (!cart || !Array.isArray(cart.tickets)) return { tickets: [] }
    const tickets: Ticket[] = []
    for (const t of cart.tickets.slice().reverse()) {
      const film = findShow(t.show)
      if (
        !film ||
        !Array.isArray(t.chosen) ||
        !Array.isArray(t.food) ||
        !valid(film, t, tickets) ||
        !payments.includes(t.method) ||
        typeof t.refunded !== 'boolean' ||
        t.code !== 'FM-' + (23561 + tickets.length) ||
        t.amount !== bill(film, t).total
      )
        return { tickets: [] }
      tickets.unshift(t)
    }
    const { draft } = cart
    const show = draft && findShow(draft.show)
    if (
      draft &&
      show &&
      Array.isArray(draft.chosen) &&
      Array.isArray(draft.food) &&
      Number.isFinite(draft.until) &&
      valid(show, draft, tickets)
    )
      return { tickets, draft }
    if (draft && show && Array.isArray(draft.chosen) && !draft.chosen.length)
      return { tickets, draft: selection(show, tickets, false) }
    return { tickets }
  } catch {
    /* In restricted browsing contexts the current visit still works. */
  }
  return { tickets: [] }
}
