export type Layout = 'east' | 'west'

export const plans = {
  east: {
    code: 'A', name: '朝木', type: '1+1 房', area: 23.6, inside: 15.8, light: '東南向',
    rooms: ['客廳', '餐廚', '主臥', '書房'],
    captions: ['樹梢映在窗前，早晨的光一路照到沙發。', '沿牆收好廚具，替餐桌留下四人的位置。', '透過一層薄紗，讓自然光輕輕叫醒自己。', '一張靠窗的書桌，正好看見樹影。'],
    details: '淺橡木與棉麻織品',
  },
  west: {
    code: 'B', name: '暮禾', type: '2 房', area: 29.2, inside: 19.6, light: '西南向',
    rooms: ['客廳', '餐廚', '主臥', '次臥'],
    captions: ['越過行道樹望向城市，日落前的客廳最溫暖。', '石材中島面向餐桌，邊備餐邊聊天。', '胡桃木床頭接住傍晚最後一道光。', '把單人床靠窗安放，留出獨立的閱讀區。'],
    details: '胡桃木與橄欖綠布沙發',
  },
}

export const homes = [
  { id: 'A5', layout: 'east', floor: 5, price: 1388, available: true },
  { id: 'A3', layout: 'east', floor: 3, price: 1288, available: true },
  { id: 'A2', layout: 'east', floor: 2, price: 1198, available: false },
  { id: 'B7', layout: 'west', floor: 7, price: 1828, available: true },
  { id: 'B6', layout: 'west', floor: 6, price: 1768, available: true },
  { id: 'B4', layout: 'west', floor: 4, price: 1668, available: false },
] as const

export type Home = typeof homes[number]
export type Visit = { home: Home; day: string; time: string }
export const price = (amount: number) => amount.toLocaleString('zh-TW')
export const times = ['10:00', '13:30', '15:30']

export function visitDays() {
  const date = new Date()
  return [1, 2, 3, 4].map(offset => {
    const day = new Date(date.getTime() + offset * 86400000)
    return day.toLocaleDateString('zh-TW', { month: 'numeric', day: 'numeric', weekday: 'short', timeZone: 'Asia/Taipei' })
  })
}
