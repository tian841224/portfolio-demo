import { lazy, type ComponentType } from 'react'
import { shops } from './shop/catalog.tsx'
import { TeaPreview } from './tea/Brand.tsx'
import { collection } from './collection/catalog.ts'
import { collectionPreview } from './collection/Preview.tsx'
import { identityPreview, ProductPreview, SalonPreview, StudioPreview } from '../portal/Previews.tsx'

export const categories = {
  shop: ['購物網站', '日常女裝、運動休閒、法式選品、家居、珠寶、潮流服飾、3C、旅行箱'],
  company: ['企業形象', '科技企業、專業商務、極簡質感、創意設計、永續自然'],
  brand: ['美業形象', '韓系清新、法式優雅、暗黑奢華、日系無印、粉嫩甜美'],
  product: ['產品形象', '科技沉浸、精品展示、動態敘事、極簡產品、活力行銷'],
  dining: ['餐飲形象', '套餐、烘焙、咖啡、板前料理、酒吧'],
  hotel: ['旅宿形象', '度假、自然、海岸客房導覽'],
  fitness: ['運動形象', '跑團、瑜珈、抱石、單車、衝浪'],
  healthcare: ['醫療形象', '清新、親和、醫師名錄'],
  floral: ['花藝形象', '浪漫、手作、花藝畫冊'],
  automotive: ['汽車形象', '性能、工業、車款展間'],
  culture: ['藝文形象', '展覽、演出、書店、陶藝、電影'],
  adventure: ['旅遊形象', '登山、帆船、熱氣球、滑雪'],
  service: ['生活服務', '寵物、婚禮、攝影、音樂、茶藝'],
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
  caption?: string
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
    features: ['療程價格', '服務介紹', '團隊展示', '文章閱讀', '交通位置'],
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
    layout: '耳機試聽台',
    features: ['試聽音景', '配色展示', '降噪介紹', '產品規格'],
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
    layout: '建築索引與大圖',
    features: ['作品切換', '案例詳情', '圖集與清單', '事務所介紹', '現場手記'],
    Preview: StudioPreview,
    Page: lazy(() => import('./studio/StudioPage.tsx')),
  },
  {
    id: 'brasa-01',
    category: 'dining',
    name: '炭室 BRASA',
    path: '/demos/brand/brasa',
    industry: ['餐廳', '炭火料理', '餐酒館'],
    style: ['復古', '歐陸'],
    color: ['酒紅', '奶油白'],
    layout: '餐廳內景與晚餐單',
    features: ['季節菜單', '餐廳空間', '餐茶搭配'],
    Preview: identityPreview('brasa'),
    Page: lazy(() => import('./identity/Brasa.tsx')),
  },
  {
    id: 'luma-01',
    category: 'hotel',
    name: '澄隅 LUMA',
    path: '/demos/brand/luma',
    industry: ['飯店', '旅宿', '度假村', '民宿'],
    style: ['度假', '自然'],
    color: ['海松綠', '沙白'],
    layout: '海岸客房畫廊',
    features: ['客房介紹', '旅宿風景', '入住指南'],
    Preview: identityPreview('luma'),
    Page: lazy(() => import('./identity/Luma.tsx')),
  },
  {
    id: 'pace-01',
    category: 'fitness',
    name: '序速 PACE CLUB',
    path: '/demos/brand/pace',
    industry: ['健身', '跑團', '運動訓練', '跑步'],
    style: ['街頭', '運動'],
    color: ['螢光黃', '炭黑'],
    layout: '團練里程號碼布',
    features: ['每週課表', '跑步訓練', '集合地點', '跑團故事'],
    Preview: identityPreview('pace'),
    Page: lazy(() => import('./identity/Pace.tsx')),
  },
  {
    id: 'aoba-01',
    category: 'healthcare',
    name: '青禾牙醫 Aoba',
    path: '/demos/brand/aoba',
    industry: ['牙醫', '醫療', '診所'],
    style: ['清新', '親和'],
    color: ['薄荷綠', '暖白'],
    layout: '診間與科別導覽',
    features: ['診療項目', '醫師介紹', '初診須知', '看診流程'],
    Preview: identityPreview('aoba'),
    Page: lazy(() => import('./identity/Aoba.tsx')),
  },
  {
    id: 'hanahi-01',
    category: 'floral',
    name: '枝日 Hanahi',
    path: '/demos/brand/hanahi',
    industry: ['花藝', '花店', '送禮', '婚禮'],
    style: ['浪漫', '手作'],
    color: ['藕粉', '莓紅'],
    layout: '季節花束色票',
    features: ['花束作品', '花室故事', '花束照顧'],
    Preview: identityPreview('hanahi'),
    Page: lazy(() => import('./identity/Hanahi.tsx')),
  },
  {
    id: 'arc-01',
    category: 'automotive',
    name: '弧線 ARC / GT',
    path: '/demos/brand/arc',
    industry: ['汽車', '租車', '跑車', '租賃'],
    style: ['性能', '工業'],
    color: ['石墨黑', '橘紅'],
    layout: '車系側欄展間',
    features: ['車款切換', '規格比較', '展間資訊', '車身設計'],
    Preview: identityPreview('arc'),
    Page: lazy(() => import('./identity/Arc.tsx')),
  },
  ...collection.map((brand): Demo => ({
    ...brand,
    caption: brand.industry[0],
    id: brand.slug + '-01',
    path: '/demos/brand/' + brand.slug,
    Preview: collectionPreview(brand),
    Page: lazy(() => import('./collection/Page.tsx').then(module => ({ default: module.makePage(brand) }))),
  })),
  {
    id: 'tea-01',
    category: 'service',
    name: '山澗茶席 SAN',
    caption: '茶藝',
    path: '/demos/brand/tea',
    industry: ['茶藝', '台灣茶', '茶葉', '烏龍茶', '阿里山'],
    style: ['東方', '自然'],
    color: ['茶綠', '宣紙白'],
    layout: '直式導覽與品茶席',
    features: ['茶園風土', '沖泡指南', '四時茶譜', '茶湯比較'],
    Preview: TeaPreview,
    Page: lazy(() => import('./tea/TeaPage.tsx')),
  },
  ...shops,
]

// 主目錄按用途分組，category 則保留每個版型的題材與既有網址。
interface WebsiteType {
  id: string
  label: string
  categories: Category[]
  flow: string[]
}

export const websiteTypes: WebsiteType[] = [
  { id: 'identity', label: '形象網站', categories: ['brand', 'product', 'company', 'dining', 'hotel', 'fitness', 'healthcare', 'floral', 'automotive', 'culture', 'adventure', 'service'], flow: ['認識品牌', '探索服務或產品', '查看聯絡資訊'] },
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
