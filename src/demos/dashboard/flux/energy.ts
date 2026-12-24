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
export type Settings = Record<Device, number> & { start?: number }
export const devices = Object.keys(choices) as Device[]
export const initial: Settings = { solar: 0, pump: 0, home: 0, ev: 0, battery: 0, grid: 0 }
export const capacity = 15000
export const sell = 1.8
const sun = [0,0,0,0,0,0,220,980,2410,3790,5320,6730,7580,7200,6390,4620,2910,1050,160,0,0,0,0,0]
const cooling = [510,430,390,360,350,340,420,470,650,810,960,1070,1120,1250,1330,1320,1260,1170,1100,970,820,740,660,580]
const house = [350,290,260,260,270,390,680,1210,620,590,450,980,740,560,420,450,580,750,1580,2020,1400,1250,820,540]

export function chargeStart(settings: Settings) {
  if (settings.ev === 2) return null
  if (settings.ev === 1) return 1
  return settings.ev === 3 ? Math.min(20, Math.max(0, Math.round(settings.start ?? 11))) : 11
}

export function schedule(settings: Settings, start: number): Settings {
  return { ...settings, ev: start === 11 ? 0 : start === 1 ? 1 : 3, start }
}

export function day(settings: Settings) {
  const start = chargeStart(settings)
  let stored = capacity * .4
  return sun.map((output, hour) => {
    const solar = settings.solar === 0 ? output : 0
    const pump = Math.round(cooling[hour] * [1, .7, 0][settings.pump])
    const home = [house[hour], Math.round(house[hour] * .75), 160][settings.home]
    const ev = start !== null && hour >= start && hour < start + 4 ? 3000 : 0
    const load = home + pump + ev
    const peak = hour >= 16 && hour < 22
    const price = settings.grid === 1 ? 3.6 : peak ? 6 : 2.4
    const net = solar - load
    const discharge = settings.battery === 0 || (settings.battery === 1 && peak)
    const battery = settings.battery === 2 ? 0 : net > 0
      ? Math.min(net, 2000, capacity - stored)
      : discharge ? Math.max(net, -2000, capacity * .1 - stored) : 0
    stored += battery
    const grid = battery - net
    const cost = grid * (grid < 0 ? sell : price) / 1000
    return { hour, solar, pump, home, ev, load, battery, stored, grid, price, cost }
  })
}

export type Reading = ReturnType<typeof day>[number]

export function totals(readings: Reading[]) {
  return readings.reduce((sum, r) => ({
    load: sum.load + r.load, solar: sum.solar + r.solar,
    bought: sum.bought + Math.max(r.grid, 0),
    sold: sum.sold + Math.max(-r.grid, 0),
    purchases: sum.purchases + Math.max(0, r.cost),
    income: sum.income + Math.max(0, -r.cost),
    cost: sum.cost + r.cost,
  }), { load: 0, solar: 0, bought: 0, sold: 0, purchases: 0, income: 0, cost: 0 })
}

// Compare complete days so that later battery use and unused solar are counted.
export function schedules(settings: Settings) {
  const plans = Array.from({length: 21}, (_, start) => ({
    start,
    cost: totals(day(schedule(settings, start))).cost,
  }))
  const current = chargeStart(settings) ?? 11
  const best = plans.reduce((a, b) => b.cost < a.cost - .005 ? b : a, plans[current])
  return { plans, best }
}
