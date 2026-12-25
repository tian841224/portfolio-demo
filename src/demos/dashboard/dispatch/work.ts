export const drivers = [
  { name: '陳奕辰', vehicle: 'KLE-8072', kind: '廂型車', color: '#45628c', limit: 3, kg: 75 },
  { name: '方可晴', vehicle: 'RTP-2716', kind: '小貨車', color: '#625785', limit: 2, kg: 120 },
  { name: '郭志遠', vehicle: 'BHG-3165', kind: '廂型車', color: '#43766f', limit: 3, kg: 60 },
]

export type Task = {
  id: number
  customer: string
  address: string
  time: string
  cargo: string
  point: [number, number]
  events?: Entry[]
  stop?: string
  note?: string
  kg?: number
  loaded?: boolean
  step?: '出發' | '抵達'
  cancelled?: boolean
  finished?: number
  driver?: number
  receipt?: string
  exception?: string
}

export const depot = [404, 315] as const

// The fictional address points correspond to the road graph in route.ts.
export const sample: Task[] = [
  {
    id: 1,
    customer: '小島花所',
    address: '東港區濱海路 12 號',
    time: '14:30–15:00',
    cargo: '鮮花 2 箱',
    point: [728, 396],
  },
  {
    id: 2,
    customer: '日和生活選物',
    address: '北城區明德路 78 號',
    time: '15:00–16:00',
    cargo: '日用品 3 箱',
    point: [268, 117],
  },
  {
    id: 3,
    customer: '田野烘焙研究室',
    address: '河東區青松街 63 號',
    time: '14:00–14:30',
    cargo: '烘焙器具 1 箱',
    point: [644, 213],
    driver: 0,
  },
  {
    id: 4,
    customer: '雲山設計',
    address: '松原區林蔭路 96 號',
    time: '14:30–15:30',
    cargo: '海報紙筒 3 支',
    point: [776, 118],
    driver: 0,
  },
  {
    id: 5,
    customer: '大橋書店',
    address: '橋西區中正路 31 號',
    time: '14:00–14:30',
    cargo: '新書 4 箱',
    point: [163, 253],
    driver: 1,
  },
  {
    id: 6,
    customer: '午後製所',
    address: '西門區玉泉街 52 號',
    time: '14:30–15:00',
    cargo: '玻璃杯 2 箱',
    point: [132, 411],
    driver: 1,
  },
  {
    id: 7,
    customer: '汀州咖啡',
    address: '南堤區環堤路 20 號',
    time: '15:00–16:00',
    cargo: '咖啡豆 6 包',
    point: [460, 492],
    driver: 2,
  },
  {
    id: 8,
    customer: '木序家居',
    address: '西門區永安路 137 號',
    time: '13:00–14:00',
    cargo: '燈具 2 箱',
    point: [303, 457],
    driver: 2,
    receipt: '管理室代收',
  },
  {
    id: 9,
    customer: '森嶼工作室',
    address: '河東區日新街 8 號',
    time: '13:00–14:00',
    cargo: '樣品 1 箱',
    point: [541, 95],
    driver: 0,
    receipt: '本人簽收',
  },
]

export const filters = ['全部', '待派車', '待裝車', '配送中', '已送達', '異常'] as const
export const returning = (task: Task) => !!task.loaded && !!task.exception
export function statusOf(task: Task) {
  if (task.cancelled) return '已作廢'
  if (task.receipt) return '已送達'
  if (task.driver === undefined) return '待派車'
  if (returning(task)) return '待退回'
  return task.loaded ? '配送中' : '待裝車'
}
export function custody(task: Task) {
  if (task.cancelled) return '河港站 · 已作廢'
  if (task.receipt) return '已交付 · ' + task.receipt
  if (task.loaded)
    return (
      drivers[task.driver!].vehicle +
      ' 車上 · ' +
      (task.exception ? '待回站交接' : task.step === '抵達' ? '已抵達' : '配送中')
    )
  return '河港站 · ' + (task.driver !== undefined ? '待裝車' : task.exception ? '待重送' : '已收貨')
}
export const reservedFor = (tasks: Task[], i: number) =>
  tasks.filter((t) => t.driver === i && !t.receipt && !t.loaded)
export const carriedBy = (tasks: Task[], i: number) =>
  tasks.filter((t) => t.driver === i && !t.receipt && t.loaded)
export const totalKg = (rows: Task[]) => rows.reduce((sum, t) => sum + weight(t), 0)
export const countActive = (tasks: Task[], driver: number) =>
  tasks.filter((t) => t.driver === driver && !t.receipt).length
export const waybill = (task: Task) => 'DL-628' + task.id
export const routeColor = (task: Task) =>
  task.cancelled || task.receipt
    ? '#80868b'
    : task.driver === undefined
      ? '#202325'
      : drivers[task.driver].color

export type Entry = { at: number; actor: string; text: string; driver?: number; end?: string }
export const sites = [
  {
    stop: 'a',
    customer: '原野花藝',
    address: '北城區新生路 30 號',
    point: [458, 241],
  },
  {
    stop: 'f',
    customer: '東港茶行',
    address: '東港區建國大道 109 號',
    point: [663, 315],
  },
  {
    stop: 'i',
    customer: '立方事務所',
    address: '橋西區中正路 68 號',
    point: [268, 253],
  },
  {
    stop: 'l',
    customer: '松禾工作室',
    address: '南堤區環堤路 11 號',
    point: [460, 442],
  },
  {
    stop: 'd',
    customer: '濱宅眼鏡',
    address: '松原區林蔭路 28 號',
    point: [748, 173],
  },
  {
    stop: 'j',
    customer: '西門文具行',
    address: '西門區建國大道 25 號',
    point: [240, 315],
  },
  {
    stop: 'b',
    customer: '橋岸咖啡',
    address: '河東區青松街 99 號',
    point: [586, 187],
  },
] satisfies Pick<Task, 'stop' | 'customer' | 'address' | 'point'>[]
const notes = [
  '紙箱保持直立，交由一樓店員簽收。',
  '由明德路側門卸貨。',
  '後門收貨，請避開門市入口。',
  '送至三樓，勿折壓紙筒。',
  '送抵後請洽櫃檯。',
  '玻璃製品，請當面清點。',
  '請交給吧台值班人員。',
  '管理室可代收。',
  '請本人簽收。',
]
export const noteOf = (t: Task) => t.note ?? notes[t.id - 1]
export const weight = (t: Task) => t.kg ?? [8, 21, 18, 6, 40, 20, 12, 18, 5][t.id - 1]
export const loadOf = (tasks: Task[], driver: number) => totalKg(carriedBy(tasks, driver))
export const stopOf = (t: Task) => t.stop ?? String(t.id)
export const openTasks = (tasks: Task[]) => tasks.filter((t) => !t.cancelled)
export const eventsOf = (t: Task): Entry[] => {
  if (t.events) return t.events
  const list: Entry[] = [{ at: t.receipt ? 780 : 803 + t.id, actor: '河港站', text: '託運單已收貨' }]
  if (t.driver !== undefined) {
    list.push({
      at: t.receipt ? 788 : 825 + t.id,
      actor: '調度員',
      text: '已指派給' + drivers[t.driver].name,
      driver: t.driver,
    })
    if (t.receipt)
      list.push({
        at: t.id === 8 ? 828 : 833,
        actor: drivers[t.driver].name,
        text: '完成配送 · ' + t.receipt,
        driver: t.driver,
      })
  }
  return list
}
export const slotChoices = ['14:00–14:30', '14:30–15:00', '15:00–15:30', '15:30–16:00', '16:00–17:00']
export const cargos = ['成衣', '咖啡豆', '樣品', '書籍', '文具', '茶葉', '花材', '烘焙器具']
export const instructions = [
  '由櫃檯簽收。',
  '收件人本人簽收。',
  '管理室可代收。',
  '請由側門卸貨。',
  '易碎，請當面清點。',
]
export const proofOptions = (t: Task) =>
  noteOf(t).includes('本人')
    ? ['本人簽收']
    : noteOf(t).includes('管理室')
      ? ['本人簽收', '管理室代收']
      : ['本人簽收', '櫃檯代收']
export const reasons = ['無人應門', '地址有誤', '收件人改期']
export const matched = (t: Task, q: string) =>
  [
    waybill(t),
    t.customer,
    t.address,
    t.cargo,
    t.exception,
    ...eventsOf(t).flatMap((e) => [
      e.actor,
      e.text,
      e.driver === undefined ? '' : drivers[e.driver].vehicle,
    ]),
  ]
    .join(' ')
    .toLowerCase()
    .includes(q.trim().toLowerCase())

export function choicesFor(t?: Task) {
  const stores = [...sites]
  if (t && !t.stop)
    stores.unshift({
      stop: String(t.id),
      customer: t.customer,
      address: t.address,
      point: t.point,
    })
  return stores
}
export function description(t: Task) {
  const parts = t.cargo.split(' ')
  return { cargo: parts[0], boxes: Number(parts[1]), unit: parts[2] }
}
