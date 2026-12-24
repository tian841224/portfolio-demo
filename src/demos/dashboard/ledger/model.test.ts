import { expect, test } from 'vitest'
import {
  apply,
  forecast,
  income,
  issue,
  latest,
  lineTotal,
  nextTask,
  stage,
  status,
  totals,
  type Action,
  type Plan,
  type Studio,
  type Terms,
} from './model'
import { load, sample } from './seed'
const day = '2027-01-30'
const next = '2027-02-05'
const due = '2027-02-28'
const plan: Plan = {
  title: '房型圖冊',
  brief: '三種房型，建築手繪與標示。',
  owner: '方庭宇',
  probability: 60,
  close: next,
  estimate: 22000,
}
const terms: Terms = {
  items: [
    { label: '攝影', unit: '日', qty: 1, price: 22000, discount: 10 },
    { label: '圖面', unit: '張', qty: 3, price: 5105, discount: 15 },
  ],
  deposit: 30,
  expires: due,
  delivery: '定稿後兩週',
  note: '含兩輪修改。',
}
const events: Action[] = [
  {
    kind: 'client',
    client: { name: '泊岸示範旅宿', sector: '旅宿', contact: '飛沫', mail: 'stay@example.test' },
  },
  { kind: 'deal', plan, client: 'C39' },
  { kind: 'task', id: 'P251', task: { method: '電話', text: '問候', owner: '胡晴', due: next } },
  { kind: 'finish', id: 'P251', index: 0, result: '希望另列攝影費' },
  { kind: 'draft', id: 'P251', previous: 0 },
  { kind: 'quote', id: 'P251', terms, revision: 1, send: true },
]
const run = (s: Studio, a: Action) => apply(s, a, day)
const build = () => events.reduce(run, sample(day))
test('新增公司、商機、跟進及送交。各列折扣以元為單位，同一報價稅額只計一次', () => {
  let state = sample(day)
  for (const [i, a] of events.entries()) {
    state = run(state, a)
    const d = state.deals[0]
    if (i === 2) expect(nextTask(d)).toMatchObject({ text: '問候', owner: '胡晴' })
    if (i === 3) expect(stage(d)).toBe('提案中')
    if (i === 4) expect(stage(d)).toBe('擬報價')
  }
  const d = state.deals[0]
  expect(stage(d)).toBe('已報價')
  expect(nextTask(d)).toBeUndefined()
  expect(lineTotal(terms.items[1])).toBe(13018)
  expect(totals(terms)).toEqual({ net: 32818, tax: 1641, total: 34459, first: 10338, balance: 24121 })
  expect(income(d)).toBe(32818)
  expect(forecast([d])).toMatchObject([{ month: '2027-02', open: 32818, weighted: 19691, won: 0 }])
  expect(() => run(state, events[0])).toThrow(/同名/)
  expect(() => run(state, events[3])).toThrow(/尚未完成/)
})
test('退回只修訂新版本，舊版與聯絡窗口不被覆寫。簽回後轉單並按實際簽回月結算', () => {
  const id = 'P251',
    signed = { kind: 'sign', id, revision: 1, accepted: true } as const
  const original = build()
  const declined = run(original, { kind: 'return', id, revision: 1, feedback: '減少一天' })
  expect(() => run(declined, signed)).toThrow()
  const update = run(declined, {
    kind: 'client',
    change: 'C39',
    client: { ...original.clients[0], contact: '南風' },
  })
  const draft = run(update, { kind: 'draft', id, previous: 1 })
  expect(() => run(draft, { kind: 'draft', id, previous: 2 })).toThrow(/草稿/)
  const revised = run(draft, {
    kind: 'quote',
    id,
    revision: 2,
    terms: { ...terms, items: terms.items.slice(1) },
    send: true,
  })
  expect(latest(revised.deals[0])?.client.contact).toBe('南風')
  expect(revised.deals[0].quotes[0].client.contact).toBe('飛沫')
  expect(revised.deals[0].quotes[0].feedback).toBe('減少一天')
  expect(original.deals[0].quotes[0].feedback).toBeUndefined()
  expect(() => run(revised, signed)).toThrow()
  expect(() => run(revised, { ...signed, revision: 2, accepted: false })).toThrow()
  const accepted = { ...signed, revision: 2 }
  const confirmed = run(revised, accepted)
  const order = confirmed.deals[0].order
  expect(order).toMatchObject({ id: 'SO-8403', day, revision: 2, signer: '南風' })
  expect(forecast([confirmed.deals[0]])).toMatchObject([
    { month: '2027-01', open: 0, weighted: 0, won: 13018 },
  ])
  expect(() => run(confirmed, accepted)).toThrow()
  expect(() => run(confirmed, { kind: 'lost', id, reason: '重複' })).toThrow()
  expect(() => run(confirmed, { kind: 'close', id })).toThrow()
  const delivered = run(run(confirmed, { kind: 'start', id }), { kind: 'close', id })
  expect(delivered.deals[0].order?.closed).toBe(day)
  expect(() => run(delivered, { kind: 'start', id })).toThrow()
})
test('期限當日有效，過期、撤回、未成交及重新開啟不會復活舊版本', () => {
  const id = 'P251',
    s = build(),
    sign = { kind: 'sign', id, revision: 1, accepted: true } as const
  expect(() => apply(s, sign, due)).not.toThrow()
  expect(() => apply(s, sign, '2027-03-01')).toThrow()
  expect(() => run(s, events[5])).toThrow(/覆寫/)
  const revised = run(s, { kind: 'draft', id, previous: 1 })
  expect(status(revised.deals[0], revised.deals[0].quotes[0], day)).toBe('已撤回')
  expect(() => run(revised, sign)).toThrow()
  const lost = run(s, { kind: 'lost', id, reason: '預算不足' })
  expect(() => run(lost, sign)).toThrow()
  expect(forecast([lost.deals[0]])).toMatchObject([{ month: '2027-01', open: 0, lost: 32818 }])
  const reopen = run(lost, { kind: 'reopen', id, date: next })
  expect(() => run(reopen, sign)).toThrow()
  expect(reopen.deals[0].entries.some((e) => e.body.includes('預算不足'))).toBe(true)
})
test('錯誤日期、數量、價格和折扣會阻止提交，損壞或不合順序的交易不能局部載入', () => {
  for (const change of [
    { qty: 0 },
    { qty: 1000 },
    { qty: 1.5 },
    { price: 0 },
    { price: NaN },
    { discount: 100 },
    { discount: -10 },
  ]) {
    expect(issue({ ...terms, items: [{ ...terms.items[0], ...change }] }, day)).toBeTruthy()
  }
  for (const expires of ['2027-02-29', '2026-12-01', ''])
    expect(issue({ ...terms, expires }, day)).toBeTruthy()
  const saved = (actions: Action[]) =>
    JSON.stringify({ anchor: day, events: actions.map((action) => ({ action, day })) })
  expect(load(saved(events), day).studio).toEqual(build())
  for (const raw of ['{bad', '{}', saved([...events, events[5]])]) {
    expect(load(raw, day).invalid).toBe(true)
    expect(load(raw, day).studio).toEqual(sample(day))
  }
})
