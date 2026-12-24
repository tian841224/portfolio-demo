// The model simulates a representative sunny day in hourly steps.
// Power in W, energy in Wh. Positive grid imports, positive battery charges.
export const choices = {
  solar: ['開啟', '關閉'],
  pump: ['舒適', '節能', '關閉'],
  home: ['標準', '節能', '待機'],
  ev: ['日間', '夜間', '暫停', '自訂'],
  battery: ['自用優先', '尖峰放電', '待機'],
  grid: ['時間電價', '單一費率'],
} as const
export type Device = keyof typeof choices
export type Vehicle = { from: number; to: number; plug: number; leave: number; power: number }
export type Prices = { peak: number; cheap: number; flat: number; sell: number; begin: number; end: number }
export type Settings = Record<Device, number> & { start?: number; vehicle?: Vehicle; prices?: Prices; reserve?: number }
export const devices = Object.keys(choices) as Device[]
export const initial: Settings = { solar: 0, pump: 0, home: 0, ev: 0, battery: 0, grid: 0 }
export const capacity = 15000
export const sell = 1.8
const sun = [0, 0, 0, 0, 0, 0, 220, 980, 2410, 3790, 5320, 6730, 7580, 7200, 6390, 4620, 2910, 1050, 160, 0, 0, 0, 0, 0]
const cooling = [
  510, 430, 390, 360, 350, 340, 420, 470, 650, 810, 960, 1070, 1120, 1250, 1330, 1320, 1260, 1170, 1100, 970, 820, 740,
  660, 580,
]
const house = [
  350, 290, 260, 260, 270, 390, 680, 1210, 620, 590, 450, 980, 740, 560, 420, 450, 580, 750, 1580, 2020, 1400, 1250,
  820, 540,
]

export const standard: Prices = { peak: 6, cheap: 2.4, flat: 3.6, sell, begin: 16, end: 22 }
export const vehicle: Vehicle = { from: 40, to: 60, plug: 0, leave: 24, power: 3000 }
export const carSize = 60000

// All user-facing inputs are multiples of one hour or one percent. Use Wh for partial final hours.
export function needs(s: Settings) {
  const car = s.vehicle ?? vehicle
  const wanted = Math.max(0, ((car.to - car.from) * carSize) / 100)
  const achievable = Math.min(wanted, (car.leave - car.plug) * car.power)
  const duration = Math.ceil(achievable / car.power)
  const latest = car.leave - duration
  const missing = wanted - achievable
  return { car, wanted, achievable, duration, latest, missing }
}

// Vehicle hours use an absolute axis so a 20:00–07:00 reservation ends at hour 31.
// Every battery starts once, at midnight today. Tomorrow continues its exact state of charge.
export const horizon = (s: Settings) => ((s.vehicle ?? vehicle).leave > 24 ? 48 : 24)
export const span = (s: Settings) => (horizon(s) === 48 ? '兩日' : '全日')
export const clockLabel = (h: number) => (h >= 24 ? '翌日 ' : '') + String(h % 24).padStart(2, '0') + ':00'
export const preferredHour = (h: number, s: Settings) => (h < (s.vehicle ?? vehicle).plug ? h + 24 : h)
export function chargeStart(settings: Settings) {
  const { car, duration, latest } = needs(settings)
  if (settings.ev === 2 || !duration) return null
  const preferred =
    settings.ev === 3 ? Math.round(settings.start ?? 11) : preferredHour(settings.ev === 1 ? 1 : 11, settings)
  return Math.max(car.plug, Math.min(latest, preferred))
}

export function schedule(settings: Settings, start: number): Settings {
  return { ...settings, ev: start === 11 ? 0 : start === 1 ? 1 : 3, start }
}

export function day(settings: Settings, stopAfter = 24, length = horizon(settings)) {
  const start = chargeStart(settings)
  const { car, achievable } = needs(settings)
  const prices = settings.prices ?? standard
  const floor = (capacity * (settings.reserve ?? 10)) / 100
  let stored = capacity * 0.4
  return Array.from({ length }, (_, hour) => {
    const local = hour % 24
    const output = sun[local]
    const solar = settings.solar === 0 ? output : 0
    const pump = Math.round(cooling[local] * [1, 0.7, 0][settings.pump])
    const home = [house[local], Math.round(house[local] * 0.75), 160][settings.home]
    const ev =
      start !== null && hour >= start && hour < start + stopAfter
        ? Math.max(0, Math.min(car.power, achievable - (hour - start) * car.power))
        : 0
    const load = home + pump + ev
    const peak = local >= prices.begin && local < prices.end
    const price = settings.grid === 1 ? prices.flat : peak ? prices.peak : prices.cheap
    const net = solar - load
    const discharge = settings.battery === 0 || (settings.battery === 1 && peak)
    const battery =
      settings.battery === 2
        ? 0
        : net > 0
          ? Math.min(net, 2000, capacity - stored)
          : discharge
            ? Math.min(0, Math.max(net, -2000, floor - stored))
            : 0
    stored += battery
    const grid = battery - net
    const cost = (grid * (grid < 0 ? prices.sell : price)) / 1000
    return { hour, solar, pump, home, ev, load, battery, stored, grid, price, cost, peak }
  })
}

export type Reading = ReturnType<typeof day>[number]

export function totals(readings: Reading[]) {
  return readings.reduce(
    (sum, r) => ({
      load: sum.load + r.load,
      solar: sum.solar + r.solar,
      bought: sum.bought + Math.max(r.grid, 0),
      sold: sum.sold + Math.max(-r.grid, 0),
      purchases: sum.purchases + Math.max(0, r.cost),
      income: sum.income + Math.max(0, -r.cost),
      cost: sum.cost + r.cost,
      ev: sum.ev + r.ev,
    }),
    { load: 0, solar: 0, bought: 0, sold: 0, purchases: 0, income: 0, cost: 0, ev: 0 },
  )
}

// Compare complete days, including later battery usage, against every feasible uninterrupted start.
export function schedules(settings: Settings) {
  const { car, latest, duration } = needs(settings)
  const plans = Array.from({ length: duration ? latest - car.plug + 1 : 1 }, (_, i) => ({
    start: car.plug + i,
    cost: totals(day(schedule(settings, car.plug + i))).cost,
  }))
  const current = chargeStart(settings)
  const best = plans.reduce(
    (a, b) => (b.cost < a.cost - 1e-9 ? b : a),
    plans.find((p) => p.start === current) ?? plans[0],
  )
  return { plans, best }
}

export function ends(s: Settings, start: number, delivered = needs(s).achievable) {
  const minutes = start * 60 + Math.round((delivered * 60) / (s.vehicle ?? vehicle).power)
  if (minutes === 1440 && horizon(s) === 24) return '24:00'
  return clockLabel(Math.floor(minutes / 60)).slice(0, -2) + String(minutes % 60).padStart(2, '0')
}

export function dailyCosts(series: Reading[]) {
  return [0, 24]
    .filter((offset) => offset < series.length)
    .map((offset) => totals(series.slice(offset, offset + 24)).cost)
}

export function chargeCost(s: Settings, series: Reading[] = day(s)) {
  const actual = totals(series).cost
  const baseline = totals(day({ ...s, ev: 2 })).cost
  const delta = actual - baseline
  return { actual, baseline, cost: Math.abs(delta) < 1e-8 ? 0 : delta, daily: dailyCosts(series) }
}

// Statements round half a cent away from zero. Numerical noise in sums of Wh-priced rows is less
// than 1e-7 cent, well below their smallest possible increment of 0.001 cent.
// Keep scheduling and physical accounting on their original unrounded values.
export const cents = (value: number) => Math.sign(value) * Math.round(Math.abs(value) * 100 + 1e-7) || 0

function splitDays(total: number, first: number, count: number) {
  const net = cents(total)
  if (count === 1) return [net]
  const today = cents(first)
  return [today, net - today]
}

// Allocate net cents to today first. Purchases and sales must stay non-negative
// and add up to the same totals when the two daily statements are combined.
export function statement(series: Reading[], index?: 0 | 1) {
  const all = totals(series)
  const first = totals(series.slice(0, 24))
  const second = totals(series.slice(24))
  const [a, b = 0] = splitDays(all.cost, first.cost, series.length > 24 ? 2 : 1)
  const minA = Math.max(0, a),
    minB = Math.max(0, b)
  const buy = Math.max(cents(all.purchases), minA + minB)
  const buyA = !first.income
    ? minA
    : !second.income
      ? buy - minB
      : Math.max(minA, Math.min(buy - minB, cents(first.purchases)))
  const net = index === 0 ? a : index === 1 ? b : a + b
  const purchases = index === 0 ? buyA : index === 1 ? buy - buyA : buy
  return {
    ...(index === 0 ? first : index === 1 ? second : all),
    cost: net / 100,
    purchases: purchases / 100,
    income: (purchases - net) / 100,
  }
}

export function chargeStatement(values: ReturnType<typeof chargeCost>) {
  const actual = cents(values.actual)
  const baseline = cents(values.baseline)
  const daily = splitDays(values.actual, values.daily[0], values.daily.length)
  return {
    actual: actual / 100,
    baseline: baseline / 100,
    cost: (actual - baseline) / 100,
    daily: daily.map((n) => n / 100),
  }
}
