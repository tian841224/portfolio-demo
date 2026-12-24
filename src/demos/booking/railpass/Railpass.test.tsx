import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { storageKey, type Ledger } from './booking'
import Railpass from './Railpass'
import { initialSearch, reserve, timetable } from './timetable'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

const start = (entry = '/') =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Railpass />
    </MemoryRouter>,
  )
const press = (text: string) => fireEvent.click(screen.getByText(text))
const click = (label: string) => fireEvent.click(screen.getByLabelText(label))
const change = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
const read = (): Ledger => JSON.parse(sessionStorage.getItem(storageKey)!)

test('兒童半價，依偏好配位，僅重疊區間須保留原票座位', () => {
  const search = { ...initialSearch(), children: 1, to: 3 }
  const [train] = timetable(search, [])
  expect(train.total).toBe(train.fare * 1.5)
  const legs = reserve([train], 2, '靠窗')
  expect(legs[0].seats).toEqual(['01A', '01D'])
  const tickets = [{ id: 1, search, legs, preference: '靠窗' }]
  expect(timetable({ ...search, from: 2, to: 5 }, tickets)[0].seats).not.toContain('01D')
  expect(timetable({ ...search, from: 3, to: 5 }, tickets)[0].seats).toContain('01D')
})

test('來回票檢查餘位、分程指定偏好、改成單程再退票，保留舊票款紀錄', () => {
  start()
  press('來回')
  change('全票', '3')
  expect(screen.getByText('不足').closest('button')?.disabled).toBe(true)
  expect(screen.getByText('已滿').closest('button')?.disabled).toBe(true)
  press('07:15')
  expect(screen.getByRole('heading', { name: '回程班次' })).toBeTruthy()
  press('07:35')
  fireEvent.click(screen.getByRole('button', { name: '走道' }))
  press('選擇回程座位')
  press('確認行程')
  expect(screen.getByText('模擬購票')).toHaveProperty('disabled', true)
  click('我接受分開座位')
  press('模擬購票')
  expect(screen.getAllByText(/示範票/)).toHaveLength(2)
  expect(read().history[0].ticket.legs.map((t) => t.seats)).toEqual([
    ['01B', '01C', '02B'],
    ['01A', '01B', '01C'],
  ])
  press('改票')
  press('單程')
  press('13:03')
  press('確認行程')
  expect(screen.getByText('退回 NT$ 1,500')).toBeTruthy()
  press('確認改票')
  expect(screen.getAllByText(/示範票/)).toHaveLength(1)
  press('退票')
  press('保留車票')
  expect(read().history).toHaveLength(2)
  press('退票')
  press('確認退票')
  expect(screen.getByRole('heading', { name: '已退票' })).toBeTruthy()
  expect(screen.queryByTitle(/車票碼/)).toBeNull()
  expect(read().history.map((e) => e.amount)).toEqual([-780, -1500, 2280])
  press('返回票夾')
  expect(screen.getByText('沒有即將出發的車票')).toBeTruthy()
  expect(screen.getByText('歷史紀錄')).toBeTruthy()
})

test('同日回程無可乘班次，旅客可重選去程或改搭隔日班次', () => {
  start()
  press('來回')
  const day = screen.getByLabelText<HTMLInputElement>('去程日期').value
  change('回程日期', day)
  press('18:45')
  expect(screen.getByRole('alert').textContent).toMatch(/沒有合適班次/)
  press('重選去程')
  press('07:15')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.getByText('07:35').closest('button')?.disabled).toBe(true)
  press('重選去程')
  press('18:45')
  press('查看隔日班次')
  expect(screen.getByText('07:35').closest('button')?.disabled).toBe(false)
})

test('站序選到站、對調方向、站站時刻、只看可訂與付款重試', () => {
  const app = start()
  click('到站設為青嶺')
  click('對調起迄站')
  expect(screen.getByLabelText('出發站')).toHaveProperty('value', '3')
  click('山海快 202 停靠資訊')
  const panel = within(screen.getByRole('dialog'))
  expect(panel.getByText('上車').closest('li')?.textContent).toContain('青嶺')
  expect(panel.getByText('下車').closest('li')?.textContent).toContain('港新城')
  click('關閉')
  click('只看可訂')
  expect(screen.queryByText('已滿')).toBeNull()
  press('08:22')
  click('02A 靠窗')
  expect(read().draft.legs[0].seats).toEqual(['02A'])
  click('02A 靠窗')
  expect(screen.getByText('確認行程')).toHaveProperty('disabled', true)
  click('02B 走道')
  press('確認行程')
  click('模擬付款失敗')
  press('模擬購票')
  expect(read().history).toHaveLength(0)
  press('行動支付')
  press('再次付款')
  expect(read().history[0].payment).toBe('行動支付')
  app.unmount()
  start('/?view=pass&order=3187')
  expect(screen.getByText('02B')).toBeTruthy()
  press('改票')
  press('取消改票')
  expect(read().history).toHaveLength(1)
  click('重設示範')
  press('確認重設')
  expect(read().history).toHaveLength(0)
})

test('散座班次購完即滿，退票後恢復，再次回到付款連結不會開第二次票', () => {
  const app = start()
  change('兒童半票', '1')
  press('08:30')
  expect(screen.getByText(/只剩散座/)).toBeTruthy()
  press('確認行程')
  click('我接受分開座位')
  press('模擬購票')
  press('再次查詢相同行程')
  expect(screen.getByText('08:30').closest('button')?.disabled).toBe(true)
  app.unmount()
  start('/?view=review')
  expect(screen.queryByText('模擬購票')).toBeNull()
  press('我的車票')
  press('查看車票')
  press('退票')
  press('確認退票')
  press('再次查詢相同行程')
  expect(screen.getByText('08:30').closest('button')?.disabled).toBe(false)
})
