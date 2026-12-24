import { expect, test } from 'vitest'
import { next, slotsFor, today, type Stylist, type Booking } from './model'
const person: Stylist = {
  name: 'Nina',
  specialty: '染髮',
  from: 11,
  to: 17,
  rate: 45,
  initialRate: 45,
  active: true,
  off: [],
}
const day = today()
const rows: Booking[] = [
  { id: 'L043', name: '李夏', date: day, stylist: 0, service: 0, start: 11, length: 1, extension: 0.5 },
  { id: 'L044', name: '阿久', date: day, stylist: 0, service: 1, start: 14, length: 2 },
]
test('延長服務保留額外半小時，換日、改期和請假各自判斷', () => {
  expect(slotsFor(day, person, rows, 1)).toEqual([12.5, 13, 16])
  expect(slotsFor(day, person, rows, 1.5)).toEqual([12.5])
  expect(slotsFor(day, person, rows, 2)).toEqual([])
  expect(slotsFor(day, person, rows, 2, 'L043')).toEqual([11, 11.5, 12])
  expect(slotsFor(day, { ...person, off: [day] }, rows, 1)).toEqual([])
  expect(slotsFor(day, { ...person, active: false }, rows, 1)).toEqual([])
  expect(slotsFor(next(day, 1), person, rows, 6)).toEqual([11])
  expect(slotsFor(next(day, -1), person, rows, 1)).toEqual([])
  expect(slotsFor('2027-02-31', person, rows, 1)).toEqual([])
})
test('無效服務時間無法預約，取消與未到店才釋出時段', () => {
  for (const length of [-1, 0.25, NaN, 0, 7]) expect(slotsFor(day, person, rows, length)).toEqual([])
  for (const status of ['未到店', '已取消'] as const) {
    expect(
      slotsFor(
        day,
        person,
        rows.map((b) => ({ ...b, status })),
        6,
      ),
    ).toEqual([11])
  }
  expect(
    slotsFor(
      day,
      person,
      rows.map((b) => ({ ...b, status: '已到店' })),
      6,
    ),
  ).toEqual([])
})
