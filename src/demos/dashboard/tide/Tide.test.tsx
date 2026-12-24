import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeAll, afterAll, expect, test, vi } from 'vitest'
import Tide from './Tide.tsx'
import { initial, overlap, price } from './desk.ts'

beforeAll(() => {
  const el = HTMLDialogElement.prototype
  el.showModal = function () { this.open = true }
  el.close = function () { this.open = false }
})
afterAll(() => {
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
})
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const change = (name: string, value: string) => fireEvent.change(screen.getByLabelText(name), { target: { value } })

test('退房當天可再訂房，入住跨越既有訂單則阻擋', () => {
  expect(overlap(initial, 301, 7, 9)).toBeUndefined()
  expect(overlap(initial, 301, 7, 13)?.from).toBe(9)
  expect(price(initial[0])).toBe(14400)
  render(<Tide />)
  click('301 房 10/07 新增訂房')
  change('退房日', '10')
  expect(screen.getByRole('alert').textContent).toContain('已有訂房')
  expect(screen.getByRole('button', {name:'確認訂房'})).toHaveProperty('disabled', true)
  change('退房日', '9')
  expect(screen.getByText('NT$ 9,600')).toBeTruthy()
  click('確認訂房')
  expect(screen.getByText(/此房尚未清潔/)).toBeTruthy()
  click('完成清掃')
  click('辦理入住')
  expect(screen.getByRole('status').textContent).toContain('方以樂 已入住')
  expect(screen.getByRole('button', {name:/301 房 方以樂 入住中/})).toBeTruthy()
})

test('同日交房需先退房再清潔，重設會還原待辦', () => {
  render(<Tide />)
  click(/201 房 楊書妤 今日抵達/)
  click('查看待退房訂單')
  click('辦理退房')
  click('房務管理')
  const cleaning = screen.getAllByRole('button', {name:'完成清掃'})
  expect(cleaning.length).toBe(2)
  fireEvent.click(cleaning[0])
  click('排房日曆')
  click(/201 房 楊書妤 今日抵達/)
  click('辦理入住')
  expect(screen.getByRole('button', {name:/201 房 楊書妤 入住中/})).toBeTruthy()
  click('重設示範')
  click('確認重設')
  expect(screen.getByRole('button', {name:/201 房 蔡依庭 入住中/})).toBeTruthy()
})

test('切換週次、取消與釋出空房，紀錄仍可搜尋', () => {
  render(<Tide />)
  click('下一週')
  click(/202 房 杜冠廷 已預訂/)
  click('取消訂房')
  click('確認取消訂房')
  expect(screen.getByRole('button',{name:'202 房 10/12 新增訂房'})).toBeTruthy()
  click('訂房紀錄')
  change('搜尋訂房','杜冠廷')
  expect(screen.getByText('已取消')).toBeTruthy()
  change('搜尋訂房','001109')
  expect(screen.getByText('沒有符合條件的訂房紀錄')).toBeTruthy()
})

test('小螢幕每次檢視三天，縮窄後顯示指定房型', () => {
  vi.stubGlobal('innerWidth',360)
  render(<Tide />)
  click('後三天')
  change('篩選房型','3')
  const schedule = within(screen.getByRole('region',{ name:'房間排程' }))
  expect(schedule.getAllByText('海景雙床房')).toHaveLength(3)
  expect(schedule.queryByText('庭院雙人房')).toBeNull()
  expect(schedule.getByRole('button',{name:/301 房 徐語彤 已預訂/})).toBeTruthy()
})
