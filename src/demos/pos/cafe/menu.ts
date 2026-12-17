import type { Option, Product } from '../../../features/pos.ts'

const hot: Option[] = [['中杯・熱', 0], ['大杯・熱', 20]]
const iced: Option[] = [['正常冰', 0], ['少冰', 0], ['去冰', 0]]
const milk: Option = ['換燕麥奶', 20]
const espresso: Option = ['加濃縮咖啡', 20]
const sweet: Option[] = [['單份', 0], ['雙人分享', 90]]
export const items: Product[] = [
  { photo: 0, name: '經典拿鐵', category: '咖啡', price: 130, variants: hot, extra: milk },
  { photo: 1, name: '冰美式咖啡', category: '咖啡', price: 100, variants: iced, extra: espresso },
  { photo: 2, name: '宇治抹茶歐蕾', category: '非咖啡', price: 150, variants: iced, extra: milk },
  { photo: 3, name: '法式奶油可頌', category: '烘焙', price: 80, variants: [['回烤', 0], ['常溫', 0]], extra: ['加奶油', 15] },
  { photo: 4, name: '冰燕麥拿鐵', category: '咖啡', price: 150, variants: iced, extra: espresso },
  { photo: 5, name: '巴斯克乳酪', category: '甜點', price: 160, variants: sweet, extra: ['加鮮奶油', 15] },
  { photo: 6, name: '卡布奇諾', category: '咖啡', price: 130, variants: hot, extra: milk },
  { photo: 7, name: '柚香氣泡飲', category: '非咖啡', price: 140, variants: iced, extra: ['加蜂蜜', 10] },
  { photo: 8, name: '莓果法式吐司', category: '烘焙', price: 190, variants: sweet, extra: ['加冰淇淋', 40] },
  { photo: 9, name: '濃縮咖啡', category: '咖啡', price: 90, variants: [['單份', 0], ['雙份', 30]] },
  { photo: 10, name: '蜂蜜檸檬紅茶', category: '非咖啡', price: 120, variants: iced, extra: ['加蜂蜜', 10] },
  { photo: 11, name: '提拉米蘇', category: '甜點', price: 150, variants: sweet, extra: ['加冰淇淋', 40] },
]
