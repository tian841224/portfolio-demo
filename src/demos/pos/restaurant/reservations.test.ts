import { expect, test } from 'vitest'
import { bookings, minutes, type Booking } from '../admin/business'
import { areas, initial, seats } from './menu'
import {
  advanceTo,
  available,
  canSeat,
  change,
  current,
  days,
  duplicate,
  meal,
  offer,
  periods,
  start,
  submit,
  validBookings,
  zones,
  type Schedule,
} from './reservations'

const seated = Object.fromEntries(Object.keys(initial).map((t) => [t, start + meal]))
const s: Schedule = { now: start, bookings, occupied: seated }
const two = { day: '今天', time: '12:30', guests: 2 }
const windowSeat = { ...two, area: '一樓窗邊' }

test('午晚餐各自保留，餐期相接可以再接一輪，現場未結清不能重開', () => {
  expect(duplicate(s, two, 'M0128')?.table).toBe('A02')
  expect(duplicate(s, two, 'M0215')).toBeUndefined()
  expect(current(s).map((b) => b.table)).toEqual(['A02', 'A04'])
  expect(available(s, two)).toContain('B02')
  expect(available(s, { ...two, time: '17:00' })).toContain('B02')
  expect(available(s, { ...two, time: '17:01' })).not.toContain('B02')
  expect(available(s, { ...two, time: '19:59' })).not.toContain('B02')
  expect(available(s, { ...two, time: '20:00' })).toContain('B02')
  expect(available(s, { ...two, time: '14:00' })).toContain('A01')
  expect(available({ ...s, now: 840 }, { ...two, time: '14:00' })).not.toContain('A01')
  expect(canSeat(s, bookings[0])).toBe(true)
  expect(canSeat(s, bookings[1])).toBe(false)
  expect(canSeat(s, bookings[2])).toBe(false)
  expect(canSeat({ ...s, now: minutes('18:30'), occupied: { B02: 840 } }, bookings[2])).toBe(false)
})

test('所有三日梯次、區域與人數的可訂桌均符合容量與營業時間', () => {
  const problems: string[] = []
  for (const day of days)
    for (const time of periods.flat())
      for (const guests of [1, 2, 3, 4, 5, 6])
        for (const area of zones) {
          const t = minutes(time)
          const expected = areas.flat().filter((id) => {
            if (seats(id) < guests || (day === '今天' && (t < start || seated[id] > t))) return false
            if (
              area !== '不限' &&
              area !==
                (id.startsWith('A') ? '一樓窗邊' : areas[0].includes(id) ? '一樓大廳' : '二樓包廂')
            )
              return false
            return !bookings.some(
              (b) => b.table === id && b.day === day && Math.abs(minutes(b.time) - t) < 90,
            )
          })
          const actual = available(s, { day, time, guests, area })
          if (actual.sort().join() !== expected.sort().join())
            problems.push([day, time, guests, area].join(' '))
        }
  expect(problems).toEqual([])
})

test('同一顧客不會雙訂，改期失敗原席不動，改期成功保留預約編號', () => {
  const made = { ...s, bookings: submit(s, two, 'C04') }
  const id = made.bookings.at(-1)!.id
  expect(duplicate(made, { ...two, time: '13:30' })?.id).toBe(id)
  for (const records of [
    submit(made, two, 'D01'),
    submit(made, { ...windowSeat, id }, ''),
    submit(made, { ...two, id, guests: 4 }, 'C04'),
    submit(made, { ...two, id: 1 }, 'D01'),
    submit(made, { ...two, id, time: '16:30' }, 'D01'),
    submit(made, { ...two, id, time: '12:00' }, 'D01'),
  ])
    expect(records).toBe(made.bookings)
  const moved = submit(made, { ...two, id, time: '18:00', guests: 6 }, 'E01')
  expect(moved).toHaveLength(made.bookings.length)
  expect(moved.at(-1)).toMatchObject({ id, day: '今天', time: '18:00', guests: 6, table: 'E01' })
  expect(available({ ...s, bookings: moved }, two)).toContain('C04')
})

test('候補排序、釋位、保留、確認與逾時互斥，不會重複通知同一桌', () => {
  const queued = submit(s, windowSeat, '')
  const guest = queued.at(-1)!
  const another = { ...guest, id: guest.id + 1, name: '新客', guestSite: false }
  const full = { ...s, bookings: [...queued, another] }
  expect(offer(full, guest)).toBeUndefined()
  const ready = { ...s, bookings: change(full, bookings[0], '已取消') }
  expect(offer(ready, guest)).toBe('A02')
  expect(offer(ready, another)).toBeUndefined()
  expect(available(ready, windowSeat)).toEqual([])
  expect(current(ready).find((b) => b.table === 'A02')?.id).toBe(guest.id)
  const held = { ...s, bookings: change(ready, guest, '保留中') }
  expect(held.bookings.find((b) => b.id === guest.id)).toMatchObject({
    status: '保留中',
    until: start + 10,
    table: 'A02',
  })
  expect(change(held, guest, '已入座')).toBe(held.bookings)
  expect(advanceTo(held.bookings, start + 9).find((b) => b.id === guest.id)?.status).toBe('保留中')
  const accepted = change(held, guest, '已確認')
  expect(
    canSeat(
      { ...held, bookings: accepted },
      accepted.find((b) => b.id === guest.id)!,
    ),
  ).toBe(true)
  const expired = advanceTo(held.bookings, start + 10)
  expect(expired.find((b) => b.id === guest.id)?.status).toBe('已失效')
  expect(change({ ...held, bookings: expired }, guest, '已確認')).toBe(expired)
  expect(
    available({ ...s, now: start + 10, bookings: expired }, { ...windowSeat, time: '13:00' }),
  ).toContain('A02')
})
test('遲到釋位，已開桌與隔日未確認的訂位繼續保留', () => {
  expect(advanceTo(bookings, start + 15).map((b) => b.status)).toEqual([
    '未到店',
    '待確認',
    '已確認',
    '待確認',
  ])
  const seated = change(s, bookings[0], '已入座')
  expect(advanceTo(seated, minutes('18:30')).map((b) => b.status)).toEqual([
    '已入座',
    '已失效',
    '已確認',
    '待確認',
  ])
})
test('快照允許候補無桌，拒絕重號、錯誤容量與無效時間', () => {
  const pending = submit(s, windowSeat, '')
  expect(validBookings({ reservations: pending })).toBe(true)
  const invalid = (b: Booking) => validBookings({ reservations: [b] })
  expect(invalid({ ...bookings[0], table: '' })).toBe(false)
  expect(invalid({ ...bookings[0], time: '24:00' })).toBe(false)
  expect(invalid({ ...bookings[0], guests: 3 })).toBe(false)
  expect(validBookings({ reservations: [...bookings, ...bookings] })).toBe(false)
  expect(validBookings({ reservations: bookings, sumiClock: 1 })).toBe(false)
})
