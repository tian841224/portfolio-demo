import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import Stay from './Stay'
import Tide from '../../dashboard/tide/Tide'
import { balance, change, openHotel, paid, tender, type Command } from '../../dashboard/tide/hotel'
import { init, persist, sessionKey } from '../../dashboard/tide/session'
import { authorize, editable, nextDate, options, proposal, validDates, visitor } from './booking'

const q = { from: 7, to: 9, guests: 2 }
const b = { ...q, room: 301, name: '方以樂', note: '提早寄放行李' }
const open = (url = '/demos/booking/stay') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/demos/booking/stay" element={<Stay />} />
        <Route path="/demos/dashboard/tide" element={<Tide />} />
      </Routes>
    </MemoryRouter>,
  )
const click = (text: string | RegExp) => fireEvent.click(screen.getByText(text, { selector: 'button' }))
afterEach(() => {
  cleanup()
  sessionStorage.removeItem(sessionKey)
})

test('只列連續空房，可沿用晚數找最近可訂日期，交班後不回賣舊日期', () => {
  const s = openHotel()
  expect(options(s, q, 3).map((r) => r.no)).toEqual([301])
  expect(options(s, { ...q, to: 10 }, 3)).toEqual([])
  expect(options(s, { ...q, guests: 3 }, 3)).toEqual([])
  expect(nextDate(s, q, 5)).toEqual({ from: 10, to: 12, guests: 2 })
  expect(validDates(8, q)).toBe(false)
  expect(validDates(25, { from: 25, to: 26, guests: 4 })).toBe(true)
  expect(validDates(26, { from: 26, to: 27, guests: 1 })).toBe(false)
  expect(() => proposal(s, { ...b, guests: 3 })).toThrow(/人數/)
  expect(() => proposal(s, b, 3102)).toThrow()
})
test('付款失敗不鎖房，重試只寫一次，櫃檯舊快照不覆蓋旅客訂金', () => {
  const before = init()
  const order = proposal(before.state, b)
  expect(() => authorize(order, true)).toThrow(/未扣款/)
  expect(init().log).toHaveLength(0)
  const ok = persist(before, authorize(order, false))
  expect(ok.changed).toBe(false)
  expect(visible(order.id).entries).toHaveLength(1)
  expect(paid(visible(order.id))).toBe(2880)
  expect(balance(visible(order.id))).toBe(6720)
  expect(persist(before, order.commands).changed).toBe(true)
  expect(persist(before, 'reset').changed).toBe(true)
  expect(init().log).toHaveLength(2)
  expect(options(init().state, q, 3)).toHaveLength(0)
  expect(() => proposal(init().state, b)).toThrow()
})
function visible(id: number) {
  return visitor(init().state, id)!
}
test('改期補訂金與縮短住宿依原付款方式退回，取消釋出房晚與完整退款', () => {
  const original = proposal(init().state, b)
  const id = original.id
  persist(init(), original.commands)
  const changed = proposal(init().state, { ...b, room: 501, from: 10, to: 14 }, id)
  expect(changed.collect).toBe(6240)
  expect(() => authorize(changed, true)).toThrow()
  expect(options(init().state, q, 3)).toHaveLength(0)
  persist(init(), authorize(changed, false))
  expect(options(init().state, q, 3)).toHaveLength(1)
  persist(init(), [
    { type: 'pay', id, amount: 2800, method: '現金' },
    { type: 'pay', id, amount: 900, method: '轉帳' },
  ])
  const shorter = proposal(init().state, { ...b, to: 8 }, id)
  expect(shorter.excess).toBe(8020)
  persist(init(), shorter.commands)
  expect(balance(visible(id))).toBe(0)
  expect(tender(visible(id), '現金')).toBe(0)
  expect(tender(visible(id), '信用卡')).toBe(3900)
  expect(tender(visible(id), '轉帳')).toBe(900)
  persist(init(), [{ type: 'cancel', id }])
  expect(visible(id).state).toBe('cancelled')
  expect(paid(visible(id))).toBe(0)
  expect(options(init().state, q, 3)).toHaveLength(1)
  expect(() => editable(init().state, id)).toThrow()
})
test('客房完成驗收再入住，直訂改期和取消入口關閉', () => {
  const order = proposal(init().state, b)
  const id = order.id
  const clean: Command[] = [
    { type: 'assign', room: 301, staff: '吳秀蘭' },
    ...[0, 1, 2].map((index) => ({ type: 'tick' as const, room: 301, index })),
    { type: 'ready', room: 301 },
    { type: 'inspect', room: 301 },
  ]
  persist(init(), [...order.commands, ...clean, { type: 'checkin', id }])
  expect(() => change(init().state, { type: 'cancel', id })).toThrow()
  expect(() => proposal(init().state, b, id)).toThrow()
  open('/demos/booking/stay?view=trip&id=' + id)
  expect(screen.getByRole('heading', { name: '入住中' })).toBeTruthy()
  expect(screen.queryByText('取消訂房')).toBeNull()
})
test('旅客授權失敗後換卡重試，可查同一櫃檯住宿單，回來取消再重設', () => {
  open()
  click('預訂海景雙床房')
  fireEvent.change(screen.getByLabelText('付款方式'), { target: { value: 'decline' } })
  click(/支付訂金/)
  expect(screen.getByRole('alert').textContent).toContain('未扣款')
  expect(init().log).toHaveLength(0)
  click(/重新付款/)
  fireEvent.click(screen.getByRole('link', { name: /從櫃檯查看/ }))
  const panel = screen.getByText(/住宿單.*官網直訂/).closest('section')!
  expect(within(panel).getByText('NT$ 2,880')).toBeTruthy()
  fireEvent.click(screen.getByRole('link', { name: /旅客直訂/ }))
  click('取消訂房')
  click('確認取消訂房')
  expect(screen.getByRole('heading', { name: '已取消' })).toBeTruthy()
  fireEvent.click(screen.getByLabelText('重設示範'))
  click('確認重設')
  expect(init().log).toHaveLength(0)
})
test('從櫃檯已有訂單編號無法取得私單，重設能安全修復無效儲存', () => {
  sessionStorage.setItem(sessionKey, 'not json')
  open('/demos/booking/stay?view=trip&id=3102')
  expect(screen.getByRole('alert').textContent).toContain('找不到')
  fireEvent.click(screen.getByLabelText('重設示範'))
  click('確認重設')
  expect(sessionStorage.getItem(sessionKey)).toBe('[]')
})

test('末日仍可查詢已退房單，重設後櫃檯與旅客都回到首日', () => {
  const actions: Command[] = []
  let state = openHotel()
  function act(c: Command) {
    actions.push(c)
    state = change(state, c).state
  }
  for (const t of state.visits.filter((t) => t.state === 'booked')) act({ type: 'cancel', id: t.id })
  while (state.day < 25) {
    for (const t of state.visits.filter((t) => t.state === 'in' && t.to === state.day)) {
      if (balance(t)) act({ type: 'pay', id: t.id, amount: balance(t), method: '信用卡' })
      act({ type: 'checkout', id: t.id })
    }
    act({ type: 'advance' })
  }
  const order = proposal(state, { ...b, room: 501, from: 25, to: 26 })
  const id = order.id
  order.commands.forEach(act)
  act({ type: 'checkin', id })
  act({ type: 'advance' })
  act({ type: 'pay', id, amount: order.due, method: '現金' })
  act({ type: 'checkout', id })
  persist(init(), actions)
  open()
  expect(screen.getByRole('alert').textContent).toContain('本期已結束')
  click('我的訂房')
  fireEvent.click(screen.getByText('已退房'))
  expect(screen.getByRole('heading', { name: '已退房' })).toBeTruthy()
  fireEvent.click(screen.getByLabelText('重設示範'))
  click('確認重設')
  expect(init().state.day).toBe(7)
  expect(visitor(init().state, id)).toBeUndefined()
})

test('連續改旅客和需求後仍使用最新旅客，快速加兩位可直接查家庭房', () => {
  open()
  fireEvent.click(screen.getByLabelText('增加人數'))
  fireEvent.click(screen.getByLabelText('增加人數'))
  expect(screen.getByText('4 位')).toBeTruthy()
  click(/改查 10/)
  click('預訂露台家庭房')
  fireEvent.change(screen.getByLabelText('示範旅客'), { target: { value: '郭佳昕' } })
  fireEvent.change(screen.getByLabelText('入住需求'), { target: { value: '提早寄放行李' } })
  click(/支付訂金/)
  expect(init().state.visits.at(-1)).toMatchObject({ guests: 4, name: '郭佳昕', note: '提早寄放行李' })
})
