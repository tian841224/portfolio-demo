import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Companion from './Companion'
import { careOf, concerns, monthly } from './care'
import {
  adopted,
  arrive,
  beginTrial,
  canBook,
  companionKey,
  dayLabel,
  finish,
  interview,
  recorded,
  restoreFamily,
  schedule,
  span,
  startFamily,
  tasks,
  toggleTask,
  writeDay,
  type Family,
} from './family'
import { friends, full } from './friends'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
const [rice, citrus] = friends
const booking = { pet: rice, day: 2, time: 2, count: 1 }
const calm = { meal: 0, mood: 0, note: 1, supported: false }
function prepare(s: Family) {
  const id = s.current!.id
  return interview(arrive(s, id), id, 1)
}
function start(s: Family) {
  const id = s.current!.id
  const ready = tasks(s.current!).reduce((s, _, i) => toggleTask(s, id, i), s)
  return beginTrial(ready, id)
}
function trial() {
  return start(prepare(schedule(startFamily(), booking)))
}
function week() {
  let s = trial()
  for (let i = 0; i < 7; i++) s = writeDay(s, 1, i, calm)
  return s
}

test('每月三項費用分開計算，不含初次用品，逐項呈現作息落差', () => {
  expect(monthly(rice)).toBe(2520)
  expect(monthly(citrus)).toBe(2100)
  for (const pet of friends) {
    const c = careOf(pet)
    expect(monthly(pet)).toBe(c.food + c.supplies + c.reserve)
    expect(c.gear).toBeGreaterThan(0)
  }
  expect(concerns(rice, { daily: 20, away: 8, other: '貓咪' })).toEqual([
    '每天還需要 40 分鐘陪伴',
    '白天獨處時間要再縮短 4 小時',
    '需要先討論和家中貓咪同住的安排',
  ])
})

test('所有夥伴與時段，滿額、無效品項和人數不可預約', () => {
  const s = startFamily()
  for (const pet of friends)
    for (let day = 0; day < 3; day++)
      for (let time = 0; time < 3; time++) {
        const v = schedule(s, { pet, day, time, count: 1 })
        expect(!!v.current).toBe(!full(pet, day, time))
      }
  for (const bad of [{ count: 0 }, { count: 4 }, { time: 3 }, { day: -1 }, { day: 0.5 }, { pet: { ...rice } }]) {
    expect(schedule(s, { ...booking, ...bad })).toBe(s)
  }
})

test('同一位夥伴可改約，換動物必須建立新紀錄。已到場的申請不會被舊操作覆蓋', () => {
  const booked = schedule(startFamily(), booking)
  const moved = schedule(booked, { ...booking, day: 0 })
  expect(moved.current?.id).toBe(1)
  const changed = schedule(moved, { pet: citrus, day: 0, time: 0, count: 2 })
  expect(changed.history[0]).toMatchObject({ pet: rice.id, day: 0, outcome: '改約其他夥伴' })
  expect(changed.current).toMatchObject({ id: 2, pet: citrus.id, checks: [], journal: [] })
  expect(arrive(changed, 1)).toBe(changed)
  const met = arrive(changed, 2)
  expect(schedule(met, booking)).toBe(met)
  expect(finish(met, 2, '取消預約')).toBe(met)
  expect(finish(met, 2, '暫停申請', 0).current).toBeNull()
})

test('家庭配對條件以預約當時為準，未完成專屬準備或更改申請不得接回', () => {
  const s = prepare(schedule({ ...startFamily(), home: { daily: 20, away: 8, other: '貓咪' } }, booking))
  expect(tasks(s.current!)).toHaveLength(7)
  expect(beginTrial(s, 1)).toBe(s)
  expect(toggleTask(s, 2, 0)).toBe(s)
  expect(toggleTask(s, 1, 7)).toBe(s)
  const checked = toggleTask(s, 1, 2)
  const closed = finish(checked, 1, '暫停申請', 2)
  const next = prepare(schedule({ ...closed, home: undefined }, { pet: citrus, day: 0, time: 0, count: 2 }))
  expect(next.current).toMatchObject({ pet: citrus.id, id: 2, checks: [], journal: [] })
  expect(tasks(next.current!)).toHaveLength(4)
  expect(tasks(next.current!).join('')).toContain('跳台')
  expect(tasks(next.current!).join('')).not.toContain('牽繩')
  expect(closed.history[0].checks).toEqual([2])
  expect(start(next).current!.stage).toBe('七天試養')
})

test('見面隔天起跨月逐日記錄，日記可以更正，異常需要先聯絡志工', () => {
  const s = trial()
  expect(span(s.current!)).toBe('04/25 – 05/01')
  expect(dayLabel(s.current!, 13)).toBe('05/08')
  expect(writeDay(s, 1, 1, calm)).toBe(s)
  expect(writeDay(s, 2, 0, calm)).toBe(s)
  expect(writeDay(s, 1, 0, { ...calm, mood: 2 })).toBe(s)
  expect(recorded({ ...calm, meal: 2 })).toBe(false)
  expect(recorded({ ...calm, note: 4 })).toBe(false)
  const assisted = { ...calm, mood: 2, supported: true }
  const first = writeDay(s, 1, 0, assisted)
  expect(first.current!.journal).toEqual([assisted])
  expect(writeDay(first, 1, 0, calm).current!.journal).toEqual([calm])
  expect(finish(first, 1, '完成認養')).toBe(first)
  expect(finish(first, 1, '交回中途')).toBe(first)
  const returned = finish(first, 1, '交回中途', 1)
  expect(returned.history[0].journal).toEqual([assisted])
  expect(writeDay(returned, 1, 1, calm)).toBe(returned)
  expect(canBook(returned, rice)).toBe(true)
})

test('領養必須完整七篇，完成後保留手帳，不可重複提交同一位動物的申請', () => {
  const s = week()
  expect(writeDay(s, 1, 7, calm)).toBe(s)
  const placed = finish(s, 1, '完成認養')
  expect(adopted(placed, rice)?.journal).toHaveLength(7)
  expect(schedule(placed, booking)).toBe(placed)
  expect(finish(placed, 1, '完成認養')).toBe(placed)
  expect(canBook(placed, citrus)).toBe(true)
  expect(restoreFamily(JSON.stringify(placed))).toEqual(placed)
})

test('重新整理隔離未知動物、假進度、重複勾選、缺漏日記與無效偏好', () => {
  const s = week()
  expect(restoreFamily(JSON.stringify(s))).toEqual(s)
  const invalid: unknown[] = [
    null,
    'bad',
    {},
    { ...s, budget: 500 },
    { ...s, saved: ['rice', 'rice'] },
    { ...s, history: null },
  ]
  for (const bad of [
    { id: 2 },
    { pet: 'unknown' },
    { checks: [0, 0, 2, 3] },
    { journal: [null] },
    { journal: [{ ...calm, note: 4 }] },
    { checks: [] },
    { stage: '初次相處' },
    { outcome: '完成認養' },
  ]) {
    invalid.push({ ...s, current: { ...s.current, ...bad } })
  }
  for (const raw of invalid) expect(restoreFamily(JSON.stringify(raw))).toEqual(startFamily())
})

test('來自另一隻動物的深連結不能接管進行中的日記，回到本次試養仍可繼續', () => {
  const s = writeDay(trial(), 1, 0, calm)
  sessionStorage.setItem(companionKey, JSON.stringify(s))
  render(
    <MemoryRouter initialEntries={['/?view=record&pet=citrus&panel=schedule&for=citrus&day=8']}>
      <Companion />
    </MemoryRouter>,
  )
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByText('米糕的第 2 天')).toBeTruthy()
  const page = within(screen.getByRole('main'))
  for (const label of ['食慾正常', '自在探索', '找到喜歡的角落', '儲存第 2 天日記'])
    fireEvent.click(page.getByText(label, { selector: 'button' }))
  expect(screen.getByText('米糕的第 3 天')).toBeTruthy()
  const next = restoreFamily(sessionStorage.getItem(companionKey))
  expect(next.current!.pet).toBe('rice')
  expect(next.current!.journal).toHaveLength(2)
})
