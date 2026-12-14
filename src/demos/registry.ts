export type DemoId = 'shop' | 'brand' | 'product' | 'pos' | 'ordering' | 'ai-chat' | 'booking'

export interface Demo {
  id: DemoId
  name: string
  /** 已開放的 Demo 路由；沒有代表即將推出 */
  path?: string
}

export const demos: Demo[] = [
  { id: 'shop', name: '購物網站' },
  { id: 'brand', name: '形象網站', path: '/demos/brand' },
  { id: 'pos', name: 'POS 系統' },
  { id: 'ordering', name: '點餐系統' },
  { id: 'ai-chat', name: 'AI 助理' },
  { id: 'booking', name: '預約系統' },
]

/** 「形象網站」卡片點進去後的版型選單 */
export const brandSites: Demo[] = [
  { id: 'brand', name: '美業形象網站', path: '/demos/brand/salon' },
  { id: 'product', name: '產品形象網站', path: '/demos/brand/product' },
]
