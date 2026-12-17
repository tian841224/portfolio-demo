import { line, ticket, type Option, type Product } from '../../../features/pos.ts'

const plate: Option[] = [['單份', 0], ['加量', 90]]
export const dishes: Product[] = [
  { photo: 0, name: '蔥燒雞腿串', price: 180, category: '炭火', variants: [['醬燒', 0], ['鹽烤', 0]], extra: ['加一串', 60] },
  { photo: 1, name: '厚切鮭魚刺身', price: 320, category: '前菜', variants: plate, extra: ['加山葵', 15] },
  { photo: 2, name: '海老天婦羅', price: 280, category: '主餐', variants: plate, extra: ['加白飯', 30] },
  { photo: 3, name: '明太子玉子燒', price: 160, category: '前菜', variants: plate, extra: ['加起司', 40] },
  { photo: 4, name: '炭燒牛小排', price: 480, category: '炭火', variants: [['五分熟', 0], ['七分熟', 0], ['全熟', 0]], extra: ['加白飯', 30] },
  { photo: 5, name: '鹽味毛豆', price: 90, category: '前菜', variants: [['薄鹽', 0], ['蒜香', 10]] },
  { photo: 6, name: '蒲燒鰻魚飯', price: 420, category: '主餐', variants: [['正常飯', 0], ['少飯', 0]], extra: ['溫泉蛋', 30] },
  { photo: 7, name: '焙火烏龍茶', price: 90, category: '甘味飲品', variants: [['正常冰', 0], ['去冰', 0]] },
  { photo: 8, name: '抹茶冰淇淋', price: 130, category: '甘味飲品', variants: [['兩球', 0], ['三球', 50]], extra: ['加紅豆', 20] },
]

export const initial = {
  A01: ticket('A042', 'A01', [line(dishes[4]), line(dishes[7], 2)], 2),
  A03: ticket('A046', 'A03', [line(dishes[1]), line(dishes[0], 2), line(dishes[2])], 3),
  B01: ticket('A045', 'B01', [line(dishes[2]), line(dishes[6], 2), line(dishes[5])], 4),
  C02: ticket('A043', 'C02', [line(dishes[4]), line(dishes[1])], 2),
  C03: ticket('A044', 'C03', [line(dishes[3]), line(dishes[0])], 2),
  D02: ticket('A041', 'D02', [line(dishes[6]), line(dishes[2])], 2),
}
export const areas = [
  ['A01', 'A02', 'A03', 'A04', 'B01', 'B02', 'C01', 'C02', 'C03', 'C04'],
  ['D01', 'D02', 'D03', 'D04', 'E01', 'E02'],
]

export function seats(id: string) {
  if (id.startsWith('B') || id.startsWith('E')) return 6
  if (['A01', 'A02', 'C03', 'C04'].includes(id)) return 2
  return 4
}
