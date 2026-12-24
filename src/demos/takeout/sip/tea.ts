export const teas = [
  {
    name: '紅玉',
    drink: ['紅玉紅茶', '紅玉鮮奶茶', '鮮檸紅玉'],
    scent: '熟果與薄荷香，尾韻微甜。',
    cost: 35,
    colors: ['#793010', '#c96525', '#eeab57', '#daa06c', '#fee6bf'],
  },
  {
    name: '四季春',
    drink: ['四季春青茶', '四季春鮮奶茶', '鮮檸四季春'],
    scent: '清淡的梔子花香，入口柔順。',
    cost: 35,
    colors: ['#83650d', '#d6ac28', '#f6d565', '#e5bf72', '#fff3cd'],
  },
  {
    name: '茉香綠',
    drink: ['茉香綠茶', '茉香鮮奶綠', '鮮檸茉香綠'],
    scent: '茉莉花香輕盈，茶湯清爽。',
    cost: 30,
    colors: ['#597127', '#a9a735', '#d9dc79', '#c1c177', '#f8f5cc'],
  },
  {
    name: '焙烏龍',
    drink: ['炭焙烏龍茶', '烏龍鮮奶茶', '鮮檸烏龍'],
    scent: '炭焙帶出堅果香，茶感濃厚。',
    cost: 40,
    colors: ['#52220f', '#a44116', '#d07f25', '#ac7553', '#eed7b4'],
  },
]
export const styles = [
  { name: '原茶', cost: 0 },
  { name: '鮮奶', cost: 20 },
  { name: '鮮檸', cost: 15 },
]
export const toppings = [
  { name: '黑糖珍珠', cost: 10 },
  { name: '椰果', cost: 10 },
  { name: '焙茶凍', cost: 15 },
]
export const sizes = [
  { name: '中杯', volume: 500, cost: 0 },
  { name: '大杯', volume: 700, cost: 10 },
]
export const ice = ['正常冰', '少冰', '微冰', '去冰']
export const sugar = ['無糖', '微糖', '半糖', '少糖', '全糖']

export type Recipe = {
  tea: number
  style: number
  size: number
  ice: number
  sugar: number
  extras: number[]
  quantity: number
}
export type Line = Recipe & { owner: string; id: number }
export const initial: Recipe = { tea: 0, style: 1, size: 0, ice: 1, sugar: 1, extras: [0], quantity: 1 }
export const colleagues: Line[] = [
  { ...initial, id: 1, owner: '小晴', tea: 1, style: 2, ice: 2, sugar: 2, extras: [1] },
  { ...initial, id: 2, owner: '鈞哥', tea: 3, style: 0, ice: 3, sugar: 0, size: 1, extras: [] },
  { ...initial, id: 3, owner: '沛文', tea: 2, style: 1, ice: 0, sugar: 3, extras: [2] },
]

export const drink = (r: Recipe) => teas[r.tea].drink[r.style]
export const details = (r: Recipe) =>
  [sizes[r.size].name, sugar[r.sugar], ice[r.ice], ...r.extras.map((e) => toppings[e].name)].join('、')
export const unit = (r: Recipe) =>
  teas[r.tea].cost +
  styles[r.style].cost +
  sizes[r.size].cost +
  r.extras.reduce((sum, extra) => sum + toppings[extra].cost, 0)
export const subtotal = (r: Recipe) => unit(r) * r.quantity
export const total = (lines: Line[]) => lines.reduce((sum, r) => sum + subtotal(r), 0)
export const cups = (lines: Line[]) => lines.reduce((sum, r) => sum + r.quantity, 0)
export const members = (lines: Line[]) =>
  ['我', ...colleagues.map((c) => c.owner)].filter((name) => lines.some((r) => r.owner === name))
export const outstanding = (lines: Line[], paid: string[]) =>
  total(lines.filter((r) => r.owner !== '我' && !paid.includes(r.owner)))

export function toggleExtra(list: number[], extra: number) {
  if (list.includes(extra)) return list.filter((e) => e !== extra)
  return list.length < 2 ? [...list, extra].sort() : list
}
