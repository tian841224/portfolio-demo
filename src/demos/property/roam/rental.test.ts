import { afterEach, expect, test } from 'vitest'
import {
  byId,
  cancelVisit,
  dayChoices,
  fresh,
  partOf,
  problem,
  reserve,
  restore,
  storageKey,
  terms,
  toggleListing,
  upcoming,
  type Slot,
} from './rental'
import { homes, journey, reach, transfer } from './routes'

const now = Date.parse('2027-12-31T18:30+08:00')
const c = fresh(now)
const day = dayChoices(now)[0]
const home = byId(0)!
const b = byId(4)!
afterEach(() => sessionStorage.clear())

test('通勤費按天、用電量和個別約定重算，搬入款不重算每月電費和交通費', () => {
  const trip = journey(home, 'hub', 510, 8, 180)
  expect(trip).toMatchObject({ duration: 24, leave: '8:06', commuteCost: 320, utilities: 1170, total: 18290 })
  expect(terms(home, c.origin).upfront).toBe(50400)
  const agent = terms(byId(7)!, c.origin)
  expect(agent).toMatchObject({ available: '2028-01-28', deposit: 40600, fee: 10150, upfront: 71950 })
  expect(partOf(trip, { ...c, limits: { ...c.limits, budget: 18000 } }, day)).toBe(false)
  expect(partOf(trip, { ...c, limits: { ...c.limits, upfront: 50000 } }, day)).toBe(false)
  expect(partOf(journey(b, 'hub'), { ...c, limits: { ...c.limits, within: 7 } }, day)).toBe(false)
  expect(reach('hub', 20).length).toBeGreaterThan(reach('hub', 10).length)
})

test('看屋時段避開自己與前後行程，取消釋出，改期不沿用重複時段', () => {
  const available = dayChoices(now).find((d) => !problem(c, home, { day: d, start: 600 }, now))!
  const s: Slot = { day: available, start: 600 }
  const first = reserve(c, home, s, now)
  expect(transfer(home, b)).toBeGreaterThan(30)
  expect(problem(first, b, s, now)).toBe('已有看屋')
  expect(problem(first, b, { ...s, start: 660 }, now)).toBe('移動不及')
  expect(() => reserve(first, b, s, now)).toThrow()
  expect(() => reserve(first, home, s, now, 1201)).toThrow(/原預約/)
  const free = cancelVisit(first, 1201, now)
  expect(() => cancelVisit(free, 1201, now)).toThrow()
  expect(problem(free, home, s, now)).toBe('')
  expect(upcoming(first.meetings[0], Date.parse(s.day + 'T10:00:00+08:00'))).toBe(false)
  const offline = toggleListing(first, home, now)
  expect(offline.meetings[0].status).toBe('房源下架')
  expect(() => reserve(offline, home, s, now)).toThrow(/已下架/)
  for (const h of homes) expect(transfer(h, b)).toBe(transfer(b, h))
})
test('拒絕無效儲存與預約資料', () => {
  sessionStorage.setItem(storageKey, JSON.stringify({ ...c, saved: [900] }))
  expect(restore().saved).toEqual([])
  expect(() => reserve(c, home, { day: '2027-13-02', start: 660 }, now)).toThrow()
  expect(() => reserve(c, home, { day, start: 610 }, now)).toThrow()
})
