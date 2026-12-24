export type Point = { x: number; y: number }

export const stops = {
  wharf: [56, 550, '漁市'],
  campus: [208, 550, '海大'],
  station: [500, 550, '中央車站'],
  tea: [738, 550, '茶街'],
  hub: [882, 406, '數位園區'],
  hill: [970, 247, '東丘'],
  banks: [393, 122, '河濱'],
  library: [500, 229, '市圖'],
  temple: [500, 389, '安平宮'],
  hall: [500, 727, '市政府'],
  flower: [668, 850, '花市'],
  port: [914, 850, '新港'],
} as const
export type Stop = keyof typeof stops
export const metro: Stop[] = ['wharf', 'campus', 'station', 'tea', 'hub', 'hill']
export const bus: Stop[] = ['banks', 'library', 'temple', 'station', 'hall', 'flower', 'port']
export const stationPoint = (stop: Stop): Point => ({ x: stops[stop][0], y: stops[stop][1] })
export const destinations: Stop[] = ['hub', 'campus', 'station', 'hall', 'library', 'port']
export const amenities = ['可開伙', '可養貓', '有電梯', '獨立陽台', '近超市'] as const
export type Amenity = (typeof amenities)[number]
export type Home = Point & {
  id: number
  name: string
  area: string
  address: string
  rent: number
  fees: number
  size: number
  rooms: string
  floor: string
  stop: Stop
  amenities: Amenity[]
  note: string
}
export const homes: Home[] = [
  {
    id: 0,
    name: '植栽陽台的老公寓',
    area: '學府區',
    address: '長堤街 35 巷',
    x: 161,
    y: 743,
    rent: 16800,
    fees: 0,
    size: 16,
    rooms: '一房一廳',
    floor: '3 / 5',
    stop: 'campus',
    amenities: ['可開伙', '可養貓', '獨立陽台', '近超市'],
    note: '坐在客廳就能照顧整排香草。巷口有生鮮超市，沿著堤岸走到海大站。樓梯較窄，大型家具需先量尺寸。',
  },
  {
    id: 4,
    name: '市圖旁的樹景套房',
    area: '中城區',
    address: '圖書館路 2 段',
    x: 606,
    y: 145,
    rent: 12900,
    fees: 500,
    size: 9,
    rooms: '獨立套房',
    floor: '4 / 7',
    stop: 'library',
    amenities: ['有電梯', '近超市'],
    note: '窗外就是老榕樹，早上有樹影落在床邊。附整面書架，適合喜歡閱讀的人。洗衣機在頂樓共用。',
  },
  {
    id: 7,
    name: '茶街的日落客廳',
    area: '東丘區',
    address: '茶香街 18 巷',
    x: 713,
    y: 700,
    rent: 20300,
    fees: 900,
    size: 18,
    rooms: '一房一廳',
    floor: '6 / 9',
    stop: 'tea',
    amenities: ['可開伙', '有電梯', '獨立陽台', '近超市'],
    note: '陽台朝西，日落前可以在沙發上看著城裡的屋頂變顏色。附遮光簾，夏季午後需要開冷氣。',
  },
  {
    id: 5,
    name: '港邊的磨石子小家',
    area: '新港區',
    address: '新港西街 2 巷',
    x: 953,
    y: 785,
    rent: 18200,
    fees: 0,
    size: 21,
    rooms: '兩房一廳',
    floor: '2 / 4',
    stop: 'port',
    amenities: ['可開伙', '可養貓', '獨立陽台'],
    note: '保留舊屋的磨石子地面與花玻璃，傍晚一起在圓桌吃飯。前陽台面向港區，平日貨車經過會有聲音。',
  },
  {
    id: 1,
    name: '校園北側的單人房',
    area: '學府區',
    address: '水岸路 8 巷',
    x: 151,
    y: 334,
    rent: 8500,
    fees: 300,
    size: 5,
    rooms: '雅房',
    floor: '4 / 5',
    stop: 'campus',
    amenities: ['近超市'],
    note: '簡單的單人床、書桌與衣櫃。另兩間房的室友也是學生，衛浴共用，宿舍附近有晚開的超市。',
  },
  {
    id: 3,
    name: '東丘角窗工作室',
    area: '東丘區',
    address: '晴峰路 63 巷',
    x: 914,
    y: 139,
    rent: 23800,
    fees: 1200,
    size: 19,
    rooms: '一房一廳',
    floor: '8 / 12',
    stop: 'hill',
    amenities: ['可開伙', '可養貓', '有電梯', '近超市'],
    note: '靠窗設有兩人工作桌，客餐廳與臥房分開。管理室可收包裹，樓下公車站早晨班次較少。',
  },
  {
    id: 2,
    name: '市府後巷的雙人寓所',
    area: '中城區',
    address: '府前路 90 巷',
    x: 409,
    y: 860,
    rent: 15700,
    fees: 0,
    size: 23,
    rooms: '兩房一廳',
    floor: '3 / 4',
    stop: 'hall',
    amenities: ['可開伙', '近超市'],
    note: '有明火瓦斯爐與對外窗，可從市場買菜回家做飯。兩間臥房大小相近，適合朋友合租。須自行倒垃圾。',
  },
  {
    id: 6,
    name: '朝東的小套房',
    area: '中城區',
    address: '安平路 10 巷',
    x: 428,
    y: 342,
    rent: 9900,
    fees: 200,
    size: 7,
    rooms: '獨立套房',
    floor: '2 / 5',
    stop: 'temple',
    amenities: ['可養貓'],
    note: '早上有陽光，走幾步就有早餐店。屋主提供衣櫃與折疊桌。附近廟會活動期間會比較熱鬧。',
  },
]

export const cash = (n: number) => n.toLocaleString('en-US')
export const points = (p: Point[]) => p.map(({ x, y }) => x + ',' + y).join(' ')
function segment(line: Stop[], start: Stop, end: Stop) {
  const a = line.indexOf(start),
    b = line.indexOf(end)
  const stops = line.slice(Math.min(a, b), Math.max(a, b) + 1)
  if (a > b) stops.reverse()
  const rail = line === metro
  return {
    rail,
    stops,
    start,
    end,
    duration: Math.abs(b - a) * (rail ? 3 : 4),
    wait: rail ? 3 : 5,
    fare: rail ? 20 : 15,
  }
}
export function journey(home: Home, destination: Stop, arrival = 540, workdays = 20, kwh = 0) {
  const start = home.stop
  const a = stationPoint(start)
  const foot: Point[] = [home, { x: home.x, y: a.y }, a]
  const walk = Math.ceil((Math.abs(home.x - a.x) + Math.abs(home.y - a.y)) / 30)
  const exit = 4
  const rides = legs(start, destination)
  const duration = rides.reduce((n, s) => n + s.duration + s.wait, walk + exit)
  const departure = arrival - duration
  const leave = Math.floor(departure / 60) + ':' + String(departure % 60).padStart(2, '0')
  const fare = rides.reduce((n, s) => n + s.fare, 0)
  const services = [450, 0, 550, 500, 300, 550, 0, 450][home.id]
  const utilities = kwh ? kwh * 4 + services : 0
  const commuteCost = Math.min(1200, fare * 2 * workdays)
  return {
    home,
    foot,
    walk,
    exit,
    rides,
    duration,
    leave,
    fare,
    commuteCost,
    arrival,
    workdays,
    services,
    utilities,
    kwh,
    total: home.rent + home.fees + commuteCost + utilities,
  }
}
export type Trip = ReturnType<typeof journey>
export type Filter = { rent: number; minutes: number; needs: Amenity[]; direct: boolean }
export const defaults: Filter = { rent: 0, minutes: 0, needs: [], direct: false }
export function fits(trip: Trip, f: Filter) {
  return (
    (!f.rent || trip.home.rent <= f.rent) &&
    (!f.minutes || trip.duration <= f.minutes) &&
    (!f.direct || trip.rides.length < 2) &&
    f.needs.every((x) => trip.home.amenities.includes(x))
  )
}

export function legs(start: Stop, destination: Stop) {
  const first = metro.includes(start) ? metro : bus
  const last = metro.includes(destination) ? metro : bus
  const rides =
    start === destination
      ? []
      : first.includes(destination)
        ? [segment(first, start, destination)]
        : last.includes(start)
          ? [segment(last, start, destination)]
          : [segment(first, start, 'station'), segment(last, 'station', destination)]
  return rides
}
// Approximate reachable street blocks as walking-distance diamonds.
export function reach(destination: Stop, minutes: number) {
  return (Object.keys(stops) as Stop[])
    .flatMap((start) => {
      const fixed = legs(start, destination).reduce((sum, s) => sum + s.duration + s.wait, 4)
      const r = Math.min(10, minutes - fixed) * 30
      if (r <= 0) return []
      const { x, y } = stationPoint(start)
      return [`M${x},${y - r}l${r},${r} -${r},${r} -${r},-${r}Z`]
    })
    .join(' ')
}
export function transfer(a: Home, b: Home) {
  return journey(a, b.stop).duration - 4 + journey(b, a.stop).walk
}
