import { afterEach, expect, test } from 'vitest'
import { book, fullAt, homes, intents, loadHistory, mortgage, standard, visitsKey } from './homes'
import { photograph } from './gallery'

afterEach(() => sessionStorage.clear())

test('兩格局各六個視角，使用十二張獨立照片', () => {
  const files = ['east', 'west'].flatMap((_, layout) =>
    Array.from({ length: 6 }, (_, i) => photograph(layout ? 'west' : 'east', i)),
  )
  expect(new Set(files).size).toBe(12)
  expect(files.every((url) => !!url)).toBe(true)
})

test('頭期款和每月本息依貸款金額計算，總額包含自備款', () => {
  const cost = mortgage(homes[0], standard)
  expect(cost.principal).toBe(10410000)
  expect(cost.down).toBe(3470000)
  const n = standard.years * 12
  const payment = (cost.total - cost.down) / n
  let remainder = cost.principal
  for (let i = 0; i < n; i++) remainder = remainder * (1 + standard.rate / 1200) - payment
  expect(Math.abs(remainder)).toBeLessThan(1)
  expect(cost.monthly).toBe(Math.round(payment))
  expect(mortgage(homes[0], { ...standard, years: 15 }).interest).toBeLessThan(cost.interest)
  expect(mortgage(homes[0], { ...standard, rate: 0 }).interest).toBe(0)
})

test('拒絕額滿、已售、非法人數與無變更預約，換戶保留原紀錄', () => {
  const days = ['明日', '後日']
  const v = { home: homes[0], day: days[0], time: '10:00' }
  const prev = book([], v, 2, intents[0], days)
  expect(prev).toHaveLength(1)
  for (const bad of [
    v,
    { ...v, home: homes[2] },
    { ...v, day: '昨日' },
    { ...v, time: fullAt(v.day, days) },
  ]) {
    expect(book(prev, bad, 2, intents[0], days)).toBe(prev)
  }
  expect(book(prev, v, 8, intents[0], days)).toBe(prev)
  const changed = book(prev, { ...v, home: homes[3] }, 1, intents[2], days)
  expect(changed.map(({ status }) => status)).toEqual(['已預約', '已改期'])
  expect(changed[1].reference).toEqual(prev[0].reference)
  expect(prev[0].status).toBe('已預約')
  sessionStorage.setItem(visitsKey, JSON.stringify(changed))
  expect(loadHistory()).toEqual(changed)
  sessionStorage.setItem(visitsKey, 'x')
  expect(loadHistory()).toEqual([])
})
