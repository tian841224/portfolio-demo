import acorn from './acorn.webp'
import shorecrab from './shorecrab.webp'
import lettuce from './lettuce.webp'
import periwinkle from './periwinkle.webp'
import patella from './patella.webp'
import turban from './turban.webp'

export const bands = [
  {
    name: '高潮帶', height: 135,
    detail: '浪花偶爾打上來。岩面最先曬乾，小螺藏進裂縫，藤壺則把殼板緊緊關上。',
  },
  {
    name: '中潮帶', height: 90,
    detail: '這裡每天輪流泡水、吹風。岩面有細小的刮痕，石縫裡還有橫著走的房客。',
  },
  {
    name: '低潮帶', height: 40,
    detail: '大半時間泡在水裡。退潮後，深一些的凹槽還留著海水，綠藻隨水波舒展。',
  },
]

export const specimens = [
  {
    name: '白紋方蟹', latin: 'Grapsus albolineatus', group: '甲殼類', band: 1,
    photo: shorecrab, alt: '扁平的深色蟹殼上有一排排淺色橫紋，兩螯收在身前',
    title: '先看石縫，再看腳',
    story: '牠伏低身體，把步足張開，像一片緊貼岩面的影子。人一走近，常常只看見最後一對腳消失在石縫。停下腳步，等一會兒，也許牠會探頭出來。',
    clue: '背甲近圓，暗色底上有細細的淺色橫紋。注意步足末端的尖爪，能抓住凹凸的岩面。',
    question: '一對螯之外，還有幾對步足？', options: ['三對', '四對'], answer: 1,
    why: '螃蟹屬於十足目，前面一對特化成螯，其餘四對用來移動。',
  },
  {
    name: '石蓴', latin: 'Ulva', group: '綠藻', band: 2,
    photo: lettuce, alt: '淺水裡成片的石蓴透著光，薄薄的邊緣反覆起伏',
    title: '一張會透光的綠紙',
    story: '海水退去，一層薄薄的綠色貼在岩面上。等下一波水漫過來，原本皺成一團的藻體又展開，水流從半透明的褶皺間穿過。',
    clue: '找鮮綠色的扁平薄片，邊緣波浪狀，基部附在岩石上。石蓴很滑，留在乾燥處遠望就好。',
    question: '葉片般的薄膜，屬於哪一類生物？', options: ['綠藻', '有花植物'], answer: 0,
    why: '石蓴藉由藻體行光合作用，沒有真正的根、莖、葉。',
  },
  {
    name: '小藤壺', latin: 'Chthamalus', group: '甲殼類', band: 0,
    photo: acorn, alt: '一群灰白色小藤壺緊密排列，開口處可見閉合的殼板',
    title: '浪來了才開飯',
    story: '海水淹過藤壺，殼板打開，伸出羽毛般的蔓足，從水中撈取浮游生物。海水退去，蔓足收回，殼板也跟著合起，留住裡面的水分。',
    clue: '灰白色的殼像小火山，頂端有蓋板。活體閉合時仍可看見細縫，空殼中央則常留下深洞。',
    question: '藤壺和誰的親緣關係較近？', options: ['笠螺', '螃蟹'], answer: 1,
    why: '雖然外面有硬殼，藤壺和螃蟹一樣都屬於甲殼類。',
  },
  {
    name: '笠螺', latin: 'Cellana', group: '腹足類', band: 1,
    photo: patella, alt: '低矮的斗笠形貝殼貼在潮濕岩面，殼頂向外延伸深淺放射紋',
    title: '岩石上多出一頂帽子',
    story: '潮水回來，笠螺會緩緩移動，用齒舌刮食岩面上的微小藻類。退潮時肌肉收緊，讓殼緣密合岩面，減少陽光和風吹造成的水分流失。',
    clue: '從側面看，單片殼像斗笠，頂端略偏向一側。由上方可見放射紋。不要掀開牠的殼。',
    question: '笠螺靠什麼緊緊附在岩石上？', options: ['發達的腹足', '一對尖爪'], answer: 0,
    why: '殼下有一大片肌肉質的腹足，能貼住岩面，也能緩慢爬行。',
  },
  {
    name: '玉黍螺', latin: 'Echinolittorina', group: '腹足類', band: 0,
    photo: periwinkle, alt: '數顆小巧的灰白錐形螺殼躲在背光的岩縫裡',
    title: '在影子裡等海水',
    story: '太陽升高，光滑的岩面越來越熱。幾公釐寬的裂縫，對玉黍螺來說卻是陰涼的庇護所。牠縮回殼裡，關上厴，等水氣再度靠近。',
    clue: '留意岩縫裡細小的錐形螺殼，有的帶灰白斑帶或顆粒。遠看像碎礫，仔細看才看得到螺旋。',
    question: '躲進背光的石縫有什麼好處？', options: ['減緩失水', '增加日照'], answer: 0,
    why: '遮蔭減少熱負荷，再加上厴能封住殼口，有助度過長時間露出水面的時段。',
  },
  {
    name: '貓眼螺', latin: 'Lunella', group: '腹足類', band: 2,
    photo: turban, alt: '深灰色渾圓螺殼有粗糙疣突，殼上附著一小塊粉紅色藻類',
    title: '石頭也會慢慢走',
    story: '貓眼螺的殼常附著其他生物，待在水底很像一顆石頭。退潮時不妨隔一會兒看一次，對照旁邊的砂粒，試試看能不能發現牠移了位置。',
    clue: '近球形的厚殼，螺旋低而寬，常有瘤狀突起。名字來自殼口的石灰質厴，從上方通常看不見。',
    question: '「貓眼」指的是什麼？', options: ['螺的眼睛', '蓋住殼口的厴'], answer: 1,
    why: '石灰質厴像一顆圓滑的眼珠，螺縮進殼裡時會把殼口封起來。',
  },
]

export type Specimen = typeof specimens[number]
export const clock = (hour: number) =>
  String(Math.floor(hour)).padStart(2, '0') + ':' + String(Math.round(hour % 1 * 60)).padStart(2, '0')

// 以 06:00 和 18:00 為滿潮的教學模型，潮高以公分表示。
export function tide(hour: number) {
  const level = Math.round(100 + 80 * Math.cos((hour - 6) * Math.PI / 6))
  const phase = hour === 12 ? '乾潮' : hour === 6 || hour === 18 ? '滿潮' : hour < 12 ? '退潮中' : '漲潮中'
  const exposed = bands.filter(band => band.height > level).length
  return { level, phase, exposed }
}
