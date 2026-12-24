import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import RetailPage from './RetailPage'
const dialog = HTMLDialogElement.prototype
const original = { showModal: dialog.showModal, close: dialog.close }
const key = 'pos.retail.session.1'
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
    <MemoryRouter initialEntries={['/demos/pos/retail' + query]}>
      <RetailPage />
    </MemoryRouter>,
  )
const btn = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => fireEvent.click(btn(name))
const input = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } })
const nav = (name: string) =>
  fireEvent.click(
    within(screen.getByRole('navigation', { name: '後台功能' })).getByRole('button', {
      name: new RegExp(name),
    }),
  )
const office = () => document.querySelector('.adm-main')!.textContent
test('調貨進度可重整，點收後可售，進出貨會排除試衣保留量', async () => {
  mount('?view=stock&sku=470013')
  click('申請調貨')
  expect(btn('加入銷售單')).toHaveProperty('disabled', true)
  await Promise.resolve()
  cleanup()
  mount('?view=stock&sku=470013')
  click('確認到店點收')
  click('加入銷售單')
  expect(within(screen.getByRole('complementary')).getByText('NT$9,020')).toBeTruthy()
  click('後台管理')
  nav('進出貨')
  input('品項', '470013')
  click('出貨')
  input('數量（件）', '1')
  click('登錄出貨')
  expect(screen.getByRole('alert').textContent).toContain('已有 1件 預留')
  click('進貨')
  input('數量（件）', '2')
  click('登錄進貨')
  click('返回收銀')
  expect(btn(/L 2.*鈷藍/)).toBeTruthy()
})
test('全單作廢沖銷營收、發票與積點，售後頁重新整理仍能查看原憑證', async () => {
  mount()
  click('前往收款')
  click('信用卡')
  input('會員集點', 'M0128')
  click('確認收款')
  click('完成')
  click('交易紀錄')
  click(/#S108/)
  click('銷售作廢')
  input('處理原因', '重複結帳')
  click('核對銷售作廢')
  click('確認銷售作廢')
  expect(screen.getByText(/已退回/).textContent).toContain('$5,740')
  await Promise.resolve()
  cleanup()
  mount('?view=history&sale=R401')
  click(/原交易 #S108/)
  expect(screen.getByText('本單已無可退商品。')).toBeTruthy()
  expect(screen.getByText(/電子發票.*已作廢/)).toBeTruthy()
  click('後台管理')
  nav('交班結算')
  expect(office()).toContain('$31,600')
  nav('會員與行銷')
  expect(office()).toContain('86 點')
})
