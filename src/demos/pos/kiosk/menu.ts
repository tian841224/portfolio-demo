import type { Line, Option, Product } from '../../../features/pos.ts'

export const groups = ['全部餐點', '超值套餐', '手作漢堡', '酥炸點心', '沁涼飲品']
const names = [
  '經典起司牛肉堡',
  '香辣脆雞堡',
  '雙層重磅牛肉堡',
  '煙燻培根牛肉堡',
  '海鹽薯條',
  '黃金洋蔥圈',
  '酥炸雞塊',
  '紐奧良雞翅',
  '冰可樂',
  '檸檬紅茶',
  '巧克力奶昔',
  '草莓奶昔',
  '招牌脆雞堡套餐',
  '香酥魚排堡套餐',
]
const prices = [135, 125, 185, 175, 55, 65, 75, 95, 40, 50, 80, 85, 189, 199]

export const sides = [
  { id: 4, label: '薯條', delta: 0 },
  { id: 5, label: '洋蔥圈', delta: 10 },
  { id: 6, label: '雞塊', delta: 20 },
]
export const drinks = [
  { id: 8, label: '可樂', delta: 0 },
  { id: 9, label: '紅茶', delta: 10 },
  { id: 10, label: '巧克力奶昔', delta: 40 },
]
export const combos = sides.flatMap((side) => drinks.map((drink) => ({ side, drink })))
const mealOptions = (base: number): Option[] =>
  combos.map(({ side, drink }) => [side.label + '＋' + drink.label, base + side.delta + drink.delta])
const variations: Option[][] = [
  [],
  mealOptions(0),
  [['單點', 0], ...mealOptions(70)],
  [
    ['中份', 0],
    ['大份', 30],
  ],
  [
    ['中杯', 0],
    ['大杯', 15],
  ],
]
const extras: Option[] = [
  ['', 0],
  ['加起司', 15],
  ['加起司', 15],
  ['蜂蜜芥末醬', 10],
  ['加購薯條', 45],
]
export const items: Product[] = names.map((name, photo) => {
  const group = photo >= 12 ? 1 : 2 + Math.floor(photo / 4)
  return {
    name,
    photo,
    price: prices[photo],
    category: groups[group],
    variants: variations[group],
    extra: extras[group],
  }
})

export function mealOf({ item, variant }: Line) {
  if (item.category === groups[1]) return combos[variant]
  if (item.category === groups[2] && variant > 0) return combos[variant - 1]
}

type Usage = Record<string, number>
export function burgerUsage(entry: Line, recipes: Record<number, Usage>) {
  const formula = { ...recipes[entry.item.photo] }
  function include(id: number) {
    for (const [code, quantity] of Object.entries(recipes[id] ?? {})) formula[code] = (formula[code] ?? 0) + quantity
  }
  const pair = mealOf(entry)
  if (pair) {
    // A pre-composed meal already includes the standard side and cup. A standalone burger does not.
    const builtIn = entry.item.category === groups[1]
    if (!builtIn || pair.side.id !== 4) {
      if (builtIn) delete formula.B04
      include(pair.side.id)
    }
    if (!builtIn || pair.drink.id !== 8) {
      if (builtIn) delete formula.B06
      include(pair.drink.id)
    }
  }
  if (entry.item.category === groups[3] && entry.variant === 1) {
    for (const id of ['B04', 'B07', 'B08', 'B09']) if (formula[id]) formula[id] *= 1.5
  }
  if (entry.extra && entry.item.extra?.[0] === '加購薯條') include(4)
  return formula
}
