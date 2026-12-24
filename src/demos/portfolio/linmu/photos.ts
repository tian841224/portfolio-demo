import water from './water.webp'
import red from './red.webp'
import lane from './lane.webp'
import clay from './clay.webp'
import wind from './wind.webp'
import glaze from './glaze.webp'
import ocean from './ocean.webp'
import port from './port.webp'

const projects = {
  運動: { name: '越過白浪', year: 2026, city: '宜蘭・外澳', brief: '為海泳俱樂部拍攝夏季形象。橙色泳帽是兩張照片的座標，從一口氣的距離，拉遠到看見整片海。' },
  時尚: { name: '風的形狀', year: 2026, city: '台北・南港', brief: '雨衣系列的秋冬型錄。讓衣服先動起來，再看紅色在哪裡停下。整組照片只搭一張藍色背景紙。' },
  紀實: { name: '雨落之前，燈亮以後', year: 2025, city: '基隆・中山區', brief: '沿著山坡走到港邊，記錄冬天傍晚五點到六點的基隆。每天只有幾分鐘，街燈和天光一樣亮。' },
  靜物: { name: '土的刻度', year: 2025, city: '新北・鶯歌', brief: '替陶藝工作室記錄兩件手捏器物。午後把展台移向窗邊，等瓶子的影子慢慢靠近黑碗。' },
}
export type Genre = keyof typeof projects
export const filters = ['全部', '運動', '時尚', '紀實', '靜物'] as const

function photo(src: string, genre: Genre, title: string, en: string, alt: string, exposure: string, note: string, upright = false) {
  return { src, genre, title, en, alt, exposure, note, upright, project: projects[genre] }
}

export const photos = [
  photo(water, '運動', '換氣', 'Inhale', '清晨海面上，橘色泳帽的泳者側身換氣', '24 mm　ƒ/4　1/1600 s', '防水罩半浸在海裡。連拍到第三趟，泳者的手肘和遠山連成了一條線。'),
  photo(red, '時尚', '立領', 'High Collar', '鮮紅高領風衣和深藍背景之間，模特兒抬起下巴', '50 mm　ƒ/8　1/200 s', '從胸口的高度往上拍，風扇開到最小，讓幾根頭髮越過藍色。', true),
  photo(lane, '紀實', '回家的人', 'Homebound', '雨中撐傘的行人沿著山城階梯往港口走', '35 mm　ƒ/2　1/60 s', '躲在屋簷下收相機時，有人剛好打開一把透明的傘。', true),
  photo(clay, '靜物', '對坐', 'Two Forms', '斜陽下的乳白色陶瓶與黑色三足碗', '80 mm　ƒ/11　1/125 s', '把碗墊高兩公分，讓三隻小腳和瓶口的影子疊在一起。'),
  photo(wind, '時尚', '騰空', 'Off Ground', '穿紅色風衣的模特兒在藍色棚景前跨步躍起', '35 mm　ƒ/8　1/30 s', '先讓慢快門留住下襬的軌跡，最後一刻用閃光定住側臉。'),
  photo(glaze, '靜物', '留痕', 'Trace', '陶瓶口和粗糙的縱向刻紋在側光中浮現', '120 mm　ƒ/8　1/125 s', '靠近到只剩下瓶身的一側，讓指腹壓過濕土的痕跡像一組起伏的山。', true),
  photo(port, '紀實', '靠岸', 'Berth', '藍色雨幕中，貨輪穿過港邊起重機和山城燈火', '180 mm　ƒ/4　1/125 s', '長鏡頭把海港和住家拉到一起，船艙的小窗像山上的一戶人家。'),
  photo(ocean, '運動', '離岸', 'Open Water', '從空中俯看海浪和一個戴橘色泳帽的泳者', '24 mm　ƒ/5.6　1/800 s', '從水面升到空中，直到泳者變成一個橘色的點，海才有了尺度。'),
]
export type Photo = typeof photos[number]
export const no = (n: number) => String(n).padStart(2, '0')
export const numberOf = (p: Photo) => no(photos.indexOf(p) + 1)
