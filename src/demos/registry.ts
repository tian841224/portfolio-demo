import { lazy, type ComponentType } from 'react'
import { shops } from './shop/catalog.tsx'
import { TeaPreview } from './tea/Brand.tsx'
import { collection } from './collection/catalog.ts'
import { collectionPreview } from './collection/Preview.tsx'
import { systemPreview, posPreview, identityPreview, ProductPreview, SalonPreview, StudioPreview } from '../portal/Previews.tsx'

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
  booking: ['預約系統', '月曆式、步驟式、人員優先、服務優先、時段優先'],
  pos: ['POS 系統', '餐飲、零售、咖啡廳、自助結帳'],
  dashboard: ['後台管理', '物流調度、旅宿房務、數據儀表板、電商管理、客戶管理、庫存管理、專案管理'],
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
  ...collection.map((brand): Demo => ({
    ...brand,
    caption: brand.industry[0],
    id: brand.slug + '-01',
    path: '/demos/brand/' + brand.slug,
    Preview: collectionPreview(brand),
    Page: lazy(() => import('./collection/Page.tsx').then(module => ({ default: module.makePage(brand) }))),
  })),
  ...shops,
  {
    id: 'pos-cafe',
    category: 'pos',
    name: '日隅咖啡 hibi',
    path: '/demos/pos/cafe',
    industry: ['咖啡廳', '烘焙', '輕食'],
    style: ['溫暖', '日系'],
    color: ['暖橘', '米白'],
    layout: '照片快捷格',
    features: ['內用外帶', '加料', '暫存訂單', '折扣', '模擬收款', '找零', '收據', '交班結算', '角色權限', '後台管理', '電子發票', '會員集點', '商品管理', '外送接單', '取餐叫號', '配方扣料'],
    Preview: posPreview('cafe'),
    Page: lazy(() => import('./pos/cafe/CafePage.tsx')),
  },
  {
    id: 'pos-restaurant',
    category: 'pos',
    name: '澄川 SUMI',
    path: '/demos/pos/restaurant',
    industry: ['餐飲', '餐廳', '居酒屋'],
    style: ['和風', '溫暖'],
    color: ['炭灰', '米白', '朱紅'],
    layout: '餐飲桌位圖',
    features: ['開桌', '分桌點餐', '加點', '折扣', '模擬收款', '找零', '收據', '後台管理', '會員集點', '電子發票', '行動支付', '員工打卡', '跨店報表', '外送接單', '線上訂位', '掃碼點餐', '廚房出單', '配方扣料', '交班結算', '角色權限'],
    Preview: posPreview('restaurant'),
    Page: lazy(() => import('./pos/restaurant/RestaurantPage.tsx')),
  },
  {
    id: 'pos-retail',
    category: 'pos',
    name: 'OUTLINE 選物',
    path: '/demos/pos/retail',
    industry: ['服飾', '零售', '鞋包'],
    style: ['俐落', '機能'],
    color: ['鈷藍', '冷白'],
    layout: '零售條碼清單',
    features: ['條碼搜尋', '尺寸庫存', '暫存訂單', '折扣', '模擬收款', '找零', '收據', '後台管理', '會員集點', '電子發票', '行動支付', '員工打卡', '跨店報表', '交班結算', '角色權限'],
    Preview: posPreview('retail'),
    Page: lazy(() => import('./pos/retail/RetailPage.tsx')),
  },
  {
    id: 'pos-salon',
    category: 'booking',
    name: 'LUNE 髮藝',
    path: '/demos/pos/salon',
    industry: ['美業', '美髮', '沙龍'],
    style: ['簡約', '專業'],
    color: ['炭黑', '白色', '薰衣草紫'],
    layout: '設計師日程表',
    features: ['美業服務單', '現場客', '加購', '折扣', '模擬收款', '找零', '收據', '後台管理', '會員集點', '電子發票', '行動支付', '員工打卡', '跨店報表', '交班結算', '角色權限', '新增設計師', '設計師抽成', '預約改期', '取消預約', '服務管理', '班表'],
    Preview: posPreview('salon'),
    Page: lazy(() => import('./pos/salon/SalonPage.tsx')),
  },
  {
    id: 'booking-frame',
    category: 'booking',
    name: '光序影院 FRAME',
    path: '/demos/booking/frame',
    industry: ['影城', '電影', '票務'],
    style: ['沉浸', '暗色'],
    color: ['螢光橙', '午夜紫'],
    layout: '影廳座位圖',
    features: ['場次切換', '線上選位', '推薦雙人座', '票價試算', '模擬訂票', '電子票根'],
    Preview: systemPreview('frame'),
    Page: lazy(() => import('./booking/frame/Frame.tsx')),
  },
  {
    id: 'pos-kiosk',
    category: 'pos',
    name: '日日堡 BUN DAY',
    path: '/demos/pos/kiosk',
    industry: ['自助結帳', '餐飲', '速食'],
    style: ['美式', '活力'],
    color: ['黑色', '奶油白', '金黃'],
    layout: '自助點餐機',
    features: ['內用外帶', '套餐', '加購', '折扣', '模擬收款', '找零', '取餐號碼', '收據', '交班結算', '角色權限', '後台管理', '電子發票', '會員集點', '商品管理', '外送接單', '取餐叫號', '配方扣料'],
    Preview: posPreview('kiosk'),
    Page: lazy(() => import('./pos/kiosk/KioskPage.tsx')),
  },
  {
    id: 'dashboard-dispatch',
    category: 'dashboard',
    name: '渡線 Dispatch',
    caption: '物流調度',
    path: '/demos/dashboard/dispatch',
    industry: ['物流'],
    style: ['專業', '清晰'],
    color: ['墨藍', '冷灰'],
    layout: '車隊地圖與任務清單',
    features: ['運輸調度', '配送路線', '指派司機', '派車', '異常回報', '模擬簽收'],
    Preview: systemPreview('dispatch'),
    Page: lazy(() => import('./dashboard/dispatch/Dispatch.tsx')),
  },
  {
    id: 'dashboard-tide',
    category: 'dashboard',
    name: '泊岸旅宿 TIDE',
    caption: '旅館房務',
    path: '/demos/dashboard/tide',
    industry: ['旅宿'],
    style: ['典雅', '手繪插畫'],
    color: ['森林綠', '奶油白', '黃銅金'],
    layout: '橫向排房日曆與櫃檯帳冊',
    features: ['飯店訂房', '房況查詢', '預訂衝突檢查', '櫃檯入住', '辦理退房', '房務清掃', '住房率'],
    Preview: systemPreview('tide'),
    Page: lazy(() => import('./dashboard/tide/Tide.tsx')),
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
  { id: 'identity', label: '形象網站', categories: ['brand', 'product', 'company', 'dining', 'hotel', 'fitness', 'healthcare', 'floral', 'automotive', 'culture', 'adventure', 'service'], flow: ['認識品牌', '探索服務或產品', '查看聯絡資訊'] },
  { id: 'shop', label: '購物網站', categories: ['shop'], flow: ['挑選商品', '選擇規格', '加入購物車', '模擬結帳', '查看訂單'] },
  { id: 'pos', label: 'POS 系統', categories: ['pos'], flow: ['開單', '加購與折扣', '模擬收款找零', '產生收據'] },
  { id: 'ai-chat', label: 'AI 助理', categories: ['ai-chat'], flow: ['選擇情境', '提出問題', '查看模擬回覆', '取得建議'] },
  { id: 'booking', label: '預約系統', categories: ['booking'], flow: ['選擇服務', '指定人員', '選擇時段', '確認預約', '改期或取消'] },
  { id: 'dashboard', label: '後台管理', categories: ['dashboard'], flow: ['搜尋資料', '新增與修改', '瀏覽圖表', '匯出報表'] },
  { id: 'property', label: '房地產', categories: ['property'], flow: ['篩選物件', '比較格局與價格', '模擬預約看屋'] },
  { id: 'course', label: '線上課程', categories: ['course'], flow: ['選課試看', '加入課程', '追蹤進度', '查看測驗結果'] },
  { id: 'portfolio', label: '個人作品集', categories: ['portfolio'], flow: ['篩選作品', '查看案例', '預覽洽詢內容'] },
]
