export const races = [
  {
    km: 21.1,
    name: '破曉半馬',
    start: '05:10',
    closes: '08:40',
    fee: 1280,
    prefix: 'A',
    note: '沿海向北，在最遠的岬角迎接日出。回程保留體力給石壁坡。',
  },
  {
    km: 10,
    name: '逐浪組',
    start: '05:35',
    closes: '07:35',
    fee: 920,
    prefix: 'B',
    note: '越過漁港後第一個陡坡，繞到木棧道前折返。',
  },
  {
    km: 5,
    name: '海風組',
    start: '06:00',
    closes: '07:20',
    fee: 620,
    prefix: 'C',
    note: '沿著防風林緩緩起跑，到漁港折返。適合第一次參賽的跑者。',
  },
]
export type Race = (typeof races)[number]
export const money = (n: number) => 'NT$ ' + n.toLocaleString('en-US')
export const runners = ['沈以樂', '林宇謙', '楊小晴']
export const widths = { XS: 44, S: 47, M: 50, L: 53, XL: 56, XXL: 59 }
export const shuttleTimes = ['08:10', '09:10'] as const
export type Departure = (typeof shuttleTimes)[number]
export type Entry = {
  race: Race
  runner: number
  size: keyof typeof widths
  bus: boolean
  returnAt?: Departure
  generation?: number
}
export const price = (e: Entry) => e.race.fee + (e.bus ? 180 : 0)
export const bibNo = (e: Entry) => e.race.prefix + (1372 + e.runner + runners.length * (e.generation ?? 0))
export const stations = [
  { d: 0, name: '都蘭廣場', supply: '寄物、醫護、完賽餐盒' },
  { d: 2.5, name: '漁港口', supply: '飲水、運動飲料、流動廁所' },
  { d: 5, name: '木棧道', supply: '飲水、香蕉、鹽糖、醫護' },
  { d: 7.5, name: '石壁坡', supply: '飲水、運動飲料、能量膠' },
  { d: 10.55, name: '日出岬', supply: '飲水、柳橙、鹽糖、醫護' },
]

// 里程、圖上座標與海拔共用同一組示意測點。各組沿原路折返。
export const track = [
  [0, 58, 289, 8],
  [0.4, 85, 268, 14],
  [0.85, 101, 231, 12],
  [1.2, 118, 222, 16],
  [1.5, 136, 225, 19],
  [1.9, 150, 245, 17],
  [2.3, 177, 253, 12],
  [2.5, 191, 250, 10],
  [3.2, 228, 229, 17],
  [3.7, 240, 195, 36],
  [4.1, 262, 180, 43],
  [4.6, 299, 185, 32],
  [5, 324, 176, 24],
  [5.5, 349, 159, 28],
  [5.9, 379, 157, 22],
  [6.5, 404, 160, 26],
  [7.1, 440, 142, 51],
  [7.5, 455, 109, 69],
  [8, 491, 91, 62],
  [8.6, 537, 102, 44],
  [9.1, 559, 97, 29],
  [9.6, 570, 72, 32],
  [10, 596, 56, 47],
  [10.55, 631, 69, 53],
]
export const round = (distance: number) => Math.round(distance * 100) / 100
export function course(km: number) {
  const out = track.filter(([d]) => d <= km / 2)
  return [
    ...out,
    ...out
      .slice(0, -1)
      .reverse()
      .map(([d, ...point]) => [round(km - d), ...point]),
  ]
}
export function locate(points: number[][], d: number) {
  const i = points.findIndex(([km]) => km >= d)
  if (i < 0) return points[points.length - 1]
  if (!i) return points[0]
  const a = points[i - 1],
    b = points[i]
  return a.map((v, j) => v + ((b[j] - v) * (d - a[0])) / (b[0] - a[0]))
}

export const paceMin = 240
export const paceMax = 960
export const paceStep = 15
export const defaultPace = 375
const two = (n: number) => String(n).padStart(2, '0')
export function formatPace(seconds: number) {
  return Math.floor(seconds / 60) + ':' + two(seconds % 60)
}

const clock = (at: string) => {
  const [h, m] = at.split(':').map(Number)
  return 3600 * h + 60 * m
}

export function time(seconds: number) {
  return two(Math.floor(seconds / 3600)) + ':' + two(Math.floor(seconds / 60) % 60) + ':' + two(seconds % 60)
}

export function timing(race: Race, pace: number) {
  const start = clock(race.start)
  const limit = clock(race.closes)
  // Convert the course distance to metres before rounding a half-second split.
  const metres = (km: number) => Math.round(km * 1000)
  const elapsed = (km: number) => Math.round((pace * metres(km)) / 1000)
  const length = elapsed(race.km)
  const at = (km: number) => time(start + elapsed(km))
  const margin = limit - start - length
  return {
    at,
    length: time(length),
    arrival: at(race.km),
    report: time(start - 30 * 60).slice(0, 5),
    margin,
    maxPace: Math.floor(((limit - start) * 1000) / metres(race.km)),
    ascent: course(race.km).reduce((n, p, i, points) => n + (i ? Math.max(0, p[3] - points[i - 1][3]) : 0), 0),
  }
}
