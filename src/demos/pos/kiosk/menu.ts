import type { Option, Product } from '../../../features/pos.ts'

export const groups = ['全部餐點', '超值套餐', '手作漢堡', '酥炸點心', '沁涼飲品']
const names = [
  '經典起司牛肉堡', '香辣脆雞堡', '雙層重磅牛肉堡', '煙燻培根牛肉堡',
  '海鹽薯條', '黃金洋蔥圈', '酥炸雞塊', '紐奧良雞翅',
  '冰可樂', '檸檬紅茶', '巧克力奶昔', '草莓奶昔', '招牌脆雞堡套餐', '香酥魚排堡套餐',
]
const prices = [135, 125, 185, 175, 55, 65, 75, 95, 40, 50, 80, 85, 189, 199]
const variations: Option[][] = [
  [], [['薯條＋可樂', 0], ['薯條＋紅茶', 10]], [['單點', 0], ['薯條＋可樂', 70]],
  [['中份', 0], ['大份', 30]], [['中杯', 0], ['大杯', 15]],
]
const extras: Option[] = [['', 0], ['加起司', 15], ['加起司', 15], ['蜂蜜芥末醬', 10], ['加購薯條', 45]]
export const items: Product[] = names.map((name, photo) => {
  const group = photo >= 12 ? 1 : 2 + Math.floor(photo / 4)
  return { name, photo, price: prices[photo], category: groups[group], variants: variations[group], extra: extras[group] }
})
