import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import RestaurantPage from './RestaurantPage'

const dialog = HTMLDialogElement.prototype
const original = { showModal: dialog.showModal, close: dialog.close }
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
  sessionStorage.removeItem('pos.restaurant.session.1')
})
const renderPage = (view = 'reserve') =>
  render(
    <MemoryRouter initialEntries={['/demos/pos/restaurant?view=' + view]}>
      <RestaurantPage />
    </MemoryRouter>,
  )
const click = (text: string) => fireEvent.click(screen.getByText(text, { selector: 'button' }))
const host = (name: string, label: string) =>
  fireEvent.click(within(screen.getByLabelText(name)).getByText(label, { selector: 'button' }))
const reload = async (view: string) => {
  await Promise.resolve()
  cleanup()
  renderPage(view)
}
const party = () => document.querySelector('.su-ticket')?.textContent

test('線上選桌、修改至隔日、前後台共用單一訂位，取消後保留歷史', async () => {
  renderPage()
  fireEvent.click(screen.getByText('看平面選桌').closest('button')!)
  fireEvent.click(screen.getByText('C01 桌').closest('button')!)
  click('核對訂位')
  click('確認訂位')
  expect(party()).toContain('C01 桌')
  await reload('mine')
  click('修改訂位')
  click('明天')
  click('6 位')
  click('二樓包廂')
  click('18:00')
  click('核對訂位')
  click('確認修改')
  expect(screen.getAllByText('已確認')).toHaveLength(1)
  expect(party()).toContain('E01 桌')
  click('店家接待')
  click('明天')
  expect(screen.getByLabelText('18:00 沈晴').textContent).toContain('E01 桌')
  click('查看顧客端')
  click('取消訂位')
  click('確認取消')
  expect(party()).toContain('已取消')
  expect(screen.queryByText('修改訂位')).toBeNull()
})

test('一樓窗邊客滿可改坐大廳，也能候補，重新整理仍能從接待通知後報到', async () => {
  renderPage()
  click('一樓窗邊')
  expect(screen.getByText(/改訂同時段/).textContent).toContain('一樓大廳')
  click('加入候補')
  click('確認候補')
  expect(party()).toContain('候補中')
  await reload('mine')
  click('店家接待')
  host('12:30 林以安', '取消')
  host('12:30 林以安', '確認取消')
  host('12:30 沈晴', '通知候補 · A02')
  click('查看顧客端')
  expect(party()).toContain('12:40')
  click('接受候補')
  expect(party()).toContain('已確認')
  click('店家接待')
  host('12:30 沈晴', '入座開桌')
  expect(screen.getByLabelText('A02 桌，已開桌')).toBeTruthy()
  await reload('mine')
  expect(party()).toContain('已入座')
  expect(screen.queryByText('取消訂位')).toBeNull()
})
test('晚餐訂位不鎖住午餐，晚餐時間若前桌未結清，需先換桌或結清', () => {
  renderPage('bill&table=B02')
  expect(screen.getByText(/本輪可開桌/)).toBeTruthy()
  click('開桌')
  click('開桌點餐')
  click('訂位')
  host('18:30 蘇先生', '快轉至 18:30')
  click('確認快轉')
  const busy = within(screen.getByLabelText('18:30 蘇先生')).getByText('前桌未結清')
  expect(busy).toHaveProperty('disabled', true)
  host('18:30 蘇先生', '換桌')
  host('18:30 蘇先生', '確認換桌')
  host('18:30 蘇先生', '入座開桌')
  expect(screen.getByLabelText('E01 桌，已開桌')).toBeTruthy()
})

test('減少人數再跨樓層轉小桌，重整保留實際用餐人數與座席', async () => {
  renderPage()
  click('3 位')
  click('二樓包廂')
  click('核對訂位')
  click('確認訂位')
  click('店家接待')
  host('12:30 沈晴', '入座開桌')
  click('3 人')
  fireEvent.click(screen.getByLabelText('減少用餐人數'))
  click('更新人數')
  click('轉桌')
  fireEvent.change(screen.getByLabelText('可用桌位'), { target: { value: 'C04' } })
  click('確認轉桌')
  await reload('mine')
  expect(party()).toContain('C04 桌')
  expect(party()).toContain('2 位')
  expect(party()).toContain('一樓大廳')
  expect(party()).toContain('已入座')
})
