import type { Category } from '../registry.ts'

const layouts = {
  column: '留白雙欄', arch: '拱窗畫冊', vertical: '直書扉頁', cinema: '電影全幅',
  poster: '動態海報', press: '雜誌刊頭', panel: '資訊側欄', collage: '錯位拼貼',
  gallery: '橫幅畫廊', marquee: '劇場看板',
}

function brand<S extends string>(
  slug: S, category: Category, title: string, mark: string, industry: string[], style: string[],
  color: string[], format: keyof typeof layouts, features: string[], guideTitle: string,
) {
  return { slug, category, name: title + ' ' + mark, mark, industry, style, color, format, layout: layouts[format], guideTitle, features: [...features, guideTitle] }
}

export const collection = [
  brand('rill', 'dining', '溪間咖啡', 'Rill', ['咖啡店', '烘豆'], ['清新', '職人'], ['咖啡棕', '霧白'], 'column', ['烘豆日記', '咖啡風味'], '本月豆單'),
  brand('levain', 'dining', '日麥', 'Levain', ['麵包店', '烘焙'], ['法式', '手作'], ['奶油白', '磚紅'], 'press', ['烘焙日記', '麵包保存'], '出爐時間'),
  brand('nagi', 'dining', '鮨凪', 'NAGI', ['壽司', '日式料理', '無菜單'], ['日式', '靜謐'], ['墨黑', '朱紅'], 'vertical', ['板前料理', '食材介紹'], '季節握鮨'),
  brand('rouge', 'dining', '紅幕酒吧', 'Rouge', ['酒吧', '調酒'], ['復古', '夜色'], ['酒紅', '蜜桃粉'], 'marquee', ['吧台故事', '調酒介紹'], '今夜酒單'),

  brand('soma', 'fitness', '緩身', 'Soma', ['瑜珈', '瑜伽'], ['自然', '柔和'], ['鼠尾草綠', '燕麥白'], 'arch', ['瑜珈教室', '課程介紹'], '一週練習'),
  brand('crux', 'fitness', '岩點', 'CRUX', ['抱石', '攀岩'], ['工業', '運動'], ['亮橘', '黑色'], 'panel', ['場館介紹', '入場須知'], '岩壁分區'),
  brand('velo', 'fitness', '輪界', 'VÉLO', ['自行車', '公路車', '單車'], ['競速', '街頭'], ['炭黑', '螢光黃'], 'poster', ['車隊故事', '騎乘路線'], '週末路線'),
  brand('tide', 'fitness', '浪岸', 'Tide', ['衝浪', '水上活動'], ['海島', '活力'], ['海藍', '檸檬黃'], 'cinema', ['衝浪教學', '場地介紹'], '初學者的一堂課'),

  brand('axis', 'company', '衡理法律', 'AXIS', ['法律', '律師事務所'], ['沉穩', '專業'], ['午夜藍', '香檳金'], 'column', ['服務領域', '契約審閱'], '企業服務'),
  brand('helios', 'company', '日禾能源', 'Helios', ['太陽能', '綠能'], ['永續', '科技'], ['深綠', '草綠'], 'gallery', ['光電規劃', '案場維護'], '案場服務'),
  brand('relay', 'company', '聯航物流', 'RELAY', ['海運', '物流'], ['工業', '國際'], ['鈷藍', '白色'], 'panel', ['海運服務', '航線介紹'], '亞洲航線'),
  brand('desk', 'company', '鄰座', 'Desk.', ['共享辦公室', '空間租借'], ['北歐', '明亮'], ['番茄紅', '暖白'], 'collage', ['空間介紹', '辦公設施'], '工作空間'),

  brand('hours', 'product', '時敘', 'HEURES', ['腕錶', '手錶'], ['精品', '典雅'], ['墨綠', '金色'], 'cinema', ['腕錶工藝', '材質細節'], '機芯與外觀'),
  brand('form', 'product', '木序', 'FORM', ['家具', '木作'], ['北歐', '極簡'], ['陶土棕', '亞麻白'], 'gallery', ['設計理念', '家具細節'], '工房手記'),
  brand('scent', 'product', '浮香', 'Ambre', ['香水', '香氛'], ['法式', '感性'], ['橄欖灰', '象牙白'], 'arch', ['調香手記', '香調介紹'], '香氣層次'),
  brand('layer', 'product', '疊衣', 'LAYER', ['時裝', '服飾'], ['極簡', '時尚'], ['黑白', '暖灰'], 'press', ['服裝型錄', '剪裁細節'], '秋冬搭配'),

  brand('muse', 'culture', '界面美術館', 'MUSE', ['美術館', '展覽'], ['當代', '極簡'], ['群青', '白色'], 'press', ['當期展覽', '參觀須知'], '展間路線'),
  brand('blue', 'culture', '藍調現場', 'Blue Hour', ['爵士樂', '演出'], ['復古', '音樂'], ['深藍', '橘黃'], 'marquee', ['節目介紹', '爵士樂團'], '今晚曲目'),
  brand('folio', 'culture', '頁間書店', 'Folio', ['獨立書店', '閱讀'], ['文青', '復古'], ['墨綠', '霧白'], 'collage', ['書店故事', '共讀活動'], '本月選書'),
  brand('clay', 'culture', '土日陶所', 'Clay', ['陶藝', '手拉坯'], ['手作', '侘寂'], ['陶土棕', '杏色'], 'vertical', ['陶藝工房', '燒製工法'], '日用器物'),
  brand('reel', 'culture', '光座戲院', 'REEL', ['電影院', '影展'], ['懷舊', '電影'], ['暗紅', '奶油白'], 'gallery', ['電影介紹', '放映時間'], '放映室日誌'),

  brand('ridge', 'adventure', '稜行', 'RIDGE', ['登山', '健行'], ['戶外', '自然'], ['松綠', '琥珀'], 'cinema', ['健行路線', '登山紀行'], '山徑筆記'),
  brand('sail', 'adventure', '帆嶼', 'Vela', ['帆船', '包船'], ['地中海', '度假'], ['海藍', '象牙白'], 'column', ['航程介紹', '船上風景'], '午後航程'),
  brand('dawn', 'adventure', '朝空', 'Dawn', ['熱氣球', '觀光'], ['浪漫', '晨曦'], ['蜜桃粉', '落日橘'], 'arch', ['熱氣球飛行', '飛行日誌'], '飛行團隊'),
  brand('snow', 'adventure', '雪線', 'SNØ', ['滑雪', '滑雪場'], ['運動', '競速'], ['冰藍', '亮黃'], 'poster', ['雪場介紹', '裝備介紹'], '雪場分區'),

  brand('paws', 'service', '毛球日', 'Paws!', ['寵物美容', '洗澡'], ['活潑', '親和'], ['蛋黃', '可可棕'], 'collage', ['寵物美容', '洗護流程'], '洗護內容'),
  brand('vow', 'service', '誓日婚禮', 'Vow', ['婚禮', '婚顧'], ['浪漫', '花園'], ['藕粉', '橄欖綠'], 'cinema', ['婚禮紀事', '儀式設計'], '花園婚禮紀事'),
  brand('still', 'service', '定格寫真', 'STILL', ['攝影', '人像'], ['黑白', '紀實'], ['黑白', '銀灰'], 'poster', ['人像攝影', '拍攝理念'], '肖像筆記'),
  brand('note', 'service', '和音琴房', 'Nota', ['鋼琴', '音樂教室'], ['古典', '優雅'], ['石墨黑', '白色'], 'column', ['教學理念', '課程介紹'], '琴房課程'),
  brand('tea', 'service', '山澗茶席', 'SAN', ['茶藝', '台灣茶', '茶葉'], ['東方', '自然'], ['茶綠', '宣紙白'], 'vertical', ['茶園風土', '沖泡指南'], '四時茶譜'),
]

export type Brand = (typeof collection)[number]
export type Slug = Brand['slug']
export function photo(slug: Slug, scene: 'detail' | 'cover', small = false) {
  return import.meta.env.BASE_URL + 'collection/' + slug + '/' + scene + (small ? '-sm' : '') + '.webp'
}
