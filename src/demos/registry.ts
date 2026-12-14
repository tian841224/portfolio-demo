export type DemoId = 'shop' | 'brand' | 'pos' | 'ordering' | 'ai-chat' | 'booking'

export interface Demo {
  id: DemoId
  name: string
}

export const demos: Demo[] = [
  { id: 'shop', name: '購物網站' },
  { id: 'brand', name: '形象網站' },
  { id: 'pos', name: 'POS 系統' },
  { id: 'ordering', name: '點餐系統' },
  { id: 'ai-chat', name: 'AI 助理' },
  { id: 'booking', name: '預約系統' },
]
