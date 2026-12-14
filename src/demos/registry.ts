export type DemoId = 'shop' | 'brand' | 'pos' | 'ordering' | 'ai-chat'

export interface Demo {
  id: DemoId
  name: string
  /** wide 的卡片一列放兩張，其餘三張 */
  wide?: boolean
}

export const demos: Demo[] = [
  { id: 'shop', name: '購物網站', wide: true },
  { id: 'brand', name: '形象網站', wide: true },
  { id: 'pos', name: 'POS 系統' },
  { id: 'ordering', name: '點餐系統' },
  { id: 'ai-chat', name: 'AI 助理' },
]
