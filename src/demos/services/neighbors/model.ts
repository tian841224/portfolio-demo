// September 8, 2027 is Wednesday. Hours are local, from midnight that day.
export const store = 'court.owners.1'
export const first = 13
export const last = 4 * 24 + 21
export const days = Array.from({ length: 7 }, (_, i) => i)
export const periods = Array.from({ length: 13 }, (_, i) => i + 9)
export const roomSlots = days.flatMap((d) => periods.map((h) => d * 24 + h))
export const homes = [
  { label: 'A 棟 8 樓 2 號', key: 'A-802', name: '吳以安', friends: ['周靖文', '徐子安'], points: 30 },
  { label: 'B 棟 6 樓 1 號', key: 'B-601', name: '楊書齊', friends: ['何家宇', '高彥君'], points: 26 },
  { label: 'A 棟 3 樓 1 號', key: 'A-301', name: '宋婉竹', friends: ['郭子儀', '鄭若廷'], points: 24 },
  { label: 'B 棟 9 樓 3 號', key: 'B-903', name: '游振翔', friends: ['羅文婷', '謝文博'], points: 24 },
]
export const rooms = [
  {
    name: '閱覽包廂',
    location: '一樓中庭旁',
    size: 4,
    cost: 4,
    slug: 'reading',
    alt: '綠蔭旁的閱覽室，小型木桌與四張單椅',
    features: '窗邊四人桌、插座與共用書櫃',
    rule: '請降低音量，離開前將書歸位。',
    faults: ['閱讀燈閃爍', '桌椅鬆動', '冷氣無法啟動'],
  },
  {
    name: '琴房',
    location: '二樓東側',
    size: 2,
    cost: 6,
    slug: 'piano',
    alt: '隔音牆前的黑色直立鋼琴與琴椅',
    features: '直立鋼琴、隔音牆與琴椅',
    rule: '請勿將水杯或物品放在琴上。',
    faults: ['琴鍵卡住', '踏板異音', '琴椅不穩'],
  },
  {
    name: '桌球室',
    location: '地下一樓',
    size: 4,
    cost: 6,
    slug: 'table',
    alt: '桌球室的藍色球桌與紅色球拍',
    features: '標準球桌、球拍與球網',
    rule: '穿著室內運動鞋，器材使用後請歸位。',
    faults: ['球網鬆脫', '球桌腳輪故障', '地板破損'],
  },
  {
    name: '視聽室',
    location: '二樓西側',
    size: 6,
    cost: 8,
    slug: 'cinema',
    alt: '深色座椅與前方的投影布幕',
    features: '投影機、環繞音響與六人座',
    rule: '離場時關閉電源，請勿攜帶飲食。',
    faults: ['無法投影', '音響沒有聲音', '照明故障'],
  },
]
export const roomImage = (room: number) => './neighbors/' + rooms[room].slug + '.webp'
export const services = [
  { name: '常溫', zone: '信件架', prefix: 'A', count: 8, limit: 168 },
  { name: '冷藏', zone: '冷藏櫃', prefix: 'C', count: 4, limit: 24 },
  { name: '大型', zone: '大件區', prefix: 'L', count: 3, limit: 168 },
]
export const couriers = [
  { name: '安達宅配', types: [0, 1, 2] },
  { name: '好鮮快送', types: [1] },
  { name: '里鄰郵局', types: [0] },
  { name: '木目物流', types: [0, 2] },
]
export const expiredReasons = ['住戶要求退回', '保管逾期未領', '收件資訊有誤']
export const staff = ['水電組', '物業維護組', '器材維修組']
export const results = ['已更換故障零件', '已調整並測試正常', '已固定鬆脫處']
export const grantHours = [2, 6, 12, 24]
export const pad = (n: number) => String(n).padStart(2, '0')
export const localDay = (n: number) => Math.floor(n / 24)
export const localHour = (n: number) => ((n % 24) + 24) % 24
export const hour = (n: number) => pad(localHour(n)) + ':00'
export const shortDate = (d: number) => (d < -7 ? '8/' + (39 + d) : '9/' + (8 + d))
export const dayName = (d: number) => '週' + '三四五六日一二'[((d % 7) + 7) % 7]
export const stamp = (n: number) => shortDate(localDay(n)) + ' ' + hour(n)
export const relative = (now: number, d: number) =>
  d === localDay(now) ? '今天' : d === localDay(now) + 1 ? '明天' : dayName(d)
export const range = (at: number, until = at + 1) => hour(at) + ' – ' + hour(until)
export const slotLabel = (at: number, until = at + 1) => shortDate(localDay(at)) + ' ' + range(at, until)
export const parcelCode = (id: number) => 'Q' + String(id).padStart(4, '0')
export const repairCode = (id: number) => 'M' + String(id).padStart(3, '0')
export const roomCode = (id: number) => 'B' + String(id).padStart(3, '0')
export const receipt = (id: number) => String(742000 + id)
export const locker = (type: number, idx: number) => services[type].prefix + pad(idx + 1)
export const cells = (type: number) => Array.from({ length: services[type].count }, (_, i) => locker(type, i))
export const valid = (arr: ReadonlyArray<unknown>, index: number) =>
  Number.isInteger(index) && index >= 0 && index < arr.length
export function requireThat(ok: unknown, why: string): asserts ok {
  if (!ok) throw Error(why)
}

export type Event = { at: number; text: string }
export type Share = { to: number; at: number; until: number; key: string; revoked?: number }
export type Parcel = {
  id: number
  unit: number
  type: number
  courier: number
  cell: string
  at: number
  shares: Share[]
  trail: Event[]
  reminded?: number
  closed?: { at: number; picker?: string; reason?: number }
}
export type Booking = {
  id: number
  unit: number
  room: number
  at: number
  party: number
  trail: Event[]
  cancel?: '住戶取消' | '停用退點'
}
export type Stop = { id: number; room: number; from: number; to: number; job?: number; released?: number }
export type Job = {
  id: number
  unit: number
  room: number
  issue: number
  status: '待受理' | '已排修' | '維修中' | '待驗收' | '已結案'
  trail: Event[]
  team?: number
  stop?: number
}
export type Estate = { now: number; parcels: Parcel[]; bookings: Booking[]; stops: Stop[]; jobs: Job[]; serial: number }
export const mark = (at: number, text: string): Event => ({ at, text })
function packageAt(id: number, unit: number, type: number, courier: number, index: number, at: number): Parcel {
  const cell = locker(type, index)
  return { id, unit, type, courier, cell, at, shares: [], trail: [mark(at, '管理室代收，放在 ' + cell)] }
}
function booked(id: number, unit: number, room: number, at: number, party: number): Booking {
  return {
    id,
    unit,
    room,
    at,
    party,
    trail: [mark(first - 6, '已預約 ' + slotLabel(at) + '，扣除 ' + rooms[room].cost + ' 點')],
  }
}
export function initial(): Estate {
  return {
    now: first,
    serial: 0,
    parcels: [
      packageAt(718, 0, 0, 2, 4, 12),
      packageAt(717, 1, 2, 3, 0, 10),
      packageAt(716, 3, 0, 0, 6, 9),
      packageAt(715, 0, 1, 1, 1, -7),
      packageAt(714, 2, 1, 0, 3, -16),
      packageAt(713, 1, 0, 0, 1, -41),
      packageAt(712, 3, 0, 2, 3, -161),
    ],
    bookings: [
      booked(156, 0, 0, 18, 3),
      booked(155, 1, 0, 19, 2),
      booked(154, 2, 3, 20, 4),
      booked(153, 3, 2, 42, 2),
      booked(152, 0, 1, 40, 1),
      booked(151, 1, 2, 16, 2),
    ],
    stops: [],
    jobs: [
      { id: 41, unit: 2, room: 2, issue: 0, status: '待受理', trail: [mark(11, '住戶報修 · 球網鬆脫')] },
      {
        id: 40,
        unit: 0,
        room: 3,
        issue: 2,
        status: '已結案',
        trail: [
          mark(-73, '住戶報修 · 照明故障'),
          mark(-71, '水電組到場'),
          mark(-70, '已更換故障零件，重新開放'),
          mark(-50, '住戶驗收完成'),
        ],
      },
    ],
  }
}
