import {
  capacity,
  carSize,
  chargeCost,
  chargeStatement,
  clockLabel,
  horizon,
  chargeStart,
  choices,
  day,
  devices,
  ends,
  initial,
  needs,
  schedule,
  standard,
  totals,
  type Device,
  type Settings,
  type Prices,
  type Vehicle,
} from './energy'

export type Session = { id: number; settings: Settings; steps: number }
export type Run = { settings: Settings; steps: number }
export type HouseState = {
  hour: number
  device: Device
  settings: Settings
  history: Session[]
  next: number
  run: Run | null
}

export const fresh = (): HouseState => ({
  hour: 12,
  device: 'ev',
  settings: initial,
  next: 3,
  run: null,
  history: [
    { id: 2, settings: schedule(initial, 1), steps: 4 },
    { id: 1, settings: schedule({ ...initial, pump: 1 }, 12), steps: 4 },
  ],
})

const between = (v: number, lo: number, hi: number) => Number.isInteger(v) && v >= lo && v <= hi
export const validCar = (v: Vehicle) =>
  !!v &&
  between(v.from, 0, 100) &&
  between(v.to, 0, 100) &&
  between(v.plug, 0, 23) &&
  between(v.leave, v.plug + 1, v.plug + 24) &&
  [1500, 3000, 6000].includes(v.power)
export const validPrices = (p: Prices) =>
  !!p &&
  between(p.begin, 0, 23) &&
  between(p.end, p.begin + 1, 24) &&
  [p.peak, p.cheap, p.flat, p.sell].every((n) => Number.isFinite(n) && n >= 0 && n <= 50)
export const validSettings = (s: Settings) =>
  !!s &&
  devices.every((d) => between(s[d], 0, choices[d].length - 1)) &&
  (s.start === undefined || between(s.start, 0, 46)) &&
  (s.vehicle === undefined || validCar(s.vehicle)) &&
  (s.prices === undefined || validPrices(s.prices)) &&
  (s.reserve === undefined || between(s.reserve, 0, 90))
function validRun(run: Run) {
  return (
    !!run &&
    validSettings(run.settings) &&
    chargeStart(run.settings) !== null &&
    between(run.steps, 0, needs(run.settings).duration)
  )
}
export const key = 'flux.home.v2'
export function readSnapshot(text: string | null): HouseState {
  try {
    const saved = JSON.parse(text ?? 'null') as HouseState
    if (
      saved &&
      validSettings(saved.settings) &&
      between(saved.hour, 0, horizon(saved.settings) - 1) &&
      devices.includes(saved.device) &&
      Array.isArray(saved.history) &&
      Number.isSafeInteger(saved.next) &&
      saved.next > 2 &&
      saved.history.every((row) => validRun(row) && row.steps > 0 && between(row.id, 1, saved.next - 1)) &&
      new Set(saved.history.map((r) => r.id)).size === saved.history.length &&
      (saved.run === null || (validRun(saved.run) && saved.run.steps < needs(saved.run.settings).duration))
    )
      return saved
  } catch {
    /* Invalid data reopens the demonstration. */
  }
  return fresh()
}

export function begin(snapshot: HouseState): HouseState {
  const { settings } = snapshot
  if (snapshot.run || chargeStart(settings) === null) return snapshot
  return { ...snapshot, run: { settings, steps: 0 } }
}

export function advance(snapshot: HouseState, command: 'step' | 'finish' | 'stop'): HouseState {
  const { run, next, history } = snapshot
  if (!run) return snapshot
  const total = needs(run.settings).duration
  const steps = command === 'finish' ? total : command === 'stop' ? run.steps : run.steps + 1
  if (command === 'step' && steps < total) return { ...snapshot, run: { ...run, steps } }
  if (!steps) return { ...snapshot, run: null }
  return { ...snapshot, next: next + 1, run: null, history: [{ id: next, settings: run.settings, steps }, ...history] }
}

export function report(run: Run) {
  const { settings, steps } = run
  const start = chargeStart(settings)!
  const { car, duration, wanted } = needs(settings)
  const data = day(settings, steps)
  const used = data
    .filter((r) => r.ev > 0)
    .map((r) => {
      const load = r.pump + r.home
      const solar = Math.min(r.ev, Math.max(0, r.solar - load))
      const battery = Math.min(r.ev - solar, Math.max(0, -r.battery - Math.max(0, load - r.solar)))
      const grid = r.ev - solar - battery
      return { hour: r.hour, ev: r.ev, price: r.price, solar, battery, grid }
    })
  const amount = totals(data).ev
  const target = car.from + (amount / carSize) * 100
  return {
    start,
    end: ends(settings, start, amount),
    car,
    amount,
    target,
    missing: wanted - amount,
    ...chargeCost(settings, data),
    used,
    solar: used.reduce((n, r) => n + r.solar, 0),
    stopped: steps < duration,
    finalBattery: Math.round((data[data.length - 1].stored / capacity) * 100),
  }
}

const hour = clockLabel
const kWh = (w: number) => (w / 1000).toFixed(3)
export const serial = (id: number) => 'E' + String(id).padStart(3, '0')
export function exportRows(list: Session[]) {
  const rows = list.map((row) => {
    const v = report(row)
    const bill = chargeStatement(v)
    const prices = row.settings.prices ?? standard
    return [
      serial(row.id),
      row.id <= 2 ? '開場範例' : '本次模擬',
      v.stopped ? '提早結束' : v.missing ? '未達標' : '已達標',
      hour(v.start),
      v.end,
      hour(v.car.leave),
      v.car.from,
      v.car.to,
      v.target.toFixed(1),
      kWh(v.amount),
      kWh(v.solar),
      bill.cost,
      bill.actual,
      bill.baseline,
      row.settings.grid === 1 ? '單一費率' : '時間電價',
      prices.peak,
      prices.cheap,
      prices.flat,
      prices.sell,
      row.settings.reserve ?? 10,
      hour(v.car.plug),
      v.daily.length,
      bill.daily[0],
      v.daily.length > 1 ? bill.daily[1] : '',
      hour(prices.begin),
      prices.end === 24 ? '24:00' : hour(prices.end),
      v.car.power / 1000,
      kWh(v.used.reduce((n, r) => n + r.battery, 0)),
      kWh(v.used.reduce((n, r) => n + r.grid, 0)),
    ]
  })
  return [
    [
      '編號',
      '來源',
      '結果',
      '開始',
      '結束',
      '出發',
      '起始電量 %',
      '目標 %',
      '結束電量 %',
      '充電度數',
      '直接日照度數',
      '充電增額（元）',
      '期間含充電淨支出（元）',
      '未充電費用（元）',
      '計價方式',
      '尖峰價',
      '離峰價',
      '固定價',
      '售電價',
      '備援 %',
      '可插槍時間',
      '計算日數',
      '今日含充電淨支出（元）',
      '翌日含充電淨支出（元）',
      '尖峰開始',
      '尖峰結束',
      '充電功率 kW',
      '電池供電度數',
      '市電供電度數',
    ],
    ...rows,
  ]
}
