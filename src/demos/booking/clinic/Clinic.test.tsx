import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import Clinic from './Clinic'
import {
  ahead,
  attendance,
  conflict,
  initial,
  load,
  personal,
  run,
  sessions,
  storageKey,
  type Action,
  type State,
} from './clinic'
afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
const open = (url = '/') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Clinic />
    </MemoryRouter>,
  )
const press = (text: string | RegExp) => fireEvent.click(screen.getByText(text, { selector: 'button' }))
const hit = (label: string | RegExp) => fireEvent.click(screen.getByLabelText(label))
const add = (slot: number, person = 0, prior?: number): Extract<Action, { type: 'book' }> => ({
  type: 'book',
  slot,
  person,
  kind: '初診',
  prior,
})
const book = (s: State, slot = 1, person = 0) => run(s, add(slot, person))

test('掛號、改期和取消只改動相應診次，取消和改號都不回收舊號碼', () => {
  const before = initial()
  const first = book(before)
  const v = personal(first)[0]
  expect(attendance(first, 1).remaining).toBe(4)
  const moved = run(first, add(6, 0, v.id))
  expect(personal(moved)[0].history[0]).toMatchObject({ slot: 1, num: v.num })
  expect(attendance(moved, 1).remaining).toBe(5)
  expect(attendance(moved, 6).reason).toBe('網掛額滿')
  expect(book(moved, 6, 2)).toBe(moved)
  const removed = run(moved, { type: 'cancel', id: v.id })
  expect(attendance(removed, 6).remaining).toBe(1)
  expect(run(removed, { type: 'cancel', id: v.id })).toBe(removed)
  expect(personal(book(removed))[0].num).toBe(v.num + 1)
  expect(personal(book(removed, 6))[0].num).toBe(9)
})
test('拒絕休診、額滿、已開診、錯誤身分及時段衝突，改期失敗保留原診', () => {
  const s = initial()
  expect(sessions).toHaveLength(42)
  expect(conflict(s, add(5))).toContain('休診')
  expect(conflict(s, add(10, 1))).toContain('額滿')
  expect(conflict(s, add(0))).toContain('截止')
  expect(conflict(s, add(8))).toContain('兒童')
  const first = book(s, 1, 1)
  const id = personal(first)[0].id
  expect(book(first, 6, 1)).toBe(first)
  expect(run(first, add(10, 1, id))).toBe(first)
  expect(run(first, add(8, 2, id))).toBe(first)
  const second = book(first, 8, 1)
  expect(run(second, add(6, 1, id))).toBe(second)
  expect(personal(second).map((v) => v.slot)).toEqual([8, 1])
})
test('獨立開診，重複報到與診中叫號被拒，過號回來排到隊尾，完診不可再報到', () => {
  const first = book(initial())
  const id = personal(first)[0].id
  const arrival: Action = { type: 'checkin', id }
  expect(run(first, arrival)).toBe(first)
  let s = run(first, { type: 'open', slot: 1 })
  expect(book(s, 1, 2)).toBe(s)
  s = run(s, arrival)
  expect(run(s, arrival)).toBe(s)
  expect(run(s, { type: 'cancel', id })).toBe(s)
  expect(run(s, add(6, 0, id))).toBe(s)
  expect(ahead(s, personal(s)[0])).toBe(0)
  const call: Action = { type: 'call', slot: 1 }
  s = run(s, call)
  expect(run(s, call)).toBe(s)
  s = run(s, { type: 'pass', id })
  expect(attendance(s, 1).passed[0].id).toBe(id)
  const walk: Action = { type: 'walk', slot: 1 }
  s = run(s, walk)
  s = run(s, arrival)
  expect(ahead(s, personal(s)[0])).toBe(1)
  s = run(s, walk)
  expect(run(s, walk)).toBe(s)
  s = run(s, call)
  const front = attendance(s, 1).current!
  expect(ahead(s, personal(s)[0])).toBe(1)
  s = run(s, { type: 'enter', id: front.id })
  s = run(s, { type: 'finish', id: front.id })
  expect(ahead(s, personal(s)[0])).toBe(0)
  s = run(s, call)
  s = run(s, { type: 'enter', id })
  s = run(s, { type: 'finish', id })
  expect(run(s, arrival)).toBe(s)
  expect(personal(s)[0].status).toBe('done')
  expect(attendance(s, 0)).toEqual(attendance(first, 0))
})

test('替女兒掛號、改期、重整接續及取消前確認', () => {
  open()
  hit('週二 15 日')
  hit(/楊知原 上午診/)
  press('確認掛號')
  expect(screen.getByText('掛號成功')).toBeTruthy()
  press('改期')
  hit(/林佑珊 上午診/)
  press('確認改期')
  expect(screen.getByText('改期成功')).toBeTruthy()
  const v = personal(load().state)[0]
  expect(v).toMatchObject({ person: 1, slot: 6 })
  cleanup()
  open('/?view=pass&id=' + v.id)
  press('取消掛號')
  press('保留掛號')
  expect(personal(load().state)[0].status).toBe('booked')
  press('取消掛號')
  press('確認取消')
  expect(personal(load().state)[0].status).toBe('cancelled')
})

test('家庭憑證切換櫃檯和公共看板，公共看板不出現就診人姓名', () => {
  open()
  hit(/林佑珊 下午診/)
  press('確認掛號')
  press('到櫃檯報到')
  press('模擬開診')
  hit(/小安・初診 報到/)
  press(/叫下一號/)
  press('標為過號')
  hit(/小安・初診 重新報到/)
  press(/叫下一號/)
  press('確認進診')
  press('查看候診看板')
  const main = within(document.querySelector('.hq-clinic main')!)
  expect(main.getAllByText('看診中').length).toBeGreaterThan(0)
  expect(main.queryByText(/小安/)).toBeNull()
  press('切換櫃檯作業')
  press('看診完成')
  expect(personal(load().state)[0].status).toBe('done')
})
test('損毀或違反流程的資料與過期連結安全退回', () => {
  sessionStorage.setItem(storageKey, JSON.stringify([add(1), { type: 'call', slot: 1 }]))
  expect(personal(load().state)).toHaveLength(0)
  sessionStorage.setItem(storageKey, '{')
  open('/?view=pass&id=9999')
  expect(screen.getByText(/尚無掛號紀錄/)).toBeTruthy()
})

test('回訪選最早有效診次，家人篩選同步掛號單與公開看板，切回不限仍正確', () => {
  sessionStorage.setItem(storageKey, JSON.stringify([add(8, 1), add(1, 0), add(19, 2)]))
  open()
  const banner = () => within(document.querySelector('.hq-upcoming')!)
  expect(banner().getByRole('heading').textContent).toContain('本人')
  press('女兒（兒童）')
  expect(banner().getByRole('heading').textContent).toContain('女兒')
  press('該診進度')
  expect(screen.getByLabelText('選擇診間')).toHaveProperty('value', '1')
  expect(screen.getByLabelText('選擇午別')).toHaveProperty('value', '0')
  expect(screen.getByLabelText('選擇診次日期')).toHaveProperty('value', '1')
  expect(screen.queryByText(/禾禾|小安|明遠/)).toBeNull()
  press('網路掛號')
  press('父親')
  expect(banner().getByRole('heading').textContent).toContain('父親')
  press('不限')
  expect(banner().getByRole('heading').textContent).toContain('本人')
  press('候診看板')
  expect(screen.getByLabelText('選擇午別')).toHaveProperty('value', '1')
  expect(screen.getByLabelText('選擇診次日期')).toHaveProperty('value', '0')
})

test('成人先看到兒科限制，切回不限後可選兒童診，已掛診次不重複引導', () => {
  open()
  press('本人')
  expect(screen.getByLabelText(/楊知原 下午診.*限兒童/)).toHaveProperty('disabled', true)
  press('不限')
  hit(/楊知原 下午診/)
  press('確認掛號')
  press('網路掛號')
  expect(screen.getByLabelText(/楊知原 下午診.*網掛額滿/)).toHaveProperty('disabled', true)
  press('查看掛號單')
  expect(screen.getByText(/禾禾.*初診/)).toBeTruthy()
})
