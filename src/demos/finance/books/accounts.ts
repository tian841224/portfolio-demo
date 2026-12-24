export const clients = [
  { id: 'SH', name: '長濱書屋', contact: '林于安', project: '選書店與閱讀室' },
  { id: 'MH', name: '巷禾麵包', contact: '陳家榆', project: '烘焙教室' },
  { id: 'CN', name: '和順藥局', contact: '葉宥翔', project: '中山店門市' },
  { id: 'YT', name: '遠岸陶藝', contact: '許雅絹', project: '展間與窯房' },
  { id: 'MM', name: '木沐植栽', contact: '洪敬平', project: '溫室接待區' },
]
export const client = (id: string) => clients.find((c) => c.id === id)!
export const services = [
  '現場丈量',
  '平面配置',
  '施工圖設計',
  '工程監造',
  '軟裝陳列',
  '木作工程',
  '燈光設計',
]
export const terms = [7, 15, 30, 45]
export const date = (offset: number) =>
  new Date(Date.UTC(2026, 10, 25 + offset)).toISOString().slice(0, 10).replaceAll('-', '/')
export const short = (offset: number) => date(offset).slice(5)
export const money = (n: number) => n.toLocaleString('zh-TW')
export const currency = (n: number) => 'NT$ ' + money(n)
export const stamp = (seq: number) =>
  new Date(Date.UTC(2026, 10, 25, 10, 12 + Math.min(seq, 827))).toISOString().slice(11, 16)
export const gross = (n: number) => n + Math.round(n * 0.05)
export type Bill = {
  id: string
  party: string
  service: string
  base: number
  issued: number
  due: number
}
export type Receipt = {
  id: string
  sender: string
  memo: string
  day: number
  time: string
  amount: number
  hint?: string
}
export const transfers: Receipt[] = [
  {
    id: 'B-5021',
    sender: '長濱書屋',
    memo: '書店圖面 / 第一期監造',
    day: 0,
    time: '09:52',
    amount: 84000,
    hint: 'SH',
  },
  { id: 'B-5020', sender: '網路轉入 826', memo: '工程款', day: 0, time: '09:36', amount: 52500 },
  {
    id: 'B-5019',
    sender: '巷禾烘焙有限公司',
    memo: '教室軟裝尾款',
    day: 0,
    time: '08:43',
    amount: 37800,
    hint: 'MH',
  },
  {
    id: 'B-5018',
    sender: '木沐植栽',
    memo: '丈量及配置訂金',
    day: -1,
    time: '16:15',
    amount: 10500,
    hint: 'MM',
  },
  {
    id: 'B-5017',
    sender: '遠岸陶藝',
    memo: '展間配置尾款',
    day: -3,
    time: '13:46',
    amount: 31500,
    hint: 'YT',
  },
]
export const receipt = (id: string) => transfers.find((t) => t.id === id)!
export type Line = { bill: string; amount: number }
type Reversal = { id: string; reason: string }
export type Posting = { id: string; receipt: string; party: string; lines: Line[]; void?: Reversal }
export type Credit = { id: string; bill: string; amount: number; reason: string; void?: Reversal }
export type Follow = { id: string; party: string; lines: Line[]; next: number; channel: string }
export type Journal = {
  id: string
  day: number
  time: string
  party: string
  kind: string
  detail: string
  amount: number
  ref: string
  view: 'bank' | 'claims' | 'follow'
}
export type Books = {
  bills: Bill[]
  posts: Posting[]
  credits: Credit[]
  follows: Follow[]
  journal: Journal[]
}
export const creditReasons = ['減少施作範圍', '複核數量有誤', '協議折價']
export const voidReasons = ['配對客戶有誤', '原單選擇有誤', '核對金額有誤', '折讓登記有誤']
export const channels = ['信件提醒', '電話聯絡', '約定付款']
export const intervals = [3, 7, 14]
export type Command =
  | { op: 'match'; receipt: string; party: string; lines: Line[] }
  | { op: 'void'; id: string; reason: string }
  | { op: 'issue'; party: string; service: string; base: number; days: number }
  | { op: 'credit'; bill: string; amount: number; reason: string }
  | { op: 'follow'; party: string; channel: string; next: number }

export const bill = (s: Books, id: string) => s.bills.find((b) => b.id === id)!
export const total = (rows: Line[]) => rows.reduce((n, r) => n + r.amount, 0)
export const effective = (s: Books, receipt: string) =>
  s.posts.filter((p) => p.receipt === receipt && !p.void)
export const owner = (s: Books, id: string) => effective(s, id)[0]?.party
export const remaining = (s: Books, id: string) =>
  receipt(id).amount - effective(s, id).reduce((n, p) => n + total(p.lines), 0)
export function balance(s: Books, b: Bill) {
  const full = gross(b.base)
  const collected = total(
    s.posts
      .filter((p) => !p.void)
      .flatMap((p) => p.lines)
      .filter((r) => r.bill === b.id),
  )
  const credit = total(s.credits.filter((c) => !c.void && c.bill === b.id))
  return { full, collected, credit, due: full - credit - collected }
}
export const dueFor = (s: Books, party: string) =>
  s.bills.filter((b) => b.party === party && balance(s, b).due > 0).sort((a, b) => a.due - b.due)
export const lateFor = (s: Books, party: string) =>
  dueFor(s, party)
    .filter((b) => b.due < 0)
    .map((b) => ({ bill: b.id, amount: balance(s, b).due }))
export const lastCall = (s: Books, party: string) => s.follows.filter((f) => f.party === party).at(-1)
export const newAmount = (s: Books, party: string) =>
  JSON.stringify(lastCall(s, party)?.lines) !== JSON.stringify(lateFor(s, party))
export function suggested(s: Books, id: string, party: string) {
  let left = remaining(s, id)
  const lines: Line[] = []
  for (const b of dueFor(s, party)) {
    if (!left) break
    const amount = Math.min(balance(s, b).due, left)
    lines.push({ bill: b.id, amount })
    left -= amount
  }
  return lines
}
function valid(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message)
}
const positive = (value: number) => Number.isSafeInteger(value) && value > 0
export function issue(s: Books, id: string, party: string, lines: Line[]) {
  const transfer = receipt(id)
  if (!transfer || remaining(s, id) <= 0) return '此筆入帳已配對完畢。'
  if (!client(party)) return '請先確認匯款客戶。'
  if (owner(s, id) && owner(s, id) !== party) return '此筆已有配對，請先撤回原紀錄再更換客戶。'
  if (!lines.length) return '請勾選要沖抵的請款單。'
  if (new Set(lines.map((l) => l.bill)).size !== lines.length) return '同一張請款單不可重複分配。'
  for (const line of lines) {
    const b = bill(s, line.bill)
    if (!b || b.party !== party) return '僅能分配給同一客戶的請款單。'
    if (!positive(line.amount)) return '請輸入大於零的整數金額。'
    if (line.amount > balance(s, b).due) return b.id + ' 超出未收 ' + currency(balance(s, b).due) + '。'
  }
  const excess = total(lines) - remaining(s, id)
  return excess > 0 ? '超出這筆入帳可用額 ' + currency(excess) + '。' : ''
}
export function change(before: Books, c: Command, seed?: { day: number; time: string }) {
  const s = structuredClone(before)
  const number = 101 + s.journal.length
  const event = (
    id: string,
    party: string,
    kind: string,
    detail: string,
    amount: number,
    view: Journal['view'],
    ref: string,
  ) => {
    s.journal.push({
      id,
      party,
      kind,
      detail,
      amount,
      view,
      ref,
      ...(seed ?? { day: 0, time: stamp(s.journal.length - 2) }),
    })
  }
  switch (c.op) {
    case 'match': {
      const error = issue(s, c.receipt, c.party, c.lines)
      valid(!error, error)
      const id = 'P-' + number
      s.posts.push({
        id,
        receipt: c.receipt,
        party: c.party,
        lines: c.lines.map(({ bill, amount }) => ({ bill, amount })),
      })
      event(
        id,
        c.party,
        '入帳沖抵',
        c.receipt + '　' + c.lines.map((l) => l.bill).join('、'),
        total(c.lines),
        'bank',
        c.receipt,
      )
      break
    }
    case 'void': {
      const posting = s.posts.find((p) => p.id === c.id)
      const credit = s.credits.find((p) => p.id === c.id)
      const row = posting ?? credit
      valid(row && !row.void, '找不到可撤回的憑據。')
      valid(voidReasons.includes(c.reason), '請選擇更正原因。')
      const id = 'V-' + number
      row.void = { id, reason: c.reason }
      const detail = c.id + '　' + c.reason
      if (posting)
        event(id, posting.party, '撤回沖抵', detail, -total(posting.lines), 'bank', posting.receipt)
      else if (credit)
        event(id, bill(s, credit.bill).party, '撤回折讓', detail, -credit.amount, 'claims', credit.bill)
      break
    }
    case 'issue': {
      valid(
        client(c.party) && services.includes(c.service) && terms.includes(c.days),
        '請確認客戶、項目與付款期限。',
      )
      valid(positive(c.base) && c.base <= 10000000, '未稅金額需為 1 到 10,000,000 元的整數。')
      const id = 'A-' + (101 + s.bills.length)
      s.bills.push({ id, party: c.party, service: c.service, base: c.base, issued: 0, due: c.days })
      event('I-' + number, c.party, '新增請款', id + '　' + c.service, gross(c.base), 'claims', id)
      break
    }
    case 'credit': {
      const b = bill(s, c.bill)
      valid(b && creditReasons.includes(c.reason), '請核對原單與折讓原因。')
      valid(positive(c.amount) && c.amount <= balance(s, b).due, '折讓額需為正整數且不能高於未收金額。')
      const id = 'C-' + number
      s.credits.push({ id, bill: b.id, amount: c.amount, reason: c.reason })
      event(id, b.party, '登記折讓', b.id + '　' + c.reason, c.amount, 'claims', b.id)
      break
    }
    case 'follow': {
      const lines = lateFor(s, c.party)
      valid(client(c.party) && lines.length, '目前沒有逾期款。')
      valid(newAmount(s, c.party), '這批款項已有追蹤紀錄。')
      valid(channels.includes(c.channel) && intervals.includes(c.next), '請確認追蹤方式與日期。')
      const id = 'F-' + number
      s.follows.push({ id, party: c.party, lines, next: c.next, channel: c.channel })
      event(
        id,
        c.party,
        '追蹤登記',
        c.channel + '　下次 ' + short(c.next),
        total(lines),
        'follow',
        c.party,
      )
      break
    }
    default:
      throw new Error('操作類型不符。')
  }
  return s
}

export function open(): Books {
  const rows: [string, number, number, number, number][] = [
    ['YT', 1, 30000, -48, -18],
    ['CN', 5, 50000, -63, -33],
    ['MM', 0, 4000, -56, -26],
    ['SH', 2, 60000, -55, -25],
    ['YT', 6, 50000, -35, -5],
    ['MH', 4, 36000, -34, -4],
    ['SH', 3, 40000, -37, -7],
    ['MM', 1, 19000, -16, 14],
    ['SH', 4, 12000, -17, 13],
    ['CN', 0, 7000, -7, 23],
  ]
  const bills = rows.map(([party, service, base, issued, due], i) => ({
    id: 'A-' + (101 + i),
    party,
    service: services[service],
    base,
    issued,
    due,
  }))
  let s: Books = { bills, posts: [], credits: [], follows: [], journal: [] }
  s = change(
    s,
    { op: 'match', receipt: 'B-5017', party: 'YT', lines: [{ bill: 'A-101', amount: 31500 }] },
    { day: -3, time: '14:13' },
  )
  return change(
    s,
    { op: 'match', receipt: 'B-5018', party: 'MM', lines: [{ bill: 'A-103', amount: 4200 }] },
    { day: -1, time: '16:52' },
  )
}
