import { expect, test } from 'vitest'
import { products } from './products.ts'
import { addLines, initial, remaining, setUnits, totals, units, type Order } from './commerce.ts'

const [pot, cup] = products.hiyori

test('同商品依規格分項計算，更新、移除與售完都不影響其他規格', () => {
  const cart = setUnits(setUnits([], [], pot, 0, 1), [], pot, 1, 2)
  expect(units(cart, pot, 0)).toBe(1)
  expect(units(cart, pot, 1)).toBe(2)
  expect(setUnits(cart, [], pot, 1, 3)).toBe(cart)
  expect(setUnits(cart, [], pot, 2, 1)).toBe(cart)
  expect(setUnits(cart, [], pot, 0, 2)).toHaveLength(2)
  expect(setUnits(cart, [], pot, 0, 0)).toEqual([{ item: pot, variant: 1, qty: 2 }])
})

test('宅配免運看折扣前小計，恰好滿額、低於門檻、門市取貨與空車均依規則計算', () => {
  const lines = setUnits([], [], cup, 0, 4)
  expect(totals(lines, true, 'home')).toEqual({ subtotal: 1920, discount: 192, freight: 100, total: 1828 })
  expect(totals(lines, true, 'store').total).toBe(1728)
  const atLimit = [{ item: { ...cup, variants: [{ name: '測試款', price: 500, stock: 4 }] }, variant: 0, qty: 4 }]
  expect(totals(atLimit, true, 'home')).toEqual({ subtotal: 2000, discount: 200, freight: 0, total: 1800 })
  expect(totals([], false, 'home').total).toBe(0)
})

test('取消一筆訂單只釋放該筆的庫存', () => {
  const lines = setUnits([], [], pot, 1, 1)
  const first: Order = { id: '1', lines, checkout: initial, cost: totals(lines, false, 'home'), cancelled: false }
  const second = { ...first, id: '2' }
  expect(remaining([first, second], pot, 1)).toBe(0)
  const orders = [{ ...first, cancelled: true }, second]
  expect(remaining(orders, pot, 1)).toBe(1)
  expect(remaining(orders, pot, 0)).toBe(5)
  expect(setUnits([], orders, pot, 1, 2)).toHaveLength(0)
})

test('整組加入在任何品項超量時都不變更原購物車', () => {
  const cart = [{ item: pot, variant: 0, qty: 1 }]
  const incoming = [
    { item: cup, variant: 1, qty: 1 },
    { item: pot, variant: 0, qty: 5 },
  ]
  expect(addLines(cart, [], incoming)).toBe(cart)
  expect(cart).toEqual([{ item: pot, variant: 0, qty: 1 }])
  expect(addLines(cart, [], [incoming[0], incoming[0]])).toEqual([...cart, { item: cup, variant: 1, qty: 2 }])
})
