import { type Home, type Pet } from './friends'

interface Care {
  food: number
  supplies: number
  reserve: number
  gear: number
  equipment: string
  observation: string
  approach: string
  checks: [string, string]
}

const care: Record<string, Care> = {
  rice: {
    food: 1450,
    supplies: 420,
    reserve: 650,
    gear: 3800,
    equipment: '胸背帶、牽繩、圍欄和耐咬玩具',
    observation: '讓米糕先在院子裡聞一圈，再蹲下來。牠把網球放在你腳邊，等你陪牠玩。',
    approach: '可以先熟悉同一條安靜的路，再增加散步距離。遇見貓時，牽好米糕，先拉開距離。',
    checks: ['試穿合身的胸背帶，練習雙扣牽繩', '安排早晚各半小時的散步時間'],
  },
  citrus: {
    food: 1050,
    supplies: 570,
    reserve: 480,
    gear: 5200,
    equipment: '跳台、外出籠、貓砂盆和窗戶防護',
    observation: '柑仔先躲在跳台後面，聽見羽毛的聲音才探出頭。牠和你玩了一會兒，慢慢靠近你的腳邊。',
    approach: '把釣竿玩具收到櫃子裡，晚上再取出來陪牠玩。窗邊的跳台要固定好。',
    checks: ['檢查陽台和窗戶，補好防墜網', '固定跳台，把細線與小物收進櫃子'],
  },
  coffee: {
    food: 1280,
    supplies: 460,
    reserve: 700,
    gear: 4200,
    equipment: '雙牽繩、胸背帶、安靜的睡墊',
    observation: '你側身坐好後，小墨自己走了過來。門外傳來車聲，牠退到床邊。志工示範怎麼留一條路讓牠回去。',
    approach: '替小墨保留一處沒人打擾的角落。先熟悉你的聲音，再慢慢認識其他家人。',
    checks: ['備好雙牽繩，檢查門口的防逃措施', '留一個安靜的角落，不安排其他狗狗來訪'],
  },
  mochi: {
    food: 1120,
    supplies: 520,
    reserve: 520,
    gear: 3700,
    equipment: '外出籠、梳子、貓砂盆和防墜網',
    observation: '花卷跳上窗邊的椅子，安靜地和你坐在一起。伸手前先等牠蹭過來，牠會用尾巴輕輕掃過你的手。',
    approach: '開始時，家裡的狗和花卷要分區休息。先讓牠們從門縫熟悉彼此的氣味。',
    checks: ['為臨窗的休息處加上防護', '準備梳子和獨立房間，確認可以和狗狗分區'],
  },
  snow: {
    food: 950,
    supplies: 660,
    reserve: 1400,
    gear: 4800,
    equipment: '止滑墊、低床、胸背帶和提籃',
    observation: '白糖叼著綠色鱷魚，慢慢走到你面前。轉彎時牠會停一下，志工和你一起練習抱牠越過門檻。',
    approach: '不必催促白糖走快。走道鋪上止滑墊，記得跟志工核對下次膝關節和牙齒回診。',
    checks: ['確認住家能避開樓梯，鋪好止滑墊', '和志工核對膝關節及牙齒的追蹤日期'],
  },
  mist: {
    food: 1250,
    supplies: 560,
    reserve: 750,
    gear: 3400,
    equipment: '獨立貓砂盆、外出籠和食物秤',
    observation: '你在紙箱旁坐了幾分鐘，霧霧慢慢把頭伸出來。志工把梳子交給你，牠靠近時才輕輕刷過背毛。',
    approach: '按照交接的份量分餐。若家中有其他貓，先各有自己的房間與餐具。',
    checks: ['分出獨立房間，另外準備一個貓砂盆', '確認分餐份量，試用食物秤'],
  },
}
export const careOf = (pet: Pet) => care[pet.id]
export function monthly(pet: Pet) {
  const { food, supplies, reserve } = careOf(pet)
  return food + supplies + reserve
}
export const amount = (n: number) => 'NT$\u00a0' + n.toLocaleString('zh-TW')
export const moneyLabel = (n: number) => n.toLocaleString('zh-TW') + ' 元'

export function concerns(pet: Pet, home?: Home) {
  if (!home) return []
  const reasons = []
  if (pet.minutes > home.daily) reasons.push('每天還需要 ' + (pet.minutes - home.daily) + ' 分鐘陪伴')
  if (pet.alone < home.away) reasons.push('白天獨處時間要再縮短 ' + (home.away - pet.alone) + ' 小時')
  if (home.other !== '沒有' && !pet.friendly.includes(home.other))
    reasons.push('需要先討論和家中' + home.other + '同住的安排')
  return reasons
}

export function preparations(pet: Pet, home?: Home) {
  const items = [
    '家人都同意，也確認住處可以養' + pet.kind,
    ...careOf(pet).checks,
    '和志工完成居家訪視，確認可負擔日常及醫療支出',
  ]
  return items.concat(concerns(pet, home).map((v) => '和志工談妥調整方式，' + v))
}
