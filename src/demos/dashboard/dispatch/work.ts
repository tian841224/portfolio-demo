export const drivers = [
  { name: '陳奕辰', vehicle: 'KLE-8072', kind: '廂型車', color: '#45628c', limit: 3 },
  { name: '方可晴', vehicle: 'RTP-2716', kind: '小貨車', color: '#625785', limit: 2 },
  { name: '郭志遠', vehicle: 'BHG-3165', kind: '廂型車', color: '#43766f', limit: 3 },
]

export type Task = {
  id: number
  customer: string
  address: string
  time: string
  cargo: string
  point: [number, number]
  road: string
  van: [number, number, number]
  driver?: number
  receipt?: string
  exception?: string
}

export const depot = [404, 315] as const

// Paths follow the illustrated roads from the distribution hub to each address.
export const sample: Task[] = [
  { id: 1, van: [573, 315, 90], customer: '小島花所', address: '東港區濱海路 12 號', time: '14:30–15:00', cargo: '鮮花 2 箱', point: [728, 396], road: 'M404 315H663L728 370V396' },
  { id: 2, van: [268, 200, 0], customer: '日和生活選物', address: '北城區明德路 78 號', time: '15:00–16:00', cargo: '日用品 3 箱', point: [268, 117], road: 'M404 315L338 253H268V117' },
  { id: 3, van: [500, 223, 67], customer: '田野烘焙研究室', address: '河東區青松街 63 號', time: '14:00–14:30', cargo: '烘焙器具 1 箱', point: [644, 213], road: 'M404 315L458 241L586 187L644 213', driver: 0 },
  { id: 4, van: [631, 168, 67], customer: '雲山設計', address: '松原區林蔭路 96 號', time: '14:30–15:30', cargo: '海報紙筒 3 支', point: [776, 118], road: 'M404 315L458 241L586 187L678 148L748 173L776 118', driver: 0 },
  { id: 5, van: [261, 253, -90], customer: '大橋書店', address: '橋西區中正路 31 號', time: '14:00–14:30', cargo: '新書 4 箱', point: [163, 253], road: 'M404 315L338 253H163', driver: 1 },
  { id: 6, van: [228, 326, -132], customer: '午後製所', address: '西門區玉泉街 52 號', time: '14:30–15:00', cargo: '玻璃杯 2 箱', point: [132, 411], road: 'M404 315H240L132 411', driver: 1 },
  { id: 7, van: [430, 412, 135], customer: '汀州咖啡', address: '南堤區環堤路 20 號', time: '15:00–16:00', cargo: '咖啡豆 6 包', point: [460, 492], road: 'M404 315V386L460 442V492', driver: 2 },
  { id: 8, van: [361, 386, -90], customer: '木序家居', address: '西門區永安路 137 號', time: '13:00–14:00', cargo: '燈具 2 箱', point: [303, 457], road: 'M404 315V386H303V457', driver: 2, receipt: '管理室代收' },
  { id: 9, van: [560, 134, -26], customer: '森嶼工作室', address: '河東區日新街 8 號', time: '13:00–14:00', cargo: '樣品 1 箱', point: [541, 95], road: 'M404 315L458 241L586 187L541 95', driver: 0, receipt: '本人簽收' },
]

export const filters = ['全部', '待派車', '配送中', '已送達'] as const
export const statusOf = (task: Task) => task.receipt ? '已送達' : task.driver === undefined ? '待派車' : '配送中'
export const countActive = (tasks: Task[], driver: number) => tasks.filter(t => t.driver === driver && !t.receipt).length
export const waybill = (task: Task) => 'DL-628' + task.id
export const routeColor = (task: Task) => task.receipt ? '#80868b' : task.driver === undefined ? '#202325' : drivers[task.driver].color
