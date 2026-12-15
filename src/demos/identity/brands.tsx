// 只提供目錄與站內共用的識別，完整頁面由各路由載入。
export const brands = {
  brasa: { word: 'BRASA', cover: 'fire', second: 'chef', focus: '55%' },
  luma: { word: 'LUMA', cover: 'terrace', second: 'ocean', focus: '55%' },
  pace: { word: 'PACE CLUB', cover: 'start', second: 'track', focus: '52%' },
  aoba: { word: '青禾牙醫', cover: 'consult', second: 'clinic', focus: '78%' },
  hanahi: { word: 'Hanahi', cover: 'rose', second: 'florist', focus: '50%' },
  arc: { word: 'ARC / GT', cover: 'panamera', second: 'audi', focus: '48%' },
}

export type Brand = keyof typeof brands
export const photo = (brand: Brand, name: string) => `${import.meta.env.BASE_URL}identity/${brand}/${name}.webp`

export function Wordmark({ brand }: { brand: Brand }) {
  return (
    <span className={'id-mark mark-' + brand}>
      {brand === 'luma' && <svg viewBox="0 0 42 34" width="36" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <path d="M8 19a13 13 0 0 1 26 0M1 19h40M3 24q4-2 9 0t9 0 9 0 9 0M8 29q2-1 5 0 4 2 8 0t9 0l4 .5"/>
      </svg>}
      {brand === 'aoba' && <svg viewBox="0 0 40 40" width="35" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="M18 10C8 2 1 11 6 22c2 4 2 14 6 14s3-14 8-14 4 14 8 14 4-10 6-14c1-3 2-5 1-8M20 16Q21 4 34 3 33 15 20 16Z"/>
      </svg>}
      {brand === 'pace' && <svg viewBox="0 0 34 30" width="32" fill="currentColor" aria-hidden="true"><path d="M0 28 12 2h7L7 28zm11 0L23 2h10L21 28z"/></svg>}
      {brands[brand].word}
    </span>
  )
}
