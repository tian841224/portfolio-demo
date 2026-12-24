export const sections = [
  ['A', '文學'],
  ['B', '人文'],
  ['C', '自然'],
  ['D', '藝術'],
  ['E', '童書'],
  ['F', '生活'],
] as const

export const branches = ['川頁總館', '青禾分館'] as const
export type Branch = 0 | 1
export type Copy =
  | { status: 'shelf' }
  | { status: 'away'; ahead: number }
  | { status: 'hold'; ahead: number; pickup?: Branch }
  | { status: 'transit'; arrives: number; pickup: Branch }
  | { status: 'ready'; expires: number; pickup: Branch }
  | { status: 'returning'; arrives: number }
  | { status: 'loan'; due: number; renewed: boolean; waiting?: boolean }

export type Book = {
  id: number
  title: string
  author: string
  imprint: string
  year: number
  description: string
  bay: number
  level: number
  call: string
  copy: Copy
}

const issue = (
  id: number,
  title: string,
  author: string,
  imprint: string,
  year: number,
  description: string,
  bay: number,
  level: number,
  call: string,
  copy: Copy = { status: 'shelf' },
): Book => ({ id, title, author, imprint, year, description, bay, level, call, copy })

export const books = [
  issue(
    0,
    '風住的那座島',
    '沈澄',
    '岸上出版',
    2026,
    '回到外婆留下的民宿，允帆在櫃台下找出三十年的住客簿。最後一筆竟是母親失蹤那天的字跡。',
    0,
    2,
    '857.7 3412',
  ),
  issue(
    1,
    '街角散步誌',
    '林大川',
    '日和書房',
    2026,
    '在南部小城搭上第一班公車。從騎樓的磨石子，到三角窗上手繪的招牌，跟著畫家散步十二站。',
    1,
    3,
    '733.9 4442',
    { status: 'away', ahead: 2 },
  ),
  issue(
    2,
    '夜裡的貓',
    '許丸子',
    '口袋小屋',
    2025,
    '一顆星星掉進了巷口的魚店。小貓要怎麼把它送回夜空，又不吵醒在魚簍上睡覺的老闆？',
    4,
    1,
    'J 859.6 0871',
  ),
  issue(
    3,
    '葉形圖譜',
    '江青禾',
    '見山社',
    2026,
    '葉緣有鋸齒，還是平滑的？用一張葉片和一支鉛筆，認識住家附近最常碰見的四十二種樹。',
    2,
    4,
    '375.2 3112',
  ),
  issue(
    4,
    '光的房間',
    '曹南',
    '幾何出版',
    2025,
    '一道牆能把下午三點留多久？建築師走進十棟老屋，記下窗的位置、天空的顏色和光影的長度。',
    3,
    2,
    '920 5560',
    { status: 'away', ahead: 0 },
  ),
  issue(
    5,
    '山裡的郵差',
    '何小青',
    '口袋小屋',
    2026,
    '小熊接過一封只寫著「最高的樹」的信。翻過一座又一座山，他遇見了比樹還高的朋友。',
    4,
    3,
    'J 859.6 2195',
  ),
  issue(
    6,
    '鉛字未眠',
    '陳茂一',
    '方角工作室',
    2026,
    '午夜的印刷廠裡，最後一位撿字師傅正在排一封私人信。六篇訪談，走進鉛字與油墨的日常。',
    1,
    2,
    '487.2 7541',
    { status: 'away', ahead: 1 },
  ),
  issue(
    7,
    '潮間帶',
    '施海生',
    '見山社',
    2025,
    '等海水退去，一個石縫就能藏下一整座城市。帶著這本手冊到海邊，辨認寄居蟹和螺的足跡。',
    2,
    1,
    '366.9 0832',
  ),
  issue(
    8,
    '一杯剛好',
    '黃子陶',
    '日和書房',
    2024,
    '從挑杯子到調水溫，咖啡師把五年的早餐練習，寫成十六張能帶回廚房的沖煮筆記。',
    5,
    2,
    '427.4 4417',
  ),
  issue(
    9,
    '器之間',
    '賴弦',
    '幾何出版',
    2024,
    '窯門打開前的等待有多長？跟著三位陶藝家，從一塊練過的土走到第一件能上桌的器皿。',
    3,
    4,
    '938 5710',
    { status: 'loan', due: 5, renewed: false },
  ),
  issue(
    10,
    '末班車以後',
    '齊月',
    '岸上出版',
    2026,
    '最後一班車離開後，值夜班的站務員收到一張沒有目的地的紙票。十二個深夜相遇的短篇。',
    0,
    1,
    '857.6 0077',
  ),
  issue(
    11,
    '一平方公尺的宇宙',
    '方北',
    '見山社',
    2025,
    '公寓陽台只有一平方公尺，也足夠觀察一年的夜空。從月相、星軌到入秋後的第一場流星雨。',
    2,
    2,
    '320 0021',
    { status: 'away', ahead: 3 },
  ),
  issue(
    12,
    '日常物件採集',
    '郭樂山',
    '方角工作室',
    2025,
    '剪刀的握把、鉛筆的稜角和搪瓷杯的藍邊。工業設計師拆解二十四件家裡找得到的小東西。',
    3,
    1,
    '964 0722',
  ),
  issue(
    13,
    '小小燈塔',
    '周一一',
    '口袋小屋',
    2026,
    '島上最小的燈塔總覺得自己的光不夠亮。直到霧升起的那一晚，有一艘小船向他眨了眨眼睛。',
    4,
    2,
    'J 859.6 7711',
    { status: 'away', ahead: 1 },
  ),
  issue(
    14,
    '在橋下聽雨',
    '嚴星河',
    '岸上出版',
    2023,
    '離鄉前，母親要我學會聽河流的聲音。從河床到橋墩，詩人沿著故鄉的水路逆流而上。',
    0,
    3,
    '851.4 6663',
  ),
  issue(
    15,
    '小廚房的四季',
    '曾米米',
    '日和書房',
    2026,
    '一只平底鍋，一張小桌。菜市場裡每個月買得到的食材，變成兩人份的家常料理。',
    5,
    1,
    '427.1 8099',
  ),
  issue(
    16,
    '河畔戲院史',
    '許有光',
    '方角工作室',
    2024,
    '靠著老票根和三張殘存的戲院座位表，追訪河岸兩側的放映師、看板畫家和流動攤販。',
    1,
    1,
    '733.2 0849',
    { status: 'away', ahead: 0 },
  ),
  issue(
    17,
    '給陽台的花',
    '林霏',
    '日和書房',
    2025,
    '找出陽光每天停留最久的角落，替窗台挑一盆花。從換盆、修剪到陪它度過第一個夏天。',
    5,
    3,
    '435.4 4410',
  ),
]

export const loanLimit = 5
export const holdLimit = 3
export const onLoan = (b: Book) => b.copy.status === 'loan'
export const reserved = (b: Book) =>
  b.copy.status === 'hold' || b.copy.status === 'transit' || b.copy.status === 'ready'
export const visibleStatus = (c: Copy) =>
  ({
    shelf: '在架',
    away: '可預約',
    hold: '預約中',
    ready: '可取書',
    loan: '借閱中',
    transit: '配送中',
    returning: '送回原館',
  })[c.status]

export function search<T extends Book>(collection: T[], query: string, section: number, only: boolean) {
  const words = query.trim().toLowerCase().split(/\s+/)
  return collection.filter((b) => {
    if ((only && b.copy.status !== 'shelf') || (section >= 0 && b.bay !== section)) return false
    const text = [b.title, b.author, b.imprint, b.call, sections[b.bay][1]].join(' ').toLowerCase()
    return words.every((w) => text.includes(w))
  })
}

// All dates use the same simulated library day.
export function date(days: number) {
  const when = new Date(2027, 4, 8 + days)
  return when.getMonth() + 1 + ' 月 ' + when.getDate() + ' 日'
}

export type Action = 'borrow' | 'hold' | 'cancel' | 'advance' | 'renew' | 'return' | 'transfer' | 'wait'
export const daysOnHold = 7
export const transitDays = 1
export const year = (days: number) => new Date(2027, 4, 8 + days).getFullYear()
export const overdue = (b: Book, day: number) => b.copy.status === 'loan' && b.copy.due < day
export const titleId = (id: number) => id % 100
export const inUse = (b: Book) => onLoan(b) || reserved(b)
export const attached = (items: Book[], id: number) =>
  items.find((b) => b.id !== id && titleId(id) === titleId(b.id) && inUse(b))

export function change<T extends Book>(
  collection: T[],
  id: number,
  action: Action,
  { day = 0, branch = 0, pickup }: { day?: number; branch?: Branch; pickup?: Branch } = {},
): T[] {
  const volume = collection.find((b) => b.id === id)
  if (!volume) return collection
  const before = volume.copy
  const destination = pickup ?? branch
  const loanFull = collection.filter(onLoan).length >= loanLimit
  const holdFull = collection.filter(reserved).length >= holdLimit
  const blocked = collection.some((b) => overdue(b, day)) || !!attached(collection, id)
  let next: Copy | undefined
  switch (action) {
    case 'borrow':
      if ((before.status === 'shelf' || (before.status === 'ready' && before.expires >= day)) && !loanFull && !blocked)
        next = { status: 'loan', due: day + 28, renewed: false }
      break
    case 'renew':
      if (before.status === 'loan' && !before.renewed && !before.waiting && !overdue(volume, day))
        next = { status: 'loan', due: before.due + 14, renewed: true }
      break
    case 'wait':
      if (before.status === 'loan' && !before.waiting) next = { ...before, waiting: true }
      break
    case 'return':
      if (before.status === 'loan') next = before.waiting ? { status: 'away', ahead: 0 } : { status: 'shelf' }
      break
    case 'hold':
      if (before.status === 'away' && !holdFull && !blocked)
        next = { status: 'hold', ahead: before.ahead, ...(pickup === undefined ? {} : { pickup }) }
      break
    case 'transfer':
      if (before.status === 'shelf' && destination !== branch && !holdFull && !blocked)
        next = { status: 'transit', pickup: destination, arrives: day + transitDays }
      break
    case 'cancel':
      if (before.status === 'hold') next = { status: 'away', ahead: before.ahead }
      if (before.status === 'ready' || before.status === 'transit')
        next = before.pickup === branch ? { status: 'shelf' } : { status: 'returning', arrives: day + transitDays }
      break
    case 'advance':
      if (before.status === 'hold') {
        const pickup = before.pickup ?? branch
        next = before.ahead
          ? { ...before, ahead: before.ahead - 1 }
          : pickup === branch
            ? { status: 'ready', pickup, expires: day + daysOnHold }
            : { status: 'transit', pickup, arrives: day + transitDays }
      }
      break
  }
  return next ? collection.map((b) => (b.id === id ? { ...volume, copy: next } : b)) : collection
}
