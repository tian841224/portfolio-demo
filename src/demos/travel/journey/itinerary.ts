// 街區座標僅適用於手繪示意圖，1 單位約 5 公尺。
export type Place = {
  name: string
  area: string
  x: number
  y: number
  opens: number
  closes: number
  mins: number
  cost: number
  note: string
}
export const places: Place[] = [
  {
    name: '林鐵車庫園區',
    area: '林森西路',
    x: 262,
    y: 163,
    opens: 480,
    closes: 1080,
    mins: 75,
    cost: 0,
    note: '從南側入口沿著舊車棚走。找找亮紅柴油機車前方的白色折線，留意車庫內仍在使用的軌道。',
  },
  {
    name: '北門驛',
    area: '忠孝路',
    x: 418,
    y: 82,
    opens: 540,
    closes: 1020,
    mins: 30,
    cost: 0,
    note: '站外細看木板牆與老窗框，從月台邊的通道望向山線。進站前請確認開放範圍。',
  },
  {
    name: '林森路火雞肉飯',
    area: '林森東路',
    x: 496,
    y: 188,
    opens: 660,
    closes: 870,
    mins: 60,
    cost: 125,
    note: '火雞肉片鋪在飯上，先拌少許油蔥再配醃蘿蔔。午間留些排隊時間。',
  },
  {
    name: '檜意森活村',
    area: '共和路',
    x: 378,
    y: 178,
    opens: 600,
    closes: 1080,
    mins: 105,
    cost: 180,
    note: '沿木柵與小徑穿過日式宿舍群。靠近大樹的一側有陰影，適合在這裡歇腳。',
  },
  {
    name: '東市場',
    area: '中正路',
    x: 381,
    y: 330,
    opens: 390,
    closes: 780,
    mins: 75,
    cost: 135,
    note: '從騎樓轉進市場大廳，早餐留給米糕和一碗湯。現金和零錢比刷卡更方便。',
  },
  {
    name: '嘉義公園',
    area: '啟明路',
    x: 653,
    y: 247,
    opens: 360,
    closes: 1080,
    mins: 90,
    cost: 0,
    note: '挑一段大榕樹下的步道走，沿途看看盤根，想休息可以在長椅坐一會兒。',
  },
  {
    name: '成仁街布丁',
    area: '成仁街',
    x: 312,
    y: 264,
    opens: 720,
    closes: 1050,
    mins: 60,
    cost: 210,
    note: '老街屋的玻璃窗邊有一排座位。配一杯冷泡茶，焦糖布丁吃到最後一口也清爽。',
  },
  {
    name: '嘉義市立美術館',
    area: '廣寧街',
    x: 107,
    y: 365,
    opens: 540,
    closes: 1020,
    mins: 105,
    cost: 50,
    note: '留意舊倉庫的木桁架和牆上的自然光。離車站很近，回程前還有時間逛選書。',
  },
  {
    name: '嘉義市立博物館',
    area: '忠孝路',
    x: 285,
    y: 86,
    opens: 540,
    closes: 1020,
    mins: 90,
    cost: 50,
    note: '把林業故事移進室內。從木都的生活史認識森林鐵路，依現場展出內容安排停留。',
  },
  {
    name: '北門驛候車室',
    area: '忠孝路',
    x: 418,
    y: 82,
    opens: 540,
    closes: 1020,
    mins: 30,
    cost: 0,
    note: '從屋簷下看檜木站房與舊窗格，避開濕滑月台。留意工作人員指示。',
  },
  {
    name: '檜木老屋茶席',
    area: '共和路',
    x: 378,
    y: 178,
    opens: 660,
    closes: 1050,
    mins: 75,
    cost: 280,
    note: '挑老屋裡的一方茶席，點一壺山茶。雨天帶把短傘方便走過戶外小徑。',
  },
  {
    name: '嘉義市史蹟資料館',
    area: '嘉義公園內',
    x: 668,
    y: 240,
    opens: 540,
    closes: 1020,
    mins: 75,
    cost: 0,
    note: '從木造迴廊看園區老樹，沿著老照片認識公園的前身。進入室內依現場指示換鞋。',
  },
]
export const alternatives: Record<number, number> = { 0: 8, 1: 9, 3: 10, 5: 11 }
export const station = { name: '嘉義車站', x: 70, y: 271 }
export const dates = ['11 / 07 週六', '11 / 08 週日']
export type Visit = {
  id: number
  wet: boolean
  taxi: boolean
  delay: number
  minutes: number
  price: number
}
export type Day = {
  start: number
  done: number
  visits: Visit[]
  taxiBack: boolean
  returnDelay: number
}
export type Plan = { days: Day[]; room: number; spare: Visit[] }
export function stop(id: number, wet = false): Visit {
  const p = places[wet ? alternatives[id] : id]
  return { id, wet, taxi: id === 6, delay: 0, minutes: p.mins, price: p.cost }
}
export const variant = (v: Visit) => (v.wet ? alternatives[v.id] : v.id)
export const place = (v: Visit) => places[variant(v)]
export function initial(): Plan {
  return {
    room: 1350,
    spare: [],
    days: [
      {
        start: 540,
        done: 0,
        taxiBack: false,
        returnDelay: 0,
        visits: [0, 1, 2, 3].map((i) => stop(i)),
      },
      {
        start: 510,
        done: 0,
        taxiBack: false,
        returnDelay: 0,
        visits: [4, 5, 6, 7].map((i) => stop(i)),
      },
    ],
  }
}
const pad = (n: number) => String(n).padStart(2, '0')
export const time = (n: number) => pad(Math.floor(n / 60)) + ':' + pad(n % 60)
export const money = (n: number) => '$' + n.toLocaleString('zh-TW')
export const km = (m: number) => (m / 1000).toFixed(1) + ' km'
export const range = (p: Place) => time(p.opens) + ' – ' + time(p.closes)
export const two = (i: number) => pad(i + 1)
type Point = { x: number; y: number }
export function leg(a: Point, b: Point, taxi: boolean) {
  const meters = Math.round((Math.hypot(a.x - b.x, a.y - b.y) * 5 * 1.22) / 50) * 50
  const mins = taxi ? 5 + Math.ceil(meters / 350) : Math.ceil(meters / 70)
  const fee = taxi ? 90 + 5 * Math.ceil(Math.max(0, meters - 1200) / 200) : 0
  return { meters, mins, fee, mode: taxi ? '計程車' : '步行' }
}
export function schedule(day: Day) {
  let prev = station,
    clock = day.start,
    meters = 0,
    travel = 0,
    expense = 0,
    walked = 0
  const rows = day.visits.map((v, index) => {
    const p = place(v),
      move = leg(prev, p, v.taxi)
    const depart = clock + v.delay,
      arrive = depart + move.mins
    const enter = Math.max(arrive, p.opens),
      leave = enter + v.minutes
    const wait = enter - arrive
    const conflict = enter >= p.closes ? '抵達時已關閉' : leave > p.closes ? '停留超過開放時間' : ''
    const row = { v, p, index, move, from: prev.name, depart, arrive, enter, leave, wait, conflict }
    prev = p
    clock = leave
    meters += move.meters
    travel += move.fee
    expense += v.price
    if (!v.taxi) walked += move.meters
    return row
  })
  const back = leg(prev, station, day.taxiBack)
  const end = clock + day.returnDelay + back.mins
  const conflicts = rows.filter((r) => r.conflict)
  return {
    rows,
    back,
    end,
    conflicts,
    meters: meters + back.meters,
    walked: walked + (day.taxiBack ? 0 : back.meters),
    travel: travel + back.fee,
    expense,
    total: expense + travel + back.fee,
  }
}
export type Row = ReturnType<typeof schedule>['rows'][number]
export function budget(plan: Plan) {
  const costs = plan.days.map((d) => schedule(d))
  const stops = costs.reduce((s, d) => s + d.expense, 0)
  const travel = costs.reduce((s, d) => s + d.travel, 0)
  return { stops, travel, total: travel + stops + plan.room }
}
export function earlier(day: Day) {
  if (day.done || !schedule(day).conflicts.length) return
  for (let start = day.start - 15; start >= 390; start -= 15) {
    if (!schedule({ ...day, start }).conflicts.length) return start
  }
}
export type Action =
  | { kind: 'timing'; day: number; start: number; taxiBack: boolean }
  | { kind: 'rain'; day: number; wet: boolean }
  | { kind: 'visit'; day: number; index: number; v: Visit; to: number; at: number }
  | { kind: 'finish' | 'delay'; day: number; id: number }
  | { kind: 'park'; day: number; index: number; v: Visit }
  | { kind: 'restore'; day: number; id: number; at: number }
  | { kind: 'room'; cost: number }
function check(condition: unknown, msg = '行程資料不完整，請重新核對。'): asserts condition {
  if (!condition) throw new Error(msg)
}
function integer(n: number, min: number, max: number) {
  return Number.isInteger(n) && n >= min && n <= max
}
export function validate(p: Plan): Plan {
  check(integer(p.room, 0, 30000) && Array.isArray(p.days) && p.days.length === 2)
  const ids: number[] = []
  check(Array.isArray(p.spare) && p.spare.length <= 6)
  const inspect = (v: Visit) => {
    check(integer(v.id, 0, 7) && !ids.includes(v.id))
    check(typeof v.taxi === 'boolean' && typeof v.wet === 'boolean' && (!v.wet || v.id in alternatives))
    check(
      integer(v.minutes, 15, 180) &&
        v.minutes % 15 === 0 &&
        integer(v.price, 0, 10000) &&
        integer(v.delay, 0, 180) &&
        v.delay % 15 === 0,
    )
    ids.push(v.id)
  }
  p.spare.forEach(inspect)
  check(p.spare.every((v) => !v.delay))
  for (const d of p.days) {
    check(
      Array.isArray(d.visits) && d.visits.length >= 1 && d.visits.length <= 7,
      '每天至少要留一個停靠點。',
    )
    check(
      integer(d.start, 390, 960) &&
        d.start % 15 === 0 &&
        integer(d.done, 0, d.visits.length) &&
        typeof d.taxiBack === 'boolean',
    )
    d.visits.forEach(inspect)
    check(
      integer(d.returnDelay, 0, 180) &&
        d.returnDelay % 15 === 0 &&
        (!d.returnDelay || d.done === d.visits.length),
    )
    check(d.visits.slice(d.done + 1).every((v) => !v.delay))
    const route = schedule(d)
    check(route.end < 1440, '當天會超過午夜。請縮短停留或調至另一天。')
    check(route.rows.slice(0, d.done).every((r) => !r.conflict))
  }
  check(ids.length === 8)
  return p
}
export function replaceWeather(v: Visit, wet: boolean) {
  if (v.wet === wet || !(v.id in alternatives)) return v
  const other = stop(v.id, wet)
  return { ...other, taxi: v.taxi, delay: v.delay }
}
export function change(before: Plan, a: Action) {
  const p = structuredClone(before) as Plan
  if (a.kind === 'room') {
    p.room = a.cost
    return validate(p)
  }
  const d = p.days[a.day]
  check(d)
  switch (a.kind) {
    case 'timing':
      check(d.done === 0 || d.start === a.start, '已完成的路段不能更動出發時間。')
      d.start = a.start
      d.taxiBack = a.taxiBack
      break
    case 'visit': {
      const v = d.visits[a.index]
      const target = p.days[a.to]
      check(v && target && v.id === a.v.id && a.v.delay === v.delay)
      check(a.index >= d.done && a.at >= target.done, '已完成的行程不能移動。')
      d.visits.splice(a.index, 1)
      check(integer(a.at, 0, target.visits.length))
      target.visits.splice(a.at, 0, { ...a.v })
      break
    }
    case 'park': {
      const v = d.visits[a.index]
      check(d.visits.length > 1, '每天至少保留一站，可以先從備選放回另一站。')
      check(
        v && v.id === a.v.id && v.delay === a.v.delay && a.index >= d.done,
        '已走訪的站不能移到備選。',
      )
      d.visits.splice(a.index, 1)
      p.spare.push({ ...a.v, delay: 0 })
      break
    }
    case 'restore': {
      const i = p.spare.findIndex((v) => v.id === a.id)
      check(i >= 0 && integer(a.at, d.done, d.visits.length), '請放在尚未走訪的時段。')
      d.visits.splice(a.at, 0, ...p.spare.splice(i, 1))
      break
    }
    case 'rain':
      d.visits = d.visits.map((v, i) => (i < d.done ? v : replaceWeather(v, a.wet)))
      break
    case 'finish':
    case 'delay': {
      const v = d.visits[d.done]
      check(v && v.id === a.id, '下一站已變更，請再次核對。')
      if (a.kind === 'delay') {
        check(v.delay < 180, '這段已延後三小時，請調整行程。')
        v.delay += 15
      } else {
        check(!schedule(d).rows[d.done].conflict, '請先處理開放時間衝突。')
        d.done++
      }
      break
    }
    default:
      throw new Error('無法辨識這項變更。')
  }
  // 延誤屬於當日目前所在位置。改去其他景點或回車站後仍由同一刻出發。
  if (a.kind === 'park' || a.kind === 'restore' || a.kind === 'visit') {
    p.days.forEach((day, i) => {
      const old = before.days[i]
      const delay = old.visits[old.done]?.delay ?? old.returnDelay
      day.returnDelay = day.done === day.visits.length ? delay : 0
      day.visits.forEach((v, index) => {
        if (index >= day.done) v.delay = index === day.done ? delay : 0
      })
    })
  }
  return validate(p)
}
// Numeric tuples omit UI state, storage keys and route history.
const pack = (v: Visit) => [v.id, +v.wet, +v.taxi, v.delay, v.minutes, v.price]
const unpack = ([id, wet, taxi, delay, minutes, price]: number[]): Visit => ({
  id,
  wet: !!wet,
  taxi: !!taxi,
  delay,
  minutes,
  price,
})
export function encode(p: Plan) {
  return btoa(
    JSON.stringify([
      p.room,
      ...p.days.map((d) => [
        d.start,
        d.done,
        +d.taxiBack,
        ...d.visits.map(pack),
        ...(d.returnDelay ? [d.returnDelay] : []),
      ]),
      p.spare.map(pack),
    ]),
  )
}
export function decode(s: string): Plan {
  check(typeof s === 'string' && s.length < 1000)
  const parts = JSON.parse(atob(s))
  check(Array.isArray(parts) && parts.length === 4)
  const days = parts.slice(1, 3).map(([start, done, back, ...raw]) => {
    const returnDelay = typeof raw.at(-1) === 'number' ? raw.pop() : 0
    return { start, done, taxiBack: !!back, visits: raw.map(unpack), returnDelay }
  })
  const plan = validate({ room: parts[0], days, spare: parts[3].map(unpack) })
  check(encode(plan) === s)
  return plan
}
