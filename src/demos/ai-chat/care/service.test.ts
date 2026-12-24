import { test, expect } from 'vitest'
import {
  active,
  apply,
  deadline,
  initial,
  slots,
  status,
  ticket,
  tracking,
  visible,
  type Action,
  type State,
} from './service'

const user = 'home',
  id = 'YR-204'
const ask = (text: string): Action => ({ op: 'ask', user, text })
const open: Action = { op: 'open', user }
const plan: Action = { op: 'offer', id, service: '收回檢測' }
const book: Action = { op: 'book', id, slot: slots(635)[0] }
function doIt(s: State, ...actions: Action[]) {
  return actions.reduce(apply, s)
}
const get = (s: State) => ticket(s, id)
test('不出水依燈況和水位追問，客服接手仍看得到每一步，重複工單不成立', () => {
  const s = doIt(initial(), ask('突然不出水'), ask('橘燈一直閃'), ask('正常水位'), open)
  const t = get(s)
  expect(t.topic).toBe('咖啡機不出水')
  expect(t.messages[1].text).toContain('橘燈')
  expect(t.messages[3].text).toContain('水位')
  expect(t.messages[5].text).toContain('轉接客服')
  expect(t.due).toBe(s.time + 60)
  expect(s.threads.home.messages).toHaveLength(0)
  expect(() => apply(s, open)).toThrow(/已有服務單/)
  expect(() => apply(s, { op: 'reopen', id: 'YR-201', text: '還沒解決' })).toThrow()
})
test('漏水或拆機打斷一般指引，緊急案件縮短期限，未理解的問題可轉接', () => {
  const s = apply(initial(), ask('咖啡產地在哪？'))
  expect(s.threads.home.messages.at(-1)?.text).toContain('無法')
  const danger = doIt(s, ask('有焦味，可以拆開嗎？'), ask('保固'), open)
  const t = get(danger)
  expect(t.due).toBe(danger.time + 15)
  expect(t.messages[5].text).toContain('請勿拆機')
  expect(t.choices).toEqual([])
  expect(deadline(1072, 15)).toBe(1440 + 547)
})
test('內部筆記和補充內容都不延後原截止時間，回覆後再次追問會重新計時', () => {
  const s = apply(initial(), open)
  const noted = doIt(
    s,
    { op: 'note', id, text: '這是內部筆記' },
    { op: 'comment', id, text: '補充說明' },
  )
  expect(get(noted).due).toBe(get(s).due)
  expect(visible(get(noted)).some((m) => m.author === 'internal')).toBe(false)
  expect(visible(get(noted), true).some((m) => m.text === '這是內部筆記')).toBe(true)
  const replied = apply(noted, { op: 'reply', id, text: '確認中' })
  expect(get(replied).due).toBeUndefined()
  const next = apply(replied, { op: 'comment', id, text: '還有漏水' })
  expect(get(next).due).toBe(next.time + 15)
})
test('預約時段互斥，改期保留收件編號，取消會釋出時段，換貨與檢測不能重複寄回', () => {
  const s = doIt(initial(), open, plan, book)
  const second = apply(s, { op: 'offer', id: 'YR-202', service: '到府換貨' })
  expect(() => apply(second, { ...book, id: 'YR-202' })).toThrow(/額滿/)
  expect(() => apply(s, book)).toThrow()
  const changed = apply(second, { ...book, slot: slots(s.time)[1] })
  expect(tracking(get(changed))).toBe(tracking(get(s)))
  const early = apply(changed, { ...book, id: 'YR-202' })
  expect(() => apply(early, { op: 'collect', id })).toThrow(/較早/)
  const cancelled = apply(early, { op: 'decline', id })
  expect(get(cancelled).slot).toBeUndefined()
  expect(() => apply(cancelled, { op: 'collect', id })).toThrow()
  const exchanged = apply(cancelled, { op: 'collect', id: 'YR-202' })
  expect(status(ticket(exchanged, 'YR-202'))).toBe('已交付')
  expect(() => apply(exchanged, { op: 'send', id: 'YR-202' })).toThrow()
})
test('檢測後由顧客結案並評分，重開保留先前對話且不得重評舊回合', () => {
  const s = doIt(initial(), open, plan, book, { op: 'collect', id })
  expect(() => apply(s, { op: 'close', id })).toThrow()
  expect(() => apply(s, { op: 'rate', id, stars: 5 })).toThrow()
  const done = doIt(s, { op: 'send', id }, { op: 'close', id }, { op: 'rate', id, stars: 4 })
  expect(active(done, user)).toBeUndefined()
  expect(() => apply(done, { op: 'rate', id, stars: 4 })).toThrow()
  const next = apply(done, { op: 'reopen', id, text: '仍然漏水' })
  expect(get(next).round).toBe(2)
  expect(get(next).stars).toBeUndefined()
  expect(get(next).messages.some((m) => m.text.includes('給予 4 顆星'))).toBe(true)
  expect(get(next).due).toBe(next.time + 15)
})

test('同一台機器的補充手冊對話直接交回原單，不新增工單或延後期限', () => {
  const s = doIt(initial(), open, ask('查詢保固'))
  const updated = apply(s, { op: 'attach', user })
  expect(updated.tickets.length).toBe(s.tickets.length)
  expect(get(updated).due).toBe(get(s).due)
  expect(visible(get(updated)).some((m) => m.text.includes('2028/04/22'))).toBe(true)
  expect(() => apply(updated, { op: 'attach', user })).toThrow()
})

test('日常語句能追問，選擇看不清楚時引導轉交，安全訊號始終優先', () => {
  const s = apply(initial(), ask('沒有水出來'))
  expect(s.threads.home.choices).toContain('橘燈一直閃')
  expect(apply(s, ask('看不清楚，請協助')).threads.home.messages.at(-1)?.text).toContain('客服按鈕')
  expect(apply(s, ask('插頭有問題，想找客服')).threads.home.risk).toBe(true)
})

test('口語危險訊號先於一般指引，忽略空白、符號和英文大小寫', () => {
  for (const risk of [
    '機器起火了',
    '插座有火',
    '電擊',
    '電到我',
    '著火',
    '插頭發燙',
    '底部滲水',
    '有水從底部流出來',
    '漏 水',
    '燙手',
    'sparking',
    'S P A R K S',
    '水在桌上',
    '漏・電',
  ]) {
    const s = doIt(initial(), ask('請問保固，' + risk), open)
    expect(get(s).risk, risk).toBe(true)
    expect(get(s).due).toBe(s.time + 15)
  }
})
test('轉接後補充風險保留安全提示和急件期限，補充與筆記不延長時間', () => {
  const s = doIt(initial(), open, { op: 'comment', id, text: '底部滲水' })
  const next = doIt(
    s,
    { op: 'comment', id, text: '怎麼看保固' },
    { op: 'comment', id, text: '我想直接收件' },
    { op: 'note', id, text: '請先確認' },
  )
  expect(get(next).risk).toBe(true)
  expect(get(next).due).toBe(s.time + 15)
  expect(visible(get(next)).some((m) => m.text.includes('119'))).toBe(true)
})
