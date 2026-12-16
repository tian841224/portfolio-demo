import { lazy } from 'react'
import type { Demo } from '../registry.ts'

export const stores = {
  mori: { name: '晴日 MORI', mark: 'MORI', industry: '女裝', style: ['日系', '甜美'], color: ['薄荷綠', '米白'], layout: '日常女裝型錄', feature: '雙色試穿與現貨尺寸', focus: '76%' },
  friday: { name: 'FRIDAY CLUB', mark: 'FRIDAY CLUB', industry: '女裝', style: ['街頭', '運動'], color: ['鈷藍', '檸檬黃'], layout: '每週新品榜', feature: '選尺寸快速加購', focus: '50%' },
  serie: { name: '序衣 SÉRIE', mark: 'SÉRIE', industry: '女裝', style: ['法式', '極簡'], color: ['象牙白', '墨黑'], layout: '穿搭畫冊', feature: '整套搭配選購', focus: '50%' },
  hiyori: { name: '日和生活選物', mark: '日和', industry: '家居', style: ['日系', '自然'], color: ['米白', '朱紅'], layout: '早餐桌提案', feature: '多人份搭配', focus: '61%' },
  eclat: { name: '映澤 ÉCLAT', mark: 'ÉCLAT', industry: '珠寶', style: ['極簡', '精品'], color: ['珍珠白', '暖灰'], layout: '藝廊式雙欄', feature: '送禮預算與包裝', focus: '43%' },
  shift: { name: '換檔 SHIFT', mark: 'SHIFT', industry: '服飾', style: ['街頭', '潮流'], color: ['炭黑', '白色'], layout: '實穿型錄', feature: '尺寸快選', focus: '46%' },
  grid: { name: '方格 3C', mark: 'GRID', industry: '3C', style: ['科技', '商城'], color: ['鈷藍', '深藍'], layout: '分館商城', feature: '機種規格比較', focus: '56%' },
  rove: { name: '漫行 ROVE', mark: 'ROVE', industry: '旅行箱', style: ['戶外', '品牌直營'], color: ['松綠', '沙白'], layout: '單品選配長頁', feature: '行李箱配色', focus: '85%' },
}

export type Shop = keyof typeof stores

export function imagePath(shop: Shop, image: string | number) {
  return import.meta.env.BASE_URL + 'shop/' + shop + '/' + image + '.webp'
}

function storePreview(shop: Shop) {
  const { mark, focus } = stores[shop]
  return function Preview() {
    return (
      <div className={'portfolio-art shop-preview sp-' + shop} aria-hidden="true">
        <img loading="lazy" alt="" src={imagePath(shop, 'cover-sm')} style={{ objectPosition: focus + ' center' }} />
        <img loading="lazy" alt="" src={imagePath(shop, 'second-sm')} />
        <span>{mark}</span>
      </div>
    )
  }
}

export const shops: Demo[] = (Object.keys(stores) as Shop[]).map(shop => {
  const { name, industry, style, color, layout, feature } = stores[shop]
  return {
    id: 'shop-' + shop, category: 'shop', name, path: '/demos/shop/' + shop, caption: industry,
    style, color, layout, industry: [industry],
    features: [feature, '商品搜尋', '規格選擇', '收藏', '購物車', '優惠券', '模擬結帳', '訂單查詢'],
    Preview: storePreview(shop),
    Page: lazy(() => import('./Store.tsx').then(({ Store }) => ({ default: () => <Store shop={shop} /> }))),
  }
})
