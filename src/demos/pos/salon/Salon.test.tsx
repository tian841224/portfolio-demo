import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import { today, next } from './model'
import SalonPage from './SalonPage'
const dialog = HTMLDialogElement.prototype
const original = { showModal: dialog.showModal, close: dialog.close }
const key = 'pos.salon.session.1'
beforeAll(() => {
  dialog.showModal = function () {
    this.open = true
  }
  dialog.close = function () {
    this.open = false
  }
})
afterAll(() => Object.assign(dialog, original))
afterEach(() => {
  cleanup()
  sessionStorage.removeItem(key)
})
const mount = (query = '') =>
  render(
    <MemoryRouter initialEntries={['/demos/pos/salon' + query]}>
      <SalonPage />
    </MemoryRouter>,
  )
const btn = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => fireEvent.click(btn(name))
const input = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } })
test('網路預約與重整後櫃檯使用同一個時段，當天未到才能從服務單釋出', async () => {
  mount('?view=client')
  click(/Kai.*燙髮/)
  input('希望日期', today())
  click(/17:00.*Kai/)
  input('顧客稱呼', '徐夏')
  click('送出預約')
  expect(screen.getByText('預約完成')).toBeTruthy()
  await Promise.resolve()
  cleanup()
  mount('?view=client&booking=L035')
  expect(screen.getByText(/徐夏.*L035/)).toBeTruthy()
  click('查看櫃檯服務單')
  expect(btn(/徐夏.*Kai.*17:00/)).toHaveProperty('ariaPressed', 'true')
  click('取消預約')
  click('標記未到店')
  expect(btn(/17:00 Kai 空檔預約/)).toBeTruthy()
  click('服務紀錄')
  expect(btn(/徐夏.*L035.*未到店/)).toBeTruthy()
})
test('延長服務重新占用半小時，開始後不能修改主項或未到結案', () => {
  mount('?view=desk&booking=L024')
  click('加購服務')
  click(/護色髮膜/)
  expect(btn(/林予安.*10:30.*12:00/)).toBeTruthy()
  click('顧客到店')
  click('開始服務')
  expect(btn('取消預約')).toHaveProperty('disabled', true)
  expect(btn('修改預約')).toHaveProperty('disabled', true)
  click('移除護色髮膜')
  expect(btn(/林予安.*10:30.*11:30/)).toBeTruthy()
  click(/#L024.*履歷/)
  expect(screen.getByText(/加入服務.*護色髮膜/)).toBeTruthy()
  expect(screen.getByText(/移除加購.*護色髮膜/)).toBeTruthy()
})
test('付款後可安排回訪並回看前次紀錄，重訪舊表單不重複預約', async () => {
  mount()
  click('結帳')
  click('信用卡')
  click('確認收款')
  click('完成')
  click('服務紀錄')
  click(/陳佳穎.*L023/)
  click('預約下次回訪')
  expect(screen.getByLabelText('希望日期')).toHaveProperty('value', next(today(), 42))
  click(/10:00.*Nina/)
  click('送出預約')
  await Promise.resolve()
  cleanup()
  mount('?view=client&from=L023')
  expect(screen.getByText(/陳佳穎.*L035/)).toBeTruthy()
  click('查看櫃檯服務單')
  expect(btn(/服務當日開放結帳/)).toHaveProperty('disabled', true)
  click(/#L035.*履歷/)
  click('前次服務 #L023')
  expect(btn('查看收據')).toBeTruthy()
})
