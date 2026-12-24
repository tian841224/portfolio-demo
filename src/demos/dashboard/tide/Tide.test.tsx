import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { MemoryRouter } from 'react-router'
import Tide, { sessionKey } from './Tide'
import { initial, overlap, price } from './desk'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  sessionStorage.removeItem(sessionKey)
})
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const change = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } })
const open = (url = '/') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Tide />
    </MemoryRouter>,
  )

test('退房當天可再訂房，入住跨越既有訂單則阻擋', () => {
  expect(overlap(initial, 301, 7, 9)).toBeUndefined()
  expect(overlap(initial, 301, 7, 13)?.from).toBe(9)
  expect(price(initial[0])).toBe(14400)
  open()
  click('301 房 10/07 新增訂房')
  change('退房日', '10')
  expect(screen.getByRole('alert').textContent).toContain('已有訂房')
  expect(screen.getByRole('button', { name: '確認訂房' })).toHaveProperty('disabled', true)
  change('退房日', '9')
  expect(screen.getByText('NT$ 9,600')).toBeTruthy()
  click('確認訂房')
  expect(screen.getByText(/此房尚未清潔/)).toBeTruthy()
  click('安排房務')
  click('指派清掃')
  for (const box of screen.getAllByRole('checkbox')) fireEvent.click(box)
  click('完成清掃，送交驗收')
  click('驗收通過')
  click(/返回櫃檯 ・ 方以樂/)
  click('辦理入住')
  expect(screen.getByRole('status').textContent).toContain('方以樂 已入住')
  click('排房日曆')
  expect(screen.getByRole('button', { name: /301 房 方以樂 2 晚 入住中/ })).toBeTruthy()
}, 12000)

test('同日交房需先清帳再退房，重整可接續，還原須確認', () => {
  const view = open()
  click(/201 房 楊書妤/)
  click('查看待退房訂單')
  click('前往結帳')
  click('加購服務')
  click('加入客帳')
  view.unmount()
  open('/?view=folio&stay=3101')
  expect(screen.getByRole('spinbutton')).toHaveProperty('value', '7580')
  click('確認收款')
  click('辦理退房')
  click('確認退房')
  click('安排房務')
  expect(screen.getByRole('button', { name: '指派清掃' })).toBeTruthy()
  click('重設示範')
  click('確認重設')
  expect(screen.getByRole('button', { name: /201 房 蔡依庭 4 晚 入住中/ })).toBeTruthy()
}, 12000)

test('切換週次、取消與釋出空房，紀錄仍可搜尋', () => {
  open()
  click('下一週')
  click(/202 房 杜冠廷/)
  click('取消訂房')
  click('確認取消訂房')
  click('排房日曆')
  click('下一週')
  expect(screen.getByRole('button', { name: '202 房 10/12 新增訂房' })).toBeTruthy()
  click('訂房紀錄')
  change('搜尋訂房', '杜冠廷')
  expect(screen.getAllByText('已取消').length).toBeGreaterThan(0)
  change('搜尋訂房', '001109')
  expect(screen.getByText('沒有符合條件的訂房紀錄')).toBeTruthy()
}, 12000)

test('小螢幕每次檢視三天，縮窄後顯示指定房型', () => {
  vi.stubGlobal('innerWidth', 360)
  open()
  click('後三天')
  change('篩選房型', '3')
  const schedule = within(screen.getByRole('region', { name: '房間排程' }))
  expect(schedule.getAllByText('海景雙床房', { selector: 'small' })).toHaveLength(3)
  expect(schedule.queryByText('庭院雙人房', { selector: 'small' })).toBeNull()
  expect(schedule.getByRole('button', { name: /301 房 徐語彤 3 晚 已預訂/ })).toBeTruthy()
})
