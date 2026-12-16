// 三個展示區共用同一組產品照片。
export const colors = [
  { id: 'silver', name: '月光銀' },
  { id: 'night', name: '深海藍' },
  { id: 'sand', name: '暖沙' },
] as const

export function image(name: string) {
  return { src: import.meta.env.BASE_URL + 'product/finishes/' + name + '.webp', width: 620, height: 620 }
}
