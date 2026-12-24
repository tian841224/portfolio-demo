// All references are fictional demo labels. No account or card details are accepted.
export const recipients = [
  { name: '阿岳', bank: '沄行', label: '日常分帳', ref: 'YUN •• 28' },
  { name: '小夏', bank: '松岬銀行', label: '旅費', ref: 'PINE •• 57' },
  { name: '南街書屋', bank: '暮谷銀行', label: '書款', ref: 'VALE •• 31' },
]
export const figure = (value: number) => value.toLocaleString('zh-TW')
export const money = (value: number) => 'NT$ ' + figure(value)
export const account = '沄行新臺幣活存　•• 64'
export const date = '2027/04/19'
export const months = [4, 3, 2]
export type Kind = '餐飲' | '購物' | '交通' | '薪資' | '轉帳' | '繳費' | '利息' | '提款'
export type Entry = {
  name: string
  kind: Kind
  date: string
  amount: number
  ref: string
  note: string
}

const history: [string, string, Kind, number, string][] = [
  ['04/19', '二樓珈琲', '餐飲', -180, '實體刷卡'],
  ['04/18', '阿岳', '轉帳', 1260, '跨行轉入'],
  ['04/17', '島線鐵道', '交通', -740, '網路刷卡'],
  ['04/15', '南街書屋', '購物', -620, '實體刷卡'],
  ['04/12', '活期存款利息', '利息', 76, '存款結息'],
  ['04/10', '晴光電信', '繳費', -599, '自動扣繳'],
  ['04/08', '小夏', '轉帳', -2300, '跨行轉出'],
  ['04/05', '白露設計', '薪資', 54300, '薪資轉入'],
  ['04/01', '松院租屋', '繳費', -15800, '預約轉出'],
  ['03/29', '沄行站前分行', '提款', -3000, 'ATM 提款'],
  ['03/26', '小夏', '轉帳', 680, '跨行轉入'],
  ['03/20', '里山蔬食', '餐飲', -860, '實體刷卡'],
  ['03/17', '島線鐵道', '交通', -740, '網路刷卡'],
  ['03/12', '晴光電信', '繳費', -599, '自動扣繳'],
  ['03/05', '白露設計', '薪資', 54300, '薪資轉入'],
  ['03/01', '松院租屋', '繳費', -15800, '預約轉出'],
  ['02/26', '南街書屋', '購物', -1480, '實體刷卡'],
  ['02/22', '二樓珈琲', '餐飲', -220, '實體刷卡'],
  ['02/19', '阿岳', '轉帳', -4200, '行內轉出'],
  ['02/14', '清水商行', '購物', -2600, '網路刷卡'],
  ['02/13', '晴光電信', '繳費', -599, '自動扣繳'],
  ['02/05', '白露設計', '薪資', 54300, '薪資轉入'],
  ['02/01', '松院租屋', '繳費', -15800, '預約轉出'],
]
export const entries: Entry[] = history.map(([day, name, kind, amount, note], i) => ({
  name,
  kind,
  date: '2027/' + day,
  amount,
  ref: 'DEMO-' + (209 - i),
  note,
}))
export const balance = (rows: Entry[]) => rows.reduce((value, row) => value + row.amount, 12560)
export const transferLimit = 50000
export function validate(value: string, available: number) {
  if (!/^\d+$/.test(value) || Number(value) < 1) return '請輸入大於零的整數金額'
  if (Number(value) > available) return '可用餘額不足，請調低轉帳金額'
  if (Number(value) > transferLimit) return '單筆轉帳上限為 ' + money(transferLimit)
  return ''
}
export const outbound = (
  recipient: (typeof recipients)[number],
  amount: number,
  index: number,
  when = date,
): Entry => ({
  name: recipient.name,
  kind: '轉帳',
  date: when,
  amount: -amount,
  ref: 'YUN-DEMO-' + String(index).padStart(3, '0'),
  note: recipient.bank + '轉出　' + recipient.ref,
})

export const channels = { store: '實體刷卡', web: '網路刷卡', abroad: '海外交易', atm: 'ATM 提款' }
export type Channel = keyof typeof channels
export const options = Object.keys(channels) as Channel[]
export const defaults = {
  frozen: false,
  allowed: { store: true, web: true, abroad: false, atm: true },
  spend: 30000,
  cash: 10000,
}
export type Controls = typeof defaults
export const caps = { spend: '單筆刷卡上限', cash: '單筆提款上限' }

export function authorize(card: Controls, channel: Channel, amount: number, available: number) {
  if (!Number.isSafeInteger(amount) || amount < 1) return '請輸入大於零的整數金額。'
  if (card.frozen) return '卡片已暫停，所有用卡交易都會被拒絕。'
  if (!card.allowed[channel]) return channels[channel] + '已關閉。'
  if (channel === 'abroad' && !card.allowed.store) return '海外實體刷卡也需要開啟實體刷卡。'
  if (amount > available) return '可用餘額不足。'
  const cap = channel === 'atm' ? 'cash' : 'spend'
  if (amount > card[cap]) return '超過' + caps[cap] + ' ' + money(card[cap]) + '。'
  return ''
}
