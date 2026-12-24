import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import Inspect from './Inspect'
import {
  apply,
  blank,
  holds,
  initial,
  key,
  load,
  overdue,
  ready,
  replay,
  spots,
  type State,
  type Change,
  type Command,
  type Edit,
} from './docket'
import { imageFor } from './Evidence'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
function event(s: State, id: number, c: Change): Edit {
  return { ...c, id, version: s.items[id].events.length }
}
function sequence(s: State, id: number, ...edits: Change[]) {
  for (const c of edits) {
    const result = apply(s, event(s, id, c))
    expect(result, c.type).not.toBe(s)
    s = result
  }
  return s
}
const open: Change = { type: 'open', fields: blank().items[3] }
const take: Change = { type: 'take', trade: 0 }
const repair: Change = { type: 'finish', trade: 0, picture: 1, note: '左右補膠' }
const final: Change = { type: 'finish', trade: 0, picture: 2, note: '整段重新施作。' }
const back: Change = { type: 'return', due: 17, point: [48, 58], why: '中央接縫仍不連續' }
const pass: Change = { type: 'pass', note: '現場確認接縫完整' }
test('四處定位各有首驗、局部修補與完整修補的實物紀錄，不能重複開單', () => {
  const photos = spots.flatMap((_, i) => [0, 1, 2].map((n) => imageFor(i, n)))
  expect(photos.every(Boolean)).toBe(true)
  expect(new Set(photos).size).toBe(12)
  const s = initial()
  for (const patch of [
    { point: [42, 102] },
    { point: [] },
    { title: '' },
    { due: 14 },
    { criterion: '   ' },
    { trade: -1 },
  ]) {
    const a = event(s, 3, { type: 'open', fields: { ...s.items[3], ...patch } })
    expect(apply(s, a)).toBe(s)
  }
  const t = sequence(s, 3, open)
  expect(apply(t, event(t, 3, open))).toBe(t)
})
test('工班送驗與監造複驗分開，重大缺失退回兩次查驗直到通過', () => {
  const s = initial()
  expect(holds(s.items)).toBe(1)
  expect(apply(s, event(s, 0, repair))).toBe(s)
  expect(apply(s, event(s, 0, { type: 'take', trade: 2 }))).toBe(s)
  const a = sequence(s, 0, take, repair)
  expect(a.items[0].status).toBe('待複驗')
  expect(apply(a, event(a, 0, pass))).toBe(a)
  expect(apply(a, event(a, 0, { ...back, why: ' ' }))).toBe(a)
  expect(apply(a, event(a, 0, { ...back, due: 14 }))).toBe(a)
  expect(holds(a.items)).toBe(1)
  const b = sequence(a, 0, back)
  expect(apply(b, event(b, 0, pass))).toBe(b)
  expect(b.items[0].events.at(-1)).toMatchObject({ point: [48, 58], picture: 1 })
  const c = sequence(b, 0, final, pass)
  expect(holds(c.items)).toBe(0)
  expect(c.items[0]).toMatchObject({ status: '已通過', round: 2 })
  expect(c.items[0].events.map((e) => e.step)).toEqual([
    '開立缺失',
    '工班接單',
    '第 1 次回報',
    '第 1 次複驗退回',
    '第 2 次回報',
    '第 2 次複驗通過',
  ])
  expect(apply(c, event(c, 0, back))).toBe(c)
  expect(apply(c, { type: 'handover' })).toBe(c)
})
test('逾期從期限隔天計算，重新指派後需新工班接單，不能沿用舊指令', () => {
  const a = sequence(initial(), 0, take)
  const old = event(a, 0, final)
  const day16 = apply(a, { type: 'advance' })
  const day17 = apply(day16, { type: 'advance' })
  expect(overdue(a.items[0], day16.day)).toBe(false)
  expect(overdue(a.items[0], day17.day)).toBe(true)
  expect(overdue(a.items[2], 31)).toBe(false)
  const reassigned = sequence(
    day17,
    0,
    { type: 'annotate', point: [45.5, 63] },
    { type: 'amend', trade: 1, due: 20, why: '改由統包配合工班接手' },
  )
  expect(reassigned.items[0].status).toBe('待接單')
  expect(reassigned.items[0].point).toEqual([45.5, 63])
  expect(apply(reassigned, old)).toBe(reassigned)
  expect(apply(reassigned, event(reassigned, 0, take))).toBe(reassigned)
  const started = sequence(reassigned, 0, { type: 'take', trade: 1 })
  expect(apply(started, event(started, 0, final))).toBe(started)
})
test('未登記現場照會擋全戶封存，交屋後禁止覆寫，重整後保留每次證據與回報者', () => {
  let s = initial()
  const log: Command[] = []
  function edit(id: number, c: Change) {
    const e = event(s, id, c)
    s = apply(s, e)
    log.push(e)
  }
  for (const c of [take, repair, back, final, pass]) edit(0, c)
  edit(1, pass)
  expect(ready(s.items.slice(0, 3))).toBe(true)
  expect(ready(s.items)).toBe(false)
  edit(3, open)
  edit(3, { type: 'take', trade: 3 })
  edit(3, { ...final, trade: 3 })
  edit(3, pass)
  expect(ready(s.items)).toBe(true)
  log.push({ type: 'handover' })
  const signed = replay(log)
  expect(signed.closed).toBe(true)
  expect(apply(signed, { type: 'advance' })).toBe(signed)
  expect(apply(signed, { type: 'handover' })).toBe(signed)
  sessionStorage.setItem(key, JSON.stringify(log))
  expect(load().state).toEqual(signed)
})
const click = (label: string | RegExp) => fireEvent.click(screen.getByText(label, { selector: 'button' }))
const mount = (entry = '/') =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Inspect />
    </MemoryRouter>,
  )
test('平面圖可切查驗位置，鍵盤可微調照片標記與開單', () => {
  mount()
  fireEvent.click(screen.getByLabelText('07–04 客廳 待登記'))
  click('開立缺失單')
  fireEvent.keyDown(screen.getByLabelText('在照片上圈註，方向鍵微調'), { key: 'ArrowRight', shiftKey: true })
  click('建立並派工')
  expect(load().state.items[3]).toMatchObject({ status: '待接單', point: [55, 45] })
})
test('工班回報後監造能退回，重新整理可回查原因與期限', () => {
  mount('/?view=record&point=1&role=crew')
  click('確認接單')
  click('送出第 1 次改善')
  click('切換監造複驗')
  click('退回工班改善')
  cleanup()
  mount('/?view=record&point=1&role=crew')
  expect(screen.getByText(/退回原因/)).toBeDefined()
  expect(load().state.items[0].status).toBe('退回改善')
})
test('分區報告不會被誤當全戶交屋完成', () => {
  mount('/?view=report')
  fireEvent.change(screen.getByLabelText('報告範圍'), { target: { value: '2' } })
  expect(screen.getByText('廚房竣工查驗報告')).toBeDefined()
  expect(screen.getByText(/全戶狀態/).textContent).toContain('阻擋交屋 1 項')
  expect(screen.queryByText('辦理全戶交屋')).toBeNull()
})
