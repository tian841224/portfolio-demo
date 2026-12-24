import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import RestaurantPage from './RestaurantPage'

const dialog = HTMLDialogElement.prototype
const original = { showModal: dialog.showModal, close: dialog.close }
const key = 'pos.restaurant.session.1'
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
    <MemoryRouter initialEntries={['/demos/pos/restaurant' + query]}>
      <RestaurantPage />
    </MemoryRouter>,
  )
const click = (name: string) => fireEvent.click(screen.getByText(name, { selector: 'button' }))
const labeled = (name: string) => fireEvent.click(screen.getByLabelText(name, { selector: 'button' }))
const dish = (name: string) => {
  const menu = within(document.querySelector<HTMLElement>('.sumi-menu')!)
  fireEvent.click(menu.getByText(name).closest('button')!)
}
const popup = () => within(document.querySelector<HTMLDialogElement>('dialog[open]')!)
const desk = () => within(screen.getByRole('complementary', { name: '目前訂單' }))
const nav = (name: string) =>
  fireEvent.click(
    within(screen.getByRole('navigation', { name: '後台功能' })).getByRole('button', { name }),
  )
const pay = () => {
  fireEvent.click(popup().getByText('信用卡', { selector: 'button' }))
  fireEvent.click(popup().getByText('確認收款', { selector: 'button' }))
}
const office = () => document.querySelector('.adm-main')!.textContent
test('開桌撤銷只重開自己的訂位，轉桌後內場仍能接續原出單', async () => {
  mount()
  labeled('A02 桌，空桌')
  click('開桌')
  click('開桌點餐')
  labeled('取消開桌')
  click('確認移除')
  expect(desk().getByText(/林以安.*已確認/)).toBeTruthy()
  labeled('A03 桌，用餐中')
  click('送出前菜')
  expect(screen.getByLabelText('取消開桌', { selector: 'button' })).toHaveProperty('disabled', true)
  click('轉桌')
  fireEvent.change(screen.getByLabelText('可用桌位'), { target: { value: 'D04' } })
  click('確認轉桌')
  await Promise.resolve()
  cleanup()
  mount('?view=kitchen&table=D04')
  expect(screen.getByRole('heading', { name: 'D04 桌' })).toBeTruthy()
  click('完成出餐')
  click('已出餐')
  click('查看桌帳')
  expect(desk().getByText(/已出餐.*× 1/)).toBeTruthy()
  click('加點餐點')
  dish('厚切鮭魚刺身')
  click('加入訂單 $320')
  click('送出前菜')
  click('廚房')
  expect(screen.getByRole('article').textContent).toContain('#A046.2')
})
test('拆帳後實收、折扣尾差、作廢發票、交班及收據對應同一筆交易', async () => {
  mount()
  labeled('A02 桌，空桌')
  click('開桌')
  click('開桌點餐')
  dish('鹽味毛豆')
  click('加入訂單 $90')
  labeled('增加鹽味毛豆')
  click('折扣')
  fireEvent.click(popup().getByRole('button', { name: /95 折/ }))
  click('分帳')
  click('全選')
  labeled('減少分帳鹽味毛豆')
  click('前往收款')
  pay()
  expect(screen.getByRole('dialog').textContent).toContain('尾差 −$1')
  expect(screen.getByRole('dialog').textContent).toContain('NT$85')
  click('完成')
  await Promise.resolve()
  cleanup()
  mount('?view=bill&table=A02')
  expect(desk().getByText('NT$86')).toBeTruthy()
  expect(screen.getByLabelText('取消開桌', { selector: 'button' })).toHaveProperty('disabled', true)
  expect(desk().getByRole('button', { name: /折扣 5%/ })).toHaveProperty('disabled', true)
  click('結帳')
  pay()
  click('完成')
  click('後台管理')
  expect(office()).toContain('$32,471')
  nav('發票與對帳')
  expect(office()).toContain('DEMO-A047-1')
  expect(office()).toContain('DEMO-A047-2')
  fireEvent.click(screen.getAllByText('作廢', { selector: 'button' })[0])
  click('確認作廢')
  nav('交班結算')
  expect(office()).toContain('$32,471')
  click('帳實相符，帶入金額')
  click('結算本班')
  click('確認結算')
  expect(office()).toContain('S001')
})
test('無效訂單不帶入現場，待確認的訂位不可直接開桌', () => {
  sessionStorage.setItem(key, '{"orders":null,"kind":"restaurant","version":1}')
  mount('?view=bill&table=A04')
  click('開桌')
  click('開桌點餐')
  expect(screen.getByRole('alert').textContent).toContain('先在訂位管理確認')
  expect(desk().getByRole('button', { name: '開桌' })).toBeTruthy()
})
