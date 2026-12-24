import garden from './garden.webp'
import sea from './sea.webp'
import terrace from './terrace.webp'

export const photos: Record<number, { src: string; alt: string; detail: string; size: number }> = {
  2: {
    src: garden,
    alt: '一大床面向庭院綠意，床畔有獨立閱讀燈',
    detail: '內院綠蔭落在牆上，床邊備有閱讀燈。',
    size: 24,
  },
  3: {
    src: sea,
    alt: '兩張單人床並排，窗外是太平洋',
    detail: '窗邊有扶手椅，早起能望見海上日出。',
    size: 28,
  },
  5: {
    src: terrace,
    alt: '兩張雙人床和通往戶外露台的玻璃門',
    detail: '推開落地窗，一家人到獨立露台吹風。',
    size: 42,
  },
}
