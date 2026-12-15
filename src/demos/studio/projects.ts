export const projects = [
  {
    id: 'coast', name: '潮界之屋', en: 'Tidal House', year: '2026',
    place: '花蓮・豐濱', kind: '住宅', area: 268, material: '清水混凝土、柚木',
    alt: '暮色中的海岸住宅，懸挑的混凝土樓板下亮起暖燈',
    story: '屋主最常待的地方是餐桌。為了讓坐下時的視線越過芒草，我們把餐廳抬高了兩階。上層沿海岸線向外延伸，替家人留下一道能躲雨、看海的長廊。',
    brief: '我們會先了解同住人數、日常作息和最常使用的空間。若已有基地，請準備地籍圖與現場照片。',
  },
  {
    id: 'forest', name: '杉間茶席', en: 'Cedar Pavilion', year: '2025',
    place: '嘉義・阿里山', kind: '商業空間', area: 145, material: '杉木、玄武岩',
    alt: '薄霧裡的木格柵茶室，石板步道穿過蕨類與苔石',
    story: '午後的霧來得很快。通往茶室的石板路順著老杉木的根系轉了兩個彎，屋簷下方留出一排座位。木格柵可以整面推開，天晴時，客人坐在屋內就能看見整片林子。',
    brief: '請準備主要服務、尖峰時段的人數與空間平面圖。第一次討論會先梳理來客動線和工作區的關係。',
  },
  {
    id: 'court', name: '赤土迴廊', en: 'Earthen Court', year: '2024',
    place: '臺南・左鎮', kind: '文化場館', area: 620, material: '紅土、石灰',
    alt: '陽光灑在弧形赤土牆與庭院中的一棵樹上',
    story: '在展場入口之前，先給眼睛一段適應光線的時間。訪客沿著曲牆從烈日走到陰影裡，正好繞過院中的老樹。牆面以在地土色調製，隨著日照逐漸轉深。',
    brief: '請準備展品尺寸、參觀人數與場館使用時程。我們會一起討論採光、無障礙動線及展覽更換方式。',
  },
]
export type Project = (typeof projects)[number]
export const photo = (file: string) => import.meta.env.BASE_URL + 'sevra/' + file + '.webp'
