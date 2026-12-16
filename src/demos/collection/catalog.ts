import type { Category } from '../registry.ts'

function brand<S extends string>(
  slug: S, category: Category, title: string, mark: string, industry: string[], style: string[],
  color: string[], layout: string, features: string[], guideTitle: string,
) {
  return { slug, category, name: title + ' ' + mark, mark, industry, style, color, layout, guideTitle, features: [...features, guideTitle] }
}

export const collection = [
  brand('nagi', 'dining', '鮨凪', 'NAGI', ['壽司', '日式料理', '無菜單'], ['日式', '靜謐'], ['墨黑', '朱紅'], '板前逐貫品鑑', ['板前料理', '食材介紹'], '季節握鮨'),
  brand('rouge', 'dining', '紅幕酒吧', 'Rouge', ['酒吧', '調酒'], ['復古', '夜色'], ['酒紅', '蜜桃粉'], '暗場翻頁酒單', ['吧台故事', '調酒介紹'], '今夜酒單'),

  brand('crux', 'fitness', '岩點', 'CRUX', ['抱石', '攀岩'], ['工業', '運動'], ['亮橘', '黑色'], '岩館分區指標', ['場館介紹', '入場須知'], '岩壁分區'),
  brand('tide', 'fitness', '浪岸', 'Tide', ['衝浪', '水上活動'], ['海島', '活力'], ['海藍', '檸檬黃'], '浪線與教學時間軸', ['衝浪教學', '場地介紹'], '初學者的一堂課'),

  brand('relay', 'company', '聯航物流', 'RELAY', ['海運', '物流'], ['工業', '國際'], ['鈷藍', '白色'], '港口航線圖', ['海運服務', '航線介紹'], '亞洲航線'),
  brand('desk', 'company', '鄰座', 'Desk.', ['共享辦公室', '空間租借'], ['北歐', '明亮'], ['番茄紅', '暖白'], '工作空間巡覽', ['空間介紹', '辦公設施'], '工作空間'),

  brand('hours', 'product', '時敘', 'HEURES', ['腕錶', '手錶'], ['精品', '典雅'], ['墨綠', '金色'], '腕錶微距展台', ['腕錶工藝', '材質細節'], '機芯與外觀'),

  brand('muse', 'culture', '界面美術館', 'MUSE', ['美術館', '展覽'], ['當代', '極簡'], ['群青', '白色'], '展覽海報與樓層導覽', ['當期展覽', '參觀須知'], '展間路線'),
  brand('blue', 'culture', '藍調現場', 'Blue Hour', ['爵士樂', '演出'], ['復古', '音樂'], ['深藍', '橘黃'], '爵士演出海報', ['節目介紹', '爵士樂團'], '今晚曲目'),

  brand('ridge', 'adventure', '稜行', 'RIDGE', ['登山', '健行'], ['戶外', '自然'], ['松綠', '琥珀'], '山徑行程選圖', ['健行路線', '登山紀行'], '山徑筆記'),
  brand('sail', 'adventure', '帆嶼', 'Vela', ['帆船', '包船'], ['地中海', '度假'], ['海藍', '象牙白'], '航海日誌', ['航程介紹', '船上風景'], '午後航程'),

  brand('paws', 'service', '毛球日', 'Paws!', ['寵物美容', '洗澡'], ['活潑', '親和'], ['蛋黃', '可可棕'], '犬種毛質圖鑑', ['寵物美容', '洗護流程'], '洗護內容'),
  brand('vow', 'service', '誓日婚禮', 'Vow', ['婚禮', '婚顧'], ['浪漫', '花園'], ['藕粉', '橄欖綠'], '花園婚禮相冊', ['婚禮紀事', '儀式設計'], '花園婚禮紀事'),
  brand('still', 'service', '定格寫真', 'STILL', ['攝影', '人像'], ['黑白', '紀實'], ['黑白', '銀灰'], '黑白人像聯絡印樣', ['人像攝影', '拍攝理念'], '肖像筆記'),
  brand('note', 'service', '和音琴房', 'Nota', ['鋼琴', '音樂教室'], ['古典', '優雅'], ['石墨黑', '白色'], '房間與試奏鍵盤', ['教學理念', '課程介紹'], '琴房課程'),
]

export type Brand = (typeof collection)[number]
export type Slug = Brand['slug']
export function photo(slug: Slug, scene: 'detail' | 'cover', small = false) {
  return import.meta.env.BASE_URL + 'collection/' + slug + '/' + scene + (small ? '-sm' : '') + '.webp'
}
