import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import Core from './Core'
import { agenda, calendar, conflicts } from './agenda'
import {
  alarm,
  alarmAt,
  coreKey,
  decline,
  initial,
  issue,
  notice,
  position,
  program,
  punch,
  queue,
  release,
  remove,
  reserve,
  restore,
  revoke,
  soldOut,
  space,
  ticketNumber,
} from './conference'
import { speakers, stories } from './Speakers'

afterEach(() => {
  cleanup()
  sessionStorage.removeItem(coreKey)
})

test('場次額滿時與候補分開，輪到自己的時候才確認衝突與替換', () => {
  const booked = agenda[4],
    lab = agenda[5],
    other = agenda[12]
  const base = notice(reserve(reserve(initial(), booked), other), 15)
  expect(soldOut(lab)).toBe(true)
  expect(reserve(base, lab)).toBe(base)
  const pending = queue(base, lab)
  expect(queue(pending, lab)).toBe(pending)
  expect(queue(pending, agenda[1])).toBe(pending)
  expect(position(pending, lab)).toEqual({ id: lab.id, invited: false, ahead: 2 })
  expect(space(pending, lab)).toBe('候補 3')
  const soon = release(release(pending, lab), lab)
  expect(space(soon, lab)).toBe('候補 1')
  expect(reserve(soon, lab, true)).toBe(soon)
  const invited = release(soon, lab)
  expect(release(invited, lab)).toBe(invited)
  expect(program(invited)).toEqual([booked, other])
  expect(reserve(invited, lab)).toBe(invited)
  expect(decline(invited, lab)).toEqual(base)
  const taken = reserve(invited, lab, true)
  expect(program(taken)).toEqual([lab, other])
  expect(taken.waiting).toHaveLength(0)
  expect(queue(taken, lab)).toBe(taken)
  expect(alarm(taken, lab)).toBe(0)
  expect(alarm(taken, other)).toBe(15)
  expect(program(remove(taken, lab))).toEqual([other])
})

test('日期、場地、提醒和日曆只含已確認場次，取消和候補不留影子行程', () => {
  const a = agenda[0],
    b = agenda[3],
    c = agenda[12],
    waiting = agenda[14]
  const s = queue(reserve(reserve(reserve(initial(), c), b), a), waiting)
  expect(program(s)).toEqual([a, b, c])
  const customized = notice(notice(s, 5, a), 30, c)
  expect(alarmAt(c, alarm(customized, c))).toBe('09:00')
  expect(alarmAt(a, alarm(customized, a))).toBe('09:25')
  const make = (state: typeof s) => calendar(program(state), (t) => alarm(state, t))
  const events = make(customized).replaceAll('\r\n ', '')
  expect(events.match(/BEGIN:VEVENT/g)).toHaveLength(3)
  expect(events.match(/BEGIN:VALARM/g)).toHaveLength(2)
  expect(events).toContain('TRIGGER:-PT5M')
  expect(events).toContain('TRIGGER:-PT30M')
  expect(events).toContain('LOCATION:台北・核聚會場 B 設計廳')
  expect(events).not.toContain(waiting.title)
  expect(make(remove(customized, c))).not.toContain('TRIGGER:-PT30M')
  expect(make(notice(customized, 15)).match(/TRIGGER:-PT15M/g)).toHaveLength(3)
})

test('通行證和場次各自運作，取消重領後舊票無效，兩日可各核銷一次', () => {
  const seats = queue(reserve(initial(), agenda[0]), agenda[14])
  const first = issue(seats, 1)
  expect(issue(first, 2)).toBe(first)
  expect(first.seats).toEqual(seats.seats)
  const stale = ticketNumber(first.serial)
  const cleared = revoke(first)
  expect(cleared.pass).toBeNull()
  expect(cleared.seats).toEqual(seats.seats)
  expect(cleared.waiting).toEqual(seats.waiting)
  const fresh = issue(cleared, 0)
  const ticket = ticketNumber(fresh.serial)
  expect(() => punch(fresh, stale, 0)).toThrow(/票號無效/)
  expect(() => punch(fresh, ticket, 2)).toThrow(/日期/)
  const dayOne = punch(fresh, ticket.toLowerCase(), 0)
  expect(() => punch(dayOne, ticket, 0)).toThrow(/已報到/)
  expect(revoke(dayOne)).toBe(dayOne)
  expect(punch(dayOne, ticket, 1).pass?.days).toEqual([0, 1])
})

test('重整檢查票證、場次、提醒、時段和候補資料，遇到無效狀態回到初始值', () => {
  const s = issue(queue(reserve(initial(), agenda[0]), agenda[5]), 2)
  const saved = punch(s, ticketNumber(s.serial), 1)
  expect(restore(JSON.stringify(saved))).toEqual(saved)
  for (const invalid of [
    { pass: undefined },
    { pass: { holder: 2, days: [1, 1] } },
    { pass: { holder: 0, days: [2] } },
    { serial: -1 },
    { serial: 0 },
    { seats: [...s.seats, ...s.seats] },
    { seats: [...s.seats, { id: agenda[2].id, lead: 0 }] },
    { seats: [{ id: 'lost', lead: 0 }] },
    { seats: [{ id: agenda[0].id, lead: 45 }] },
    { waiting: null },
    { waiting: [{ ...s.waiting[0], invited: true }] },
    { waiting: [{ ...s.waiting[0], id: agenda[0].id }] },
  ])
    expect(restore(JSON.stringify({ ...saved, ...invalid }))).toEqual(initial())
  expect(restore('malformed')).toEqual(initial())
})

test('所有講者都有對應的生平介紹，任一講座確認取代後都不會殘留時段衝突', () => {
  expect(speakers).toHaveLength(11)
  for (const talk of agenda) expect(stories[talk.speaker].length).toBeGreaterThan(16)
  for (const a of agenda)
    for (const b of agenda) {
      const s = reserve(reserve(initial(), a), b, true)
      expect(program(s).every((t) => !conflicts(program(s), t).length)).toBe(true)
    }
})

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const active = () => within(screen.getByRole('dialog'))
const modalClick = (name: string | RegExp) => fireEvent.click(active().getByRole('button', { name }))

test('從講者頁加入場次，再由我的議程調整活躍提醒，匯出前可檢查', () => {
  render(<Core />)
  click('講者')
  click(/周澄.*創意工程師/)
  expect(screen.getByText(stories['周澄'])).toBeTruthy()
  expect(screen.getAllByRole('article')).toHaveLength(3)
  click('加入' + agenda[2].title)
  click(/我的議程/)
  fireEvent.change(screen.getByLabelText('提醒 ' + agenda[2].title), { target: { value: '30' } })
  expect(screen.getByText('09:00')).toBeTruthy()
  click('匯出行事曆')
  expect(active().getByText('09:00 提醒')).toBeTruthy()
  fireEvent.click(active().getByRole('checkbox'))
  expect(active().getByText('09:15 提醒')).toBeTruthy()
})

test('候補的邀請與大會票證在同頁重載後仍可繼續，重複核銷會被擋下', () => {
  const visit = (path: string) =>
    render(
      <MemoryRouter initialEntries={['/demos/events/core' + path]}>
        <Core />
      </MemoryRouter>,
    )
  const app = visit('?day=1')
  click('候補' + agenda[14].title)
  modalClick('加入候補')
  modalClick('模擬釋出一席')
  modalClick('關閉')
  click('大會通行證')
  modalClick('領取兩日通行證')
  app.unmount()
  visit('?view=mine&modal=pass&day=1')
  modalClick('模擬 10.17 報到')
  expect(active().getByText(/08:50 已報到/)).toBeTruthy()
  modalClick('模擬 10.17 報到')
  expect(active().getByRole('alert').textContent).toContain('已報到')
  modalClick('關閉')
  click(/名額已釋出/)
  modalClick('接受名額')
  expect(screen.getAllByRole('article')).toHaveLength(1)
})
