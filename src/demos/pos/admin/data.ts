// 後台展示資料。全部是虛構示範數字，只在頁面記憶體中運作。
export type Kind = 'restaurant' | 'retail' | 'salon'

export interface StockItem {
  id: string
  name: string
  spec: string
  unit: string
  stock: number
  safety: number
  supplier: string
  cost: number
}

export interface Seed {
  store: string
  hours: number[]        // 11:00–21:00 每小時營業額
  orders: number         // 今日已結帳筆數
  guests: number         // 來客數、件數或服務人次
  guestLabel: string
  yesterday: number      // 昨日同時段營業額
  cash: number           // 現金占比 0–1
  labor: { hours: number, cost: number }
  top: [name: string, qty: number, amount: number][]
  week: number[]         // 過去七天營業額，最後一天為昨天
  stock: StockItem[]
  suppliers: string[]
  staff: [name: string, role: Role][]
  serviceCharge: boolean
}

export type Role = '店長' | '領班' | '收銀員'
export const firstHour = 11

export const permissions: Record<Role, string[]> = {
  店長: ['收銀', '報表', '匯出', '進出貨', '設定'],
  領班: ['收銀', '報表', '進出貨'],
  收銀員: ['收銀'],
}

const stock = (id: string, name: string, spec: string, unit: string, have: number, safety: number, supplier: string, cost: number): StockItem =>
  ({ id, name, spec, unit, stock: have, safety, supplier, cost })

export const seeds: Record<Kind, Seed> = {
  restaurant: {
    store: '澄川 SUMI 信義店',
    hours: [1200, 2400, 3100, 1800, 900, 1100, 2600, 5200, 6800, 4900, 2300],
    orders: 41, guests: 96, guestLabel: '來客數', yesterday: 29800, cash: .38,
    labor: { hours: 62, cost: 9800 },
    top: [['炭燒牛小排', 27, 12960], ['厚切鮭魚刺身', 31, 9920], ['蒲燒鰻魚飯', 19, 7980], ['海老天婦羅', 22, 6160], ['蔥燒雞腿串', 34, 6120]],
    week: [27400, 25100, 26800, 31200, 38900, 44100, 36500],
    stock: [
      stock('R01', '雞腿肉', '去骨・冷藏', 'kg', 12, 8, '大安生鮮', 210),
      stock('R02', '鮭魚清肉', '刺身級・冷凍', 'kg', 3, 5, '北海水產', 780),
      stock('R03', '牛小排', 'prime・切片', 'kg', 7, 6, '北海水產', 1250),
      stock('R04', '鰻魚', '蒲燒・冷凍', '尾', 14, 10, '北海水產', 190),
      stock('R05', '明太子', '盒裝 200g', '盒', 2, 4, '大安生鮮', 320),
      stock('R06', '新潟米', '10kg 袋裝', '包', 5, 3, '穗禾米行', 880),
      stock('R07', '抹茶粉', '宇治・100g', '罐', 6, 4, '穗禾米行', 420),
      stock('R08', '焙火烏龍茶葉', '600g 袋裝', '包', 0, 3, '穗禾米行', 560),
    ],
    suppliers: ['大安生鮮', '北海水產', '穗禾米行'],
    staff: [['林店長', '店長'], ['陳領班', '領班'], ['黃小安', '收銀員'], ['吳同學', '收銀員']],
    serviceCharge: true,
  },
  retail: {
    store: 'OUTLINE 選物 台北店',
    hours: [800, 2100, 3300, 2800, 1900, 2400, 3600, 4100, 5200, 3800, 1600],
    orders: 18, guests: 31, guestLabel: '售出件數', yesterday: 27600, cash: .22,
    labor: { hours: 36, cost: 5400 },
    top: [['機能防風外套', 4, 13120], ['復古慢跑鞋', 3, 8040], ['立領鋪棉背心', 3, 6840], ['多口袋工裝褲', 3, 5940], ['重磅寬版短袖', 6, 5340]],
    week: [24100, 21800, 22900, 26400, 33800, 41200, 27600],
    stock: [
      stock('S01', '機能防風外套', '鈷藍 / M', '件', 5, 3, 'OUTLINE 倉儲', 1500),
      stock('S02', '機能防風外套', '鈷藍 / L', '件', 0, 3, 'OUTLINE 倉儲', 1500),
      stock('S03', '重磅寬版短袖', '米白 / M', '件', 12, 6, '宏碩成衣', 320),
      stock('S04', '多口袋工裝褲', '橄欖綠 / S', '件', 0, 2, '宏碩成衣', 820),
      stock('S05', '復古慢跑鞋', '銀灰 / 26', '雙', 2, 3, '台南鞋業', 1150),
      stock('S06', '純棉帆布提袋', '原胚白 / F', '個', 0, 8, '宏碩成衣', 160),
      stock('S07', '經典棒球帽', '橘 / F', '頂', 3, 4, '宏碩成衣', 190),
    ],
    suppliers: ['OUTLINE 倉儲', '宏碩成衣', '台南鞋業'],
    staff: [['周店長', '店長'], ['許領班', '領班'], ['陳店員', '收銀員']],
    serviceCharge: false,
  },
  salon: {
    store: 'LUNE 髮藝 敦南店',
    hours: [0, 4800, 3200, 2400, 1600, 5400, 4600, 3800, 6200, 3000, 0],
    orders: 12, guests: 12, guestLabel: '服務人次', yesterday: 29400, cash: .15,
    labor: { hours: 24, cost: 7200 },
    top: [['質感染髮', 5, 12000], ['柔霧燙髮', 2, 6400], ['設計剪髮', 6, 5400], ['深層護髮', 3, 4200], ['頭皮養護', 3, 3600]],
    week: [26800, 24200, 28900, 30100, 37600, 45300, 29400],
    stock: [
      stock('L01', '染膏', '6/0 自然棕', '支', 9, 6, '艾曼美髮材料', 230),
      stock('L02', '雙氧乳', '6% 1000ml', '瓶', 2, 3, '艾曼美髮材料', 180),
      stock('L03', '護髮膜', '修護型 500g', '罐', 4, 3, '森髮企業', 520),
      stock('L04', '洗髮精', '沙龍專用 1L', '瓶', 7, 4, '森髮企業', 380),
      stock('L05', '燙髮藥劑', '柔霧捲專用', '組', 1, 3, '艾曼美髮材料', 450),
      stock('L06', '染髮手套', '100 入', '盒', 0, 2, '森髮企業', 95),
    ],
    suppliers: ['艾曼美髮材料', '森髮企業'],
    staff: [['Nina', '店長'], ['Kai', '領班'], ['Zoe', '收銀員']],
    serviceCharge: false,
  },
}
