export const finishes = [
  { name: '海灣藍', hex: '#204eae', add: 0 },
  { name: '陶赤', hex: '#af432d', add: 0 },
  { name: '桑葉綠', hex: '#62796a', add: 0 },
  { name: '奶白', hex: '#eae4d7', add: 0 },
  { name: '白橡木', hex: '#c6a170', add: 850 },
  { name: '胡桃木', hex: '#845f46', add: 1250 },
]
export const frames = ['霧銀', '石墨']
export const types = [
  { name: '開放格', add: 0 },
  { name: '層板', add: 640 },
  { name: '掀門', add: 1200 },
  { name: '雙抽屜', add: 2450 },
]
export type Cell = { type: number; finish: number }
export type Cabinet = {
  columns: number; rows: number; width: number; depth: number; frame: number
  cells: Record<string, Cell>
}
export const start: Cabinet = {
  columns: 3, rows: 2, width: 60, depth: 40, frame: 0,
  cells: {
    A1: { type: 2, finish: 0 }, B1: { type: 3, finish: 4 }, C1: { type: 2, finish: 0 },
    A2: { type: 0, finish: 4 }, B2: { type: 2, finish: 0 }, C2: { type: 1, finish: 4 },
  },
}

// Index up from the floor so adding a tier never moves an existing drawer.
export function ids(c: Cabinet) {
  return Array.from({ length: c.rows * c.columns }, (_, i) =>
    'ABCDE'[i % c.columns] + (c.rows - Math.floor(i / c.columns)))
}
export const height = (c: Cabinet) => 10 + c.rows * 37
export const scale = (c: Cabinet) => [c.width * c.columns, height(c), c.depth].join(' × ') + ' cm'
export const money = (n: number) => n.toLocaleString('zh-TW')
export const get = (c: Cabinet, key: string): Cell => c.cells[key] ?? { type: 0, finish: 3 }
export function modify(c: Cabinet, key: string, patch: Partial<Cell>): Cabinet {
  return { ...c, cells: { ...c.cells, [key]: { ...get(c, key), ...patch } } }
}
export function quote(c: Cabinet) {
  const keys = ids(c)
  const lines = keys.map(key => {
    const cell = get(c, key)
    const board = 2100 + (c.width === 60 ? 450 : 0) + (c.depth === 40 ? 300 : 0)
    const type = types[cell.type], finish = finishes[cell.finish]
    return { key, item: type.name + '・' + finish.name, price: board + type.add + finish.add }
  })
  const frame = 2400 + keys.length * 420 + c.frame * 780
  return { lines, frame, total: frame + lines.reduce((n, line) => n + line.price, 0) }
}
