import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest'
import { Store } from './Store.tsx'
import { products } from './products.ts'
import { stores, type Shop } from './catalog.tsx'
import { money } from './commerce.ts'

// jsdom 尚未實作 dialog 的兩個方法。
const prototype = HTMLDialogElement.prototype
beforeAll(() => {
  prototype.showModal = function () { this.open = true }
  prototype.close = function () { this.open = false }
})
afterAll(() => {
  Reflect.deleteProperty(prototype, 'showModal')
  Reflect.deleteProperty(prototype, 'close')
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const open = (shop: Shop) => render(<Store shop={shop} />, { wrapper: MemoryRouter })
const modal = () => within(screen.getByRole('dialog'))
const click = (name: string | RegExp) => fireEvent.click(modal().getByRole('button', { name }))
const view = (shop: Shop) => fireEvent.click(screen.getByRole('button', { name: '查看 ' + products[shop][0].name }))
const finish = () => act(() => vi.advanceTimersByTime(600))

test.each(Object.keys(stores) as Shop[])('%s 可選規格、辨識缺貨並完成結帳', shop => {
  vi.useFakeTimers()
  open(shop)
  view(shop)
  const item = products[shop][0]
  const variant = item.variants[1]
  expect(modal().getByRole('button', { name: /售完/ }).hasAttribute('disabled')).toBe(true)
  click(variant.name)
  click('加入購物車 · ' + money(variant.price))
  expect(modal().getByText(variant.name)).toBeTruthy()
  click('前往結帳')
  click('核對訂單')
  const total = variant.price + (variant.price < 2000 ? 100 : 0)
  click('送出模擬訂單 · ' + money(total))
  expect(modal().getByText('處理中…').hasAttribute('disabled')).toBe(true)
  finish()
  expect(modal().getByText(/模擬付款完成/)).toBeTruthy()
  expect(modal().getByText('訂單已成立')).toBeTruthy()
  click('關閉')
  expect(screen.getByLabelText('購物車，0 件')).toBeTruthy()
})

test('過期券、折扣、門市取貨與拒付重試，付款後扣庫存，取消後可再選購', () => {
  vi.useFakeTimers()
  open('hiyori')
  view('hiyori')
  click('3–4 人')
  click(/^加入購物車/)
  click('增加數量')
  expect(modal().getByText('已達庫存上限')).toBeTruthy()
  const input = modal().getByLabelText('優惠碼')
  fireEvent.change(input, { target: { value: 'OLD10' } })
  click('套用')
  expect(modal().getByRole('alert').textContent).toContain('已過期')
  fireEvent.change(input, { target: { value: ' demo10 ' } })
  click('套用')
  click('前往結帳')
  fireEvent.click(modal().getByRole('radio', { name: /門市取貨/ }))
  fireEvent.change(modal().getByLabelText('取貨門市'), { target: { value: '2' } })
  fireEvent.click(modal().getByRole('radio', { name: /測試卡/ }))
  click('核對訂單')
  expect(modal().getByText('高雄港灣店')).toBeTruthy()
  click('送出模擬訂單 · NT$2,844')
  finish()
  expect(modal().getByRole('alert').textContent).toContain('模擬付款失敗')
  fireEvent.click(modal().getByRole('radio', { name: '取貨付款' }))
  click('核對訂單')
  click('送出模擬訂單 · NT$2,844')
  finish()
  expect(modal().getByText(/HIYORI-1001.*待取貨付款/)).toBeTruthy()
  click('關閉')
  view('hiyori')
  expect(modal().getByRole('button', { name: '3–4 人 售完' }).hasAttribute('disabled')).toBe(true)
  click('關閉')
  fireEvent.click(screen.getByLabelText('我的訂單'))
  click(/HIYORI-1001/)
  click('取消訂單')
  click('確認取消')
  expect(modal().getByText('訂單已取消')).toBeTruthy()
  click('關閉')
  view('hiyori')
  click('3–4 人')
  expect(modal().getByText('可再加入 2 件')).toBeTruthy()
})

test('旅行箱換色保留尺寸並更新加入購物車的品項', () => {
  open('rove')
  view('rove')
  click('26 吋')
  click('象牙白')
  expect(modal().getByRole('button', { name: '26 吋' }).getAttribute('aria-pressed')).toBe('true')
  click('加入購物車 · NT$6,280')
  expect(modal().getByText('Transit 01・象牙白')).toBeTruthy()
  expect(modal().getByText('26 吋')).toBeTruthy()
})

test('方格可切換主打商品，清單選定的規格與價格同步至詳情和購物車', () => {
  open('grid')
  const feature = within(screen.getByRole('region', { name: '本期主打' }))
  fireEvent.click(feature.getByRole('button', { name: /個人音訊/ }))
  fireEvent.click(feature.getByRole('button', { name: /查看商品/ }))
  expect(modal().getByText('H8 無線耳罩耳機')).toBeTruthy()
  click('關閉')
  const keyboard = within(screen.getAllByRole('article')[0])
  fireEvent.change(keyboard.getByRole('combobox'), { target: { value: '1' } })
  expect(keyboard.getByText('NT$1,790')).toBeTruthy()
  view('grid')
  expect(modal().getByRole('button', { name: '段落茶軸' }).getAttribute('aria-pressed')).toBe('true')
  click('關閉')
  fireEvent.click(keyboard.getByRole('button', { name: '快速加入' }))
  expect(modal().getByText('段落茶軸')).toBeTruthy()
  expect(modal().getByText('訂單摘要')).toBeTruthy()
})

test('SHIFT 切換清單後可從尺寸直接下單，售完尺寸不能加購', () => {
  open('shift')
  fireEvent.click(screen.getByRole('button', { name: '清單陳列' }))
  expect(screen.getByLabelText('清單陳列').getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByLabelText('快速加入 賽道滾邊風衣 XL').hasAttribute('disabled')).toBe(true)
  fireEvent.click(screen.getByLabelText('快速加入 賽道滾邊風衣 M'))
  expect(modal().getByText('賽道滾邊風衣')).toBeTruthy()
  expect(modal().getByText('M')).toBeTruthy()
  click('前往結帳')
  expect(modal().getByText('DELIVERY')).toBeTruthy()
})
