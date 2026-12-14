// 圖片由 scripts/render-product.mjs 算出，放在 public/product/
export const colors = [
  { id: 'silver', name: '月光銀', swatch: '#C7C7CC' },
  { id: 'night', name: '深海藍', swatch: '#26344F' },
  { id: 'sand', name: '暖沙', swatch: '#C9A87E' },
]

/** 回傳 <img> 需要的來源與原始尺寸，載入前就保留版面高度 */
export function image(name: string) {
  const width = name.startsWith('hero-') ? 1600 : 1200
  return { src: `${import.meta.env.BASE_URL}product/${name}.png`, width, height: (width * 9) / 10 }
}

export const headline = 'text-[clamp(40px,6vw,80px)] leading-[1.1] font-semibold tracking-tight'
