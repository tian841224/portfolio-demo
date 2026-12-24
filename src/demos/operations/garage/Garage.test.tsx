import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import Garage from './Garage'
import { exportText } from './Bill'
import {
  available,
  byPlate,
  catalog,
  cost,
  dispatch,
  fresh,
  initial,
  invoiceBlock,
  load,
  paid,
  price,
  run,
  storage,
  type Action,
  type Shop,
} from './orders'
afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
function sequence(s: Shop, ...commands: Action[]) {
  for (const a of commands) {
    const next = run(s, a)
    expect(next, a.type).not.toBe(s)
    s = next
  }
  return s
}
function sent(job = 1, s = initial()) {
  return sequence(s, { job, type: 'receive' }, { job, type: 'send' })
}
function agreed(s: Shop, part: number, job = 1) {
  return sequence(s, { job, type: 'decide', choice: 'yes', part }, { job, type: 'accept' })
}
test('進場里程、外觀和估價彼此分開，封存後不可修改接車紀錄', () => {
  const s = initial()
  const j = s.jobs[0]
  const low = run(s, { job: 1, type: 'edit', intake: { ...j.intake, km: '123' } })
  expect(run(low, { job: 1, type: 'receive' })).toBe(low)
  const signed = sequence(
    s,
    { type: 'mark', job: 1, mark: { x: 60, y: 45, view: 1, kind: 2 } },
    { type: 'receive', job: 1 },
  )
  expect(signed.jobs[0].marks).toHaveLength(j.marks.length + 1)
  expect(run(signed, { job: 1, type: 'remove', index: 0 })).toBe(signed)
  expect(cost(signed.jobs[0])).toBe(0)
  expect(price(4)).toBe(2 * 340 + 15 * 20)
})
test('授權後保留用料，跨工單不得搶占同一工位、超領同一零件', () => {
  const a = agreed(sent(), 2)
  const b = agreed(sent(2, a), 2, 2)
  expect(b.jobs[0].lines[2]).toMatchObject({ reserved: 1, status: 'ready' })
  expect(b.jobs[1].lines[0]).toMatchObject({ reserved: 0, status: 'parts' })
  expect(available(b, 2)).toBe(0)
  const ready = sequence(
    b,
    { job: 2, type: 'order', part: 2 },
    { job: 2, type: 'arrive', part: 2 },
    { job: 1, type: 'start', part: 2, bay: 0 },
  )
  expect(run(ready, { job: 2, type: 'start', part: 2, bay: 0 })).toBe(ready)
  expect(run(ready, { job: 2, type: 'arrive', part: 2 })).toBe(ready)
  const both = sequence(ready, { job: 2, type: 'start', part: 2, bay: 1 })
  expect(both.stock[2]).toBe(0)
  expect(available(both, 2)).toBe(0)
})
test('拒絕、核准、保留與追加分開計算，退件重作不再次領料', () => {
  const pending = sequence(
    sent(),
    { job: 1, type: 'decide', part: 0, choice: 'no' },
    { job: 1, type: 'decide', part: 1, choice: 'yes' },
    { job: 1, type: 'accept' },
  )
  expect(cost(pending.jobs[0])).toBe(price(1))
  expect(pending.jobs[0].lines.map((l) => l.status)).toEqual(['rejected', 'parts', 'pending'])
  for (const part of [0, 1, 2]) expect(run(pending, { job: 1, type: 'start', part, bay: 0 })).toBe(pending)
  const p = { part: 1, job: 1 }
  const active = sequence(
    pending,
    { ...p, type: 'order' },
    { ...p, type: 'arrive' },
    { ...p, type: 'start', bay: 0 },
    { job: 1, type: 'toggle', part: 5 },
    { job: 1, type: 'send' },
  )
  expect(active.jobs[0].lines[3].batch).toBe(2)
  expect(run(active, { job: 1, type: 'decide', part: 0, choice: 'yes' })).toBe(active)
  expect(run(active, { job: 1, type: 'invoice' })).toBe(active)
  const repaired = sequence(
    active,
    { ...p, type: 'complete' },
    { ...p, type: 'fail', reason: 2 },
    { ...p, type: 'start', bay: 1 },
    { ...p, type: 'complete' },
    { ...p, type: 'pass' },
  )
  expect(repaired.stock).toEqual(active.stock)
  expect(repaired.jobs[0].lines[1]).toMatchObject({ status: 'done', issues: ['功能測試未通過'], used: 1 })
  expect(invoiceBlock(repaired.jobs[0])).toContain('答覆')
  const next = agreed(repaired, 5)
  expect(next.jobs[0].lines[3].reserved).toBe(1)
  expect(cost(next.jobs[0])).toBe(price(1) + price(5))
})
test('簽核才能收款，防止重複入帳或交車，重整後核對車歷並建立回廠紀錄', () => {
  const p = { part: 0, job: 1 }
  const payments: Action[] = [
    { type: 'pay', job: 1, index: 0, method: 0, amount: 1000 },
    { type: 'pay', job: 1, index: 1, method: 1, amount: price(0) - 1000 },
  ]
  const actions: Action[] = [
    { job: 1, type: 'receive' },
    { job: 1, type: 'send' },
    ...[0, 1, 2].map(
      (part) => ({ type: 'decide', job: 1, choice: part === 0 ? 'yes' : 'no', part }) as const,
    ),
    { job: 1, type: 'accept' },
    { ...p, type: 'start', bay: 0 },
    { ...p, type: 'complete' },
    { ...p, type: 'pass' },
    { job: 1, type: 'invoice' },
    payments[0],
  ]
  let m = actions.reduce(dispatch, fresh())
  expect(dispatch(m, payments[0])).toBe(m)
  expect(dispatch(m, { job: 1, type: 'deliver' })).toBe(m)
  expect(dispatch(m, { type: 'pay', job: 1, index: 1, amount: price(0), method: 1 })).toBe(m)
  m = dispatch(dispatch(m, payments[1]), { job: 1, type: 'deliver' })
  sessionStorage.setItem(storage, JSON.stringify(m.log))
  const again = load()
  expect(again.shop).toEqual(m.shop)
  const j = again.shop.jobs[0]
  expect(j.delivered).toBe(true)
  expect(paid(j)).toBe(price(0))
  expect(exportText(j)).toContain('未收 $0')
  expect(again.shop.stock[0]).toBe(catalog[0].stock - 1)
  expect(dispatch(again, { job: 1, type: 'deliver' })).toBe(again)
  const repeat = dispatch(again, { job: 1, type: 'return' })
  expect(byPlate(repeat.shop, 0)[0].minimum).toBe(Number(j.intake.km))
  expect(dispatch(repeat, { job: 1, type: 'return' })).toBe(repeat)
})
test('車主全數拒絕時可走零元交車，未發送的草稿必須先處理', () => {
  const s = sent()
  const declined = sequence(
    s,
    ...s.jobs[0].lines.map((l) => ({ job: 1, type: 'decide', part: l.id, choice: 'no' }) as const),
    { job: 1, type: 'accept' },
  )
  const d = sequence(declined, { job: 1, type: 'toggle', part: 4 })
  expect(run(d, { job: 1, type: 'invoice' })).toBe(d)
  const delivered = sequence(declined, { job: 1, type: 'invoice' }, { job: 1, type: 'deliver' })
  expect(delivered.jobs[0].payments).toHaveLength(0)
  expect(delivered.stock).toEqual(s.stock)
})
const click = (text: string | RegExp) => fireEvent.click(screen.getByText(text, { selector: 'button' }))
const open = () =>
  render(
    <MemoryRouter>
      <Garage />
    </MemoryRouter>,
  )
test('照片標記與接車完成後可將估價交給車主', () => {
  open()
  click('左車側')
  const photo = screen.getByLabelText('在車身照片標記位置')
  fireEvent.keyDown(photo, { key: 'ArrowRight' })
  click('加入記號')
  click('確認接車並估價')
  click('發送估價')
  expect(load().shop.jobs[0].marks).toHaveLength(3)
  expect(screen.getByLabelText('前煞車來令片更換')).toBeDefined()
})
test('部分授權與備料能跨畫面保存並可切換車輛', () => {
  sessionStorage.setItem(
    storage,
    JSON.stringify([
      { job: 1, type: 'receive' },
      { job: 1, type: 'send' },
    ]),
  )
  open()
  click('車主確認')
  const line = within(screen.getByLabelText('前煞車來令片更換'))
  fireEvent.click(line.getByText('同意'))
  click('送出回覆')
  click('確認授權')
  click('切換到維修工位')
  click(/叫料 1 組/)
  cleanup()
  open()
  click('維修覆核')
  click(/驗收入庫 1 組/)
  expect(load().shop.jobs[0].lines[1].status).toBe('ready')
  click('切換車輛')
  fireEvent.change(screen.getByLabelText('查詢範例車牌'), { target: { value: '6813' } })
  fireEvent.click(screen.getByText('LUA-6813', { selector: 'b' }))
  expect(screen.getByLabelText('進場里程（km）')).toHaveProperty('value', '86672')
})
