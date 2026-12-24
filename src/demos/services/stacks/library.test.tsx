import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Stacks from './Stacks'
import { directions } from './Floor'
import {
  action,
  advance,
  bookmark,
  calendar,
  defaults,
  findVolumes,
  grouped,
  libraryKey,
  restore,
  savedList,
  siblings,
  snapshot,
  start,
  type Library,
} from './library'

afterEach(() => {
  cleanup()
  sessionStorage.removeItem(libraryKey)
})
const state = (lib: Library, id: number) => lib.items.find((v) => v.id === id)!.copy

test('作品、版次與實體複本分開，館別與索書號交叉查詢，收藏以書名為單位', () => {
  const lib = start()
  expect(grouped(lib.items)).toHaveLength(18)
  expect(new Set(lib.items.map((v) => v.id)).size).toBe(lib.items.length)
  expect(new Set(lib.items.map((v) => v.barcode)).size).toBe(lib.items.length)
  const copies = siblings(lib, 0)
  expect(copies.map((b) => b.id)).toEqual([0, 100, 200, 300])
  expect(
    findVolumes(lib, { ...defaults, q: '857.7 沈澄', only: true, edition: 1, branch: 1 }).map((b) => b.id),
  ).toEqual([200])
  expect(findVolumes(lib, { ...defaults, q: 'qH0201' }).map((b) => b.id)).toEqual([200])
  expect(directions(0, 0)).not.toEqual(directions(0, 1))
  const saved = bookmark(lib, 200)
  expect(savedList(saved).map((b) => b.id)).toEqual([0])
  expect(bookmark(saved, 0).saved).toEqual([])
})

test('同一作品借出哪一冊就只改哪一冊，有人預約後擋續借，歸還交給下一位', () => {
  const lib = action(start(), 200, 'borrow')
  expect(state(lib, 0)).toEqual({ status: 'shelf' })
  expect(state(lib, 200)).toEqual({ status: 'loan', due: 28, renewed: false })
  expect(action(lib, 0, 'borrow')).toBe(lib)
  expect(action(lib, 100, 'hold')).toBe(lib)
  const held = action(lib, 200, 'wait')
  expect(action(held, 200, 'renew')).toBe(held)
  const next = action(held, 200, 'return')
  expect(state(next, 200)).toEqual({ status: 'away', ahead: 0 })
  expect(next.log[0].summary).toContain('下一位')
  expect(state(next, 0)).toEqual({ status: 'shelf' })
})

test('調書配送中也佔預約名額、不重複借閱與排隊，取消後釋出名額', () => {
  const live = action(action(action(start(), 200, 'transfer', 0), 2, 'transfer', 1), 1, 'hold', 1)
  expect(action(live, 0, 'borrow')).toBe(live)
  expect(action(live, 100, 'hold')).toBe(live)
  expect(action(live, 3, 'transfer', 1)).toBe(live)
  expect(action(live, 4, 'hold')).toBe(live)
  expect(restore(snapshot(live))).toEqual(live)
  const cancelled = action(live, 200, 'cancel')
  expect(state(cancelled, 200).status).toBe('returning')
  expect(state(action(cancelled, 4, 'hold'), 4).status).toBe('hold')
  expect(state(action(cancelled, 0, 'borrow'), 0).status).toBe('loan')
})

test('跨館調閱需到館才能借閱，逾期未取或取消後送回原館', () => {
  const begin = action(start(), 200, 'transfer', 0)
  expect(state(begin, 200)).toEqual({ status: 'transit', arrives: 1, pickup: 0 })
  expect(action(begin, 200, 'borrow')).toBe(begin)
  const ready = advance(begin, 1)
  expect(state(ready, 200)).toEqual({ status: 'ready', expires: 8, pickup: 0 })
  expect(state(action(ready, 200, 'borrow'), 200)).toEqual({ status: 'loan', due: 29, renewed: false })
  const cancel = action(ready, 200, 'cancel')
  expect(state(cancel, 200)).toEqual({ status: 'returning', arrives: 2 })
  expect(state(advance(cancel, 1), 200)).toEqual({ status: 'shelf' })
  const limit = advance(ready, 7)
  expect(state(limit, 200).status).toBe('ready')
  const expired = advance(limit, 1)
  expect(state(expired, 200)).toEqual({ status: 'returning', arrives: 10 })
  expect(state(advance(expired, 1), 200)).toEqual({ status: 'shelf' })
  expect(expired.log[0].summary).toContain('逾期未取')
})

test('排隊與取書館可以取消，重排仍依現有順位，輪到後才轉運', () => {
  const held = action(start(), 1, 'hold', 1)
  expect(state(held, 1)).toEqual({ status: 'hold', ahead: 2, pickup: 1 })
  const cancelled = action(action(held, 1, 'advance'), 1, 'cancel')
  expect(state(cancelled, 1)).toEqual({ status: 'away', ahead: 1 })
  const again = action(cancelled, 1, 'hold', 1)
  const transfer = action(action(again, 1, 'advance'), 1, 'advance')
  expect(state(transfer, 1).status).toBe('transit')
  expect(state(advance(transfer, 1), 1)).toEqual({ status: 'ready', expires: 8, pickup: 1 })
})

test('逾期借閱先歸還再借，行事曆只保留尚未過期的借閱和取書期限', () => {
  const pending = action(start(), 2, 'transfer', 1)
  const ready = advance(pending, 1)
  const events = calendar(ready)
  expect(events).toContain('還書《器之間》')
  expect(events).toContain('取書《夜裡的貓》')
  expect(events).not.toContain('街角散步誌')
  expect(events).toContain('DTSTART;VALUE=DATE:20270516')
  const delayed = advance(ready, 7)
  expect(action(delayed, 0, 'borrow')).toBe(delayed)
  expect(action(delayed, 1, 'hold')).toBe(delayed)
  expect(action(delayed, 2, 'borrow')).toBe(delayed)
  expect(calendar(delayed)).not.toContain('還書《器之間》')
  const cleared = action(delayed, 9, 'return')
  expect(state(action(cleared, 2, 'borrow'), 2).status).toBe('loan')
})

test('重開頁面依館藏目錄還原實體複本和歷史，不採用無效期限、缺件與借閱證資料', () => {
  const live = bookmark(advance(action(start(), 0, 'transfer', 1), 1), 200)
  expect(restore(snapshot(live))).toEqual(live)
  const base = JSON.parse(snapshot(live))
  const broken = structuredClone(base)
  broken.items[0].copy.expires = -1
  expect(restore(JSON.stringify(broken))).toEqual(start())
  for (const patch of [{ log: null }, { day: -1 }, { items: [] }, { saved: [-1] }, { saved: [0, 0] }]) {
    expect(restore(JSON.stringify({ ...base, ...patch }))).toEqual(start())
  }
})

test('從分館大字版深連結調書，重開時維持取書館與到館狀態', () => {
  const visit = () =>
    render(
      <MemoryRouter initialEntries={['/demos/services/stacks?view=book&id=200']}>
        <Stacks />
      </MemoryRouter>,
    )
  const first = visit()
  fireEvent.change(screen.getByLabelText(/取書館/), { target: { value: '0' } })
  fireEvent.click(screen.getByRole('button', { name: '申請跨館調書' }))
  fireEvent.click(screen.getByRole('button', { name: '模擬經過一天' }))
  first.unmount()
  visit()
  expect(screen.getByText(/閉館前至川頁總館/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: '取書並借閱' }))
  expect(screen.getByText(/6 月 6 日 到期/)).toBeTruthy()
})

test('連續輸入索書號、切換館別與版本，再按標誌會一次還原書架與目錄', () => {
  render(
    <MemoryRouter initialEntries={['/demos/services/stacks']}>
      <Stacks />
    </MemoryRouter>,
  )
  const box = screen.getByRole('searchbox') as HTMLInputElement
  for (const value of ['8', '85', '857', '857.', '857.7']) fireEvent.change(box, { target: { value } })
  fireEvent.change(screen.getByLabelText('館藏分館'), { target: { value: '1' } })
  fireEvent.change(screen.getByLabelText('版本篩選'), { target: { value: '1' } })
  fireEvent.click(screen.getByRole('button', { name: '資料列表' }))
  expect(box.value).toBe('857.7')
  expect(screen.getByRole('button', { name: /風住的那座島/ }).dataset.book).toBe('200')
  fireEvent.click(screen.getByRole('button', { name: /川頁圖書館 STACKS LIBRARY/ }))
  expect(box.value).toBe('')
  expect(screen.getByRole('button', { name: '書封陳列' }).getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByRole('button', { name: /街角散步誌/ }).dataset.book).toBe('1')
})
