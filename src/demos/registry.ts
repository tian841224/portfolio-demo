import { lazy, type ComponentType } from 'react'
import { ProductPreview, SalonPreview, StudioPreview } from '../portal/Previews.tsx'

export const categories = {
  shop: ['購物網站', '極簡精品、日系生活、潮流服飾、大型商城、品牌直營'],
  company: ['企業形象', '科技企業、專業商務、極簡質感、創意設計、永續自然'],
  brand: ['美業形象', '韓系清新、法式優雅、暗黑奢華、日系無印、粉嫩甜美'],
  product: ['產品形象', '科技沉浸、精品展示、動態敘事、極簡產品、活力行銷'],
  ordering: ['線上點餐', '圖片菜單、快速點餐、餐廳質感、飲料客製、外送平台'],
  booking: ['預約系統', '月曆式、步驟式、人員優先、服務優先、時段優先'],
  pos: ['POS 系統', '餐飲、零售、咖啡廳、美業、自助結帳'],
  dashboard: ['後台管理', '數據儀表板、電商管理、客戶管理、庫存管理、專案管理'],
  'ai-chat': ['AI 助理', '對話式、浮動客服、文件問答、購物導購、工作助手'],
  property: ['房地產', '豪宅展示、地圖搜尋、建案介紹、租屋平台、房仲個人'],
  course: ['線上課程', '課程商城、學習平台、講師品牌、影音教學、會員訂閱'],
  portfolio: ['個人作品集', '瀑布流、雜誌編排、全螢幕、極簡網格、創意互動'],
} as const

export type Category = keyof typeof categories

export interface Demo {
  id: string
  category: Category
  name: string
  path: string
  industry: string[]
  style: string[]
  color: string[]
  layout: string
  features: string[]
  Preview: ComponentType
  Page: ComponentType
}

// 只有已開放的版本才會出現在首頁與路由中。縮圖不匯入完整頁面。
export const demos: Demo[] = [
  {
    id: 'salon-01',
    category: 'brand',
    name: '霧白 ATELIER',
    path: '/demos/brand/salon',
    industry: ['美髮', '美容', '沙龍', '護膚'],
    style: ['優雅', '法式'],
    color: ['可可棕', '象牙白'],
    layout: '沉浸長頁',
    features: ['療程價格', '服務介紹', '團隊展示', '文章閱讀', '聯絡諮詢'],
    Preview: SalonPreview,
    Page: lazy(() => import('./brand/SalonPage.tsx')),
  },
  {
    id: 'product-01',
    category: 'product',
    name: '聆 One',
    path: '/demos/brand/product',
    industry: ['耳機', '3C', '消費電子'],
    style: ['科技', '極簡'],
    color: ['黑白', '銀色'],
    layout: '捲動敘事',
    features: ['試聽音景', '顏色切換', '降噪模式', '產品規格', '模擬預購'],
    Preview: ProductPreview,
    Page: lazy(() => import('./product/ProductPage.tsx')),
  },
  {
    id: 'studio-01',
    category: 'company',
    name: '汐序建築 SEVRA',
    path: '/demos/brand/sevra',
    industry: ['建築', '空間設計', '設計事務所'],
    style: ['現代', '攝影'],
    color: ['暮藍', '暖白'],
    layout: '全幅圖集',
    features: ['作品切換', '案例詳情', '圖集與清單', '模擬洽詢'],
    Preview: StudioPreview,
    Page: lazy(() => import('./studio/StudioPage.tsx')),
  },
]

// 主目錄按用途分組，category 則保留每個版型的題材與既有網址。
interface WebsiteType {
  id: string
  label: string
  categories: Category[]
  flow: string[]
}

export const websiteTypes: WebsiteType[] = [
  { id: 'identity', label: '形象網站', categories: ['brand', 'product', 'company'], flow: ['認識品牌', '探索服務或產品', '模擬諮詢或預購'] },
  { id: 'shop', label: '購物網站', categories: ['shop'], flow: ['挑選商品', '選擇規格', '加入購物車', '模擬結帳', '查看訂單'] },
  { id: 'pos', label: 'POS 系統', categories: ['pos'], flow: ['開單', '加購與折扣', '模擬收款找零', '產生收據'] },
  { id: 'ordering', label: '點餐系統', categories: ['ordering'], flow: ['瀏覽菜單', '客製餐點', '選擇取餐方式', '追蹤訂單'] },
  { id: 'ai-chat', label: 'AI 助理', categories: ['ai-chat'], flow: ['選擇情境', '提出問題', '查看模擬回覆', '取得建議'] },
  { id: 'booking', label: '預約系統', categories: ['booking'], flow: ['選擇服務', '指定人員', '選擇時段', '確認預約', '改期或取消'] },
  { id: 'dashboard', label: '後台管理', categories: ['dashboard'], flow: ['搜尋資料', '新增與修改', '瀏覽圖表', '匯出報表'] },
  { id: 'property', label: '房地產', categories: ['property'], flow: ['篩選物件', '比較格局與價格', '模擬預約看屋'] },
  { id: 'course', label: '線上課程', categories: ['course'], flow: ['選課試看', '加入課程', '追蹤進度', '查看測驗結果'] },
  { id: 'portfolio', label: '個人作品集', categories: ['portfolio'], flow: ['篩選作品', '查看案例', '預覽洽詢內容'] },
]
