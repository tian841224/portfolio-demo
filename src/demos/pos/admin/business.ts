import { line, ticket, totals, type Receipt, type Ticket } from '../../../features/pos.ts'
import { items as drinks } from '../cafe/menu.ts'
import { items as burgers, burgerUsage } from '../kiosk/menu.ts'
import type { Kind } from './data.ts'
import { dishes } from '../restaurant/menu.ts'

export type Section = 'settlement' | 'access' | 'designers' | 'calendar' | 'services' | 'products' | 'pickup' | 'overview' | 'reports' | 'stock' | 'settings' | 'orders' | 'kitchen' | 'menu' | 'bookings' | 'crm' | 'billing' | 'bom' | 'staff' | 'hq' | 'devices'
export type Member = { name: string, id: string, points: number, visits: number, spend: number, line: boolean }
export const members: Member[] = [
  { name: '林以安', id: 'M0128', points: 86, visits: 18, spend: 18560, line: true },
  { name: '許家銘', id: 'M0215', points: 32, visits: 7, spend: 7420, line: true },
  { name: '黃宜婷', id: 'M0319', points: 16, visits: 3, spend: 3280, line: false },
  { name: '周柏宇', id: 'M0442', points: 4, visits: 1, spend: 460, line: true },
]
export function reward(ticket: Ticket) {
  // 退換貨依原單尚未退回的總額核算，避免每次部分退貨都扣到整點。
  const meta = 'after' in ticket ? ticket.after as { pointChange?: number } : undefined
  return meta?.pointChange ?? Math.floor(totals(ticket).total / 100)
}
export function profile(m: Member, receipts: Receipt[]) {
  const sales = receipts.filter(r => r.member === m.id)
  return {
    ...m, sales, visits: m.visits + sales.filter(s => !('after' in s.ticket)).length,
    points: m.points + sales.reduce((n, r) => n + reward(r.ticket), 0),
    spend: m.spend + sales.reduce((n, r) => n + totals(r.ticket).total, 0),
  }
}

export type Recipes = Record<number, Record<string, number>>
export const recipes: Recipes = {
  0: { R01: .15 }, 1: { R02: .12 }, 2: { R09: 3 }, 3: { R05: .1 }, 4: { R03: .16 },
  5: { R10: .18 }, 6: { R04: .5, R06: .012 }, 7: { R08: .01 }, 8: { R07: .05 },
}

export function ingredients(order: Ticket, bom: Recipes) {
  const used: Record<string, number> = {}
  for (const entry of order.lines) {
    const { item, qty, extra } = entry
    const formula = ['手作漢堡','超值套餐','酥炸點心','沁涼飲品'].includes(item.category)
      ? burgerUsage(entry, bom) : { ...bom[item.photo] }
    if (extra && item.extra?.[0]==='換燕麥奶' && formula.C02) {
      formula.C03 = (formula.C03||0) + formula.C02
      delete formula.C02
    }
    for (const [key, amount] of Object.entries(formula)) {
      used[key] = (used[key] ?? 0) + qty * amount
    }
  }
  return used
}

export const channels = ['Uber Eats', 'foodpanda', 'LINE OA', 'Google', '桌邊掃碼', '掃碼外帶', '訂餐網站'] as const
export type Channel = typeof channels[number]
export type Stage = '待接單' | '製作中' | '待交付' | '已完成' | '已取消'
export interface WebOrder {
  bill: Ticket, source: Channel, stage: Stage, name: string, time: string, due: string,
  member?: string, method: Receipt['method'], invoice: string
}
function sample(id: string, source: Channel, service: string, name: string, time: string, due: string, stage: Stage, ids: number[], note = '', member?: string): WebOrder {
  return { bill: { ...ticket(id, service, ids.map(i => line(dishes[i]))), note }, source, name, time, due, stage, member, method: '行動支付', invoice: '雲端載具' }
}
export const newOrders = [
  sample('U318', 'Uber Eats', '外送', '王小姐', '12:08', '12:28', '待接單', [6, 2, 5], '餐具 2 份，醬汁分開'),
  sample('L127', 'LINE OA', '預約自取', '林以安', '12:05', '12:45', '待接單', [0, 1, 8], '到店自取', 'M0128'),
  sample('F094', 'foodpanda', '外送', '張先生', '12:02', '12:22', '製作中', [4, 3], '不需餐具'),
  sample('Q083', '掃碼外帶', '外帶', '陳小姐', '11:55', '12:15', '製作中', [2, 6]),
  sample('W052', '訂餐網站', '宅配', '許家銘', '11:42', '明日', '待交付', [6, 0], '台北市信義區・示範地址', 'M0215'),
  sample('T086', '桌邊掃碼', 'A01 桌', '內用', '11:32', '11:52', '待交付', [3, 5]),
]
export const stations = ['熱台', '冷台', '飲品甜點']
export const stationOf = (category: string) => ['前菜','甜點'].includes(category) ? 1 : ['甘味飲品','非咖啡','咖啡','沁涼飲品'].includes(category) ? 2 : 0
export const prepKey = (t: Ticket, station: number) => t.number + '/' + station + '/' + t.lines
  .filter(l => stationOf(l.item.category) === station)
  .map(l => [l.item.photo, l.variant, l.extra, l.qty].join('.')).join('-') + '/' + t.note
export const clock = () => new Date().toTimeString().slice(0,5)
export const connected = { 'Uber Eats': true, foodpanda: true, 'LINE OA': true, Google: true, 'ERP': false, '人資薪資': false, '刷卡機': true, '行動支付': true, '錢箱': true, '掃碼器': true, '電子發票': true, '熱台出單機': true, '冷台出單機': true, '飲品甜點出單機': true }
export type Devices = typeof connected
export function activeChannel(ch: string, devices: Devices) {
  return devices[ch as keyof Devices] !== false
}
export type Booking = { id: number, day: string, time: string, name: string, guests: number, source: string, table: string, status: '待確認' | '已確認' | '已入座' | '已取消' | '已結清' | '候補中' | '保留中' | '已失效' | '未到店',
  member?: string, guestSite?: boolean, area?: string, until?: number }
export const bookings: Booking[] = [
  { id: 1, day: '今天', time: '12:30', name: '林以安', guests: 2, source: 'Google', table: 'A02', status: '已確認', member: 'M0128' },
  { id: 2, day: '今天', time: '13:00', name: '黃小姐', guests: 4, source: 'LINE OA', table: 'A04', status: '待確認' },
  { id: 3, day: '今天', time: '18:30', name: '蘇先生', guests: 6, source: '訂餐網站', table: 'B02', status: '已確認' },
  { id: 4, day: '明天', time: '19:00', name: '許家銘', guests: 4, source: 'Google', table: 'C01', status: '待確認', member: 'M0215' },
]
export type Shift = { name: string, start: string, end: string }
export const minutes = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3))
export function duration(s: Shift, now: string) {
  const d = minutes(s.end || now) - minutes(s.start)
  return d < 0 ? 1440 + d : d
}
export const invoiceId = (id: string) => 'DEMO-' + id

export const hasKitchen = (kind: Kind) => ['restaurant','cafe','kiosk'].includes(kind)
export const isCounter = (kind: Kind) => kind==='cafe' || kind==='kiosk'
export const catalog = (kind: Kind) => kind==='cafe' ? drinks : kind==='kiosk' ? burgers : dishes
export function formula(kind: Kind): Recipes {
  if (kind==='cafe') return {
    0:{C01:.018,C02:.18},1:{C01:.018},2:{C05:.04,C02:.18},3:{C04:1},4:{C01:.018,C03:.18},5:{C06:1},
    6:{C01:.018,C02:.12},7:{C07:1},8:{C08:1},9:{C01:.018},10:{C09:1},11:{C10:1},
  }
  if (kind==='kiosk') return {
    0:{B01:1,B02:1},1:{B01:1,B03:1},2:{B01:1,B02:2},3:{B01:1,B02:1},4:{B04:.12},5:{B07:.12},6:{B08:.14},7:{B09:.18},
    8:{B06:1},9:{B06:1},10:{B06:1},11:{B06:1},12:{B01:1,B03:1,B04:.12,B06:1},13:{B01:1,B05:1,B04:.12,B06:1},
  }
  return recipes
}
export function incoming(kind: Kind): WebOrder[] {
  if (!isCounter(kind)) return kind==='restaurant' ? newOrders : []
  const products=catalog(kind)
  const combinations=kind==='cafe' ? [[0,3],[2,8],[4,5],[1,11],[6,3]] : [[12,5],[0,4,8],[13,6],[1,7,9],[2,4,10]]
  return newOrders.slice(0,5).map((o,i)=>({...o,bill:{...o.bill,lines:combinations[i].map(j=>line(products[j])),note:i===0?'請分袋包裝':''}}))
}
