// 以 2026 年 10 月 1 日為第 1 天，跨月由 UTC 日期換算。房晚採 [入住日, 退房日)。
export const today = 7
export const lastNight = 25
export const nights = (start: number, count: number) => Array.from({ length: count }, (_, i) => start + i)
export const date = (day: number) => new Date(Date.UTC(2026, 9, day))
export const weekday = (day: number) => '日一二三四五六'[date(day).getUTCDay()]
export const pad = (n: number) => String(n).padStart(2, '0')
export const shortDate = (day: number) => pad(date(day).getUTCMonth() + 1) + '/' + pad(date(day).getUTCDate())
export const currency = (amount: number) => 'NT$ ' + amount.toLocaleString('zh-TW')

export const types = [
  { name: '庭院雙人房', beds: '一大床', capacity: 2, rate: 3600, floor: 2 },
  { name: '海景雙床房', beds: '兩小床', capacity: 2, rate: 4800, floor: 3 },
  { name: '露台家庭房', beds: '兩大床', capacity: 4, rate: 7600, floor: 5 },
]
export const rooms = types.flatMap(type => [1, 2, 3].map(no => ({ ...type, no: type.floor * 100 + no })))
export const roomByNo = (no: number) => rooms.find(room => room.no === no)!
export type Visit = {
  id: number
  room: number
  name: string
  from: number
  to: number
  guests: number
  note: string
  state: 'booked' | 'in' | 'out' | 'cancelled'
}
export const labels = { in: '入住中', arriving: '今日抵達', booked: '已預訂', out: '已退房', cancelled: '已取消' }
export const status = (visit: Visit) => visit.state === 'booked' && visit.from === today ? 'arriving' : visit.state
export const covers = (v: Visit, day: number) => v.state !== 'cancelled' && v.from <= day && day < v.to
export const overlap = (visits: Visit[], room: number, from: number, to: number) =>
  visits.find(v => v.room === room && v.state !== 'cancelled' && from < v.to && v.from < to)
export const occupant = (visits: Visit[], room: number) => visits.find(v => v.room === room && v.state === 'in')
export const price = (v: Visit) => roomByNo(v.room).rate * (v.to - v.from)

type Sample = [number, string, number, number, number, string?]
const records: Sample[] = [
  [201, '蔡依庭', 3, 7, 2], [201, '楊書妤', 7, 9, 2, '慶生，請準備手寫卡片'], [201, '高子晴', 10, 13, 2],
  [202, '陳奕安', 5, 8, 2, '需要兩顆低枕'], [202, '王沛慈', 9, 11, 1],
  [203, '鄭國誠', 3, 6, 1], [203, '洪佳穎', 6, 10, 2], [203, '吳智偉', 11, 12, 2],
  [301, '梁家豪', 4, 6, 2], [301, '徐語彤', 9, 12, 2, '素食早餐 1 份'],
  [302, '林若晴', 6, 9, 2], [302, '張晨宇', 10, 12, 2],
  [303, '江可欣', 5, 7, 2], [303, '蘇柏勳', 8, 11, 2],
  [501, '曾承翰', 2, 5, 3], [501, '許家瑜', 7, 10, 4, '加備兒童澡盆'],
  [502, '黃于珊', 5, 9, 3, '早餐需兒童座椅'], [502, '周博文', 10, 14, 4],
  [503, '沈立偉', 4, 6, 3], [503, '楊孟庭', 7, 8, 3], [503, '劉宜蓁', 9, 11, 4],
  [202, '杜冠廷', 12, 14, 1], [303, '李心瑜', 13, 17, 2], [501, '朱世文', 15, 18, 3],
  [302, '何念慈', 18, 22, 2], [201, '蘇顥仁', 19, 21, 2], [503, '江俊傑', 23, 26, 4],
]
export const initial: Visit[] = records.map(([room, name, from, to, guests, note = ''], index) => ({
  id: 3101 + index, room, name, from, to, guests, note,
  state: from >= today ? 'booked' : to < today ? 'out' : 'in',
}))
