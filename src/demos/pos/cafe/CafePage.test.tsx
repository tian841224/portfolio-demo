import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import CafePage from './CafePage'
import { billOf, cafePortions } from '../counter'
import { line, ticket, type Receipt } from '../../../features/pos'
import { items } from './menu'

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
afterAll(() => {
  Object.assign(dialog, original)
})
afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

const visit = (search = '') =>
  render(
    <MemoryRouter
      initialEntries={[
        {
          pathname: '/demos/pos/cafe',
          search,
          state: { portalSearch: '?type=pos&q=coffee' },
        },
      ]}
    >
      <CafePage />
    </MemoryRouter>,
  )
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => fireEvent.click(button(name))
function sale() {
  click('結帳')
  click('信用卡')
  click('確認收款')
  click('完成')
  click(/^製作台/)
}

test('同一筆交易拆成獨立工作項，整站完工與部分完工狀態一致', () => {
  const t = ticket('A161', '內用', [line(items[0], 2, 1, true), line(items[3], 1, 1)])
  const receipt: Receipt = {
    ticket: t,
    paid: 420,
    time: '週三上午九點整',
    timestamp: Date.parse('2026-02-20T09:00:00Z'),
    method: '現金',
  }
  const now = Date.parse('2026-02-20T09:10:15Z')
  const ops = { prepared: {}, called: ['A161'], collected: [] }
  const first = billOf(receipt, ops, { 'A161-0-1-0': true }, cafePortions, now)
  expect(first.minutes).toBe(10)
  expect(first.called).toBe(false)
  expect(first.units.map((u) => [u.lane, u.detail, u.done])).toEqual([
    ['咖啡吧', '大杯・熱 · 換燕麥奶', false],
    ['咖啡吧', '大杯・熱 · 換燕麥奶', true],
    ['烘焙台', '常溫', false],
  ])
  const ready = billOf(
    receipt,
    { ...ops, prepared: { [first.units[0].section]: t } },
    { 'A161-1-0-0': true },
    cafePortions,
    now,
  )
  expect(ready.complete).toBe(3)
  expect(ready.called).toBe(true)
})

test('分次完成、重整復原、取餐前重做與撤回錯取均會同步看板', async () => {
  const mounted = visit()
  sale()
  expect(button('叫號 A028')).toHaveProperty('disabled', true)
  click(/^咖啡吧/)
  click(/^01 經典拿鐵/)
  await Promise.resolve()
  mounted.unmount()
  visit('?view=bar&lane=coffee')
  expect(button(/^01 經典拿鐵/).getAttribute('aria-pressed')).toBe('true')
  expect(screen.queryByRole('button', { name: /可頌/ })).toBeNull()
  click(/^04 宇治抹茶歐蕾/)
  click(/^烘焙台/)
  click(/^02 法式奶油可頌/)
  expect(button('叫號 A028')).toHaveProperty('disabled', true)
  click(/^03 法式奶油可頌/)
  click('叫號 A028')
  click('取餐看板')
  const ready = screen.getByRole('heading', { name: /請取餐/ }).parentElement!
  expect(ready.textContent).toContain('A028')
  expect(screen.getByRole('main').textContent).not.toMatch(/拿鐵|信用卡|\$|林小安/)
  click('返回製作台')
  click(/^02 法式奶油可頌/)
  expect(button('叫號 A028')).toHaveProperty('disabled', true)
  expect(screen.queryByText('確認取餐')).toBeNull()
  click(/^02 法式奶油可頌/)
  click('叫號 A028')
  click('確認取餐')
  click(/^已取餐/)
  click('撤回取餐')
  click(/^全部/)
  expect(button('叫號 A028')).toHaveProperty('disabled', false)
  expect(screen.getByRole('link', { name: '返回展示中心' }).getAttribute('href')).toBe('/?type=pos&q=coffee')
})

test('取消原因和尖峰收據分開查詢，重設會清空兩者', () => {
  visit()
  click('清空訂單')
  click('重複開單')
  click('確認移除')
  click('製作台')
  click('模擬尖峰')
  click('加入製作佇列')
  expect(screen.queryByText('模擬尖峰')).toBeNull()
  expect(screen.getAllByRole('article')).toHaveLength(3)
  click('交易紀錄')
  expect(screen.getByText(/實收 3 筆/)).toBeTruthy()
  fireEvent.change(screen.getByRole('combobox'), { target: { value: '信用卡' } })
  expect(screen.getByText(/實收 0 筆/)).toBeTruthy()
  click(/^已取消/)
  click(/^A028/)
  expect(within(screen.getByRole('dialog')).getByText(/重複開單/)).toBeTruthy()
  click('完成')
  click(/重設/)
  click('確認重設')
  click('交易紀錄')
  expect(button(/^已取消/).textContent).toBe('已取消0')
  expect(screen.getByText(/實收 0 筆/)).toBeTruthy()
})

test('清單可快速加入標準配方，進入後台再回來仍保有購物車和顯示模式', () => {
  visit('?view=missing')
  click('清單選單')
  click(/^快速加入經典拿鐵/)
  click('後台管理')
  click('返回收銀')
  expect(button('清單選單').getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByRole('button', { name: /^經典拿鐵 中杯・熱 /, description: /已選\s*2\s*件/ })).toBeTruthy()
  expect(within(screen.getByRole('complementary', { name: '目前訂單' })).getByText('NT$590')).toBeTruthy()
})

test('撤銷收銀員的製作權限後，直入工作台與重整都不能操作', async () => {
  const mounted = visit('?view=admin&tab=access')
  fireEvent.click(screen.getByLabelText('收銀員 接單與出餐'))
  fireEvent.change(screen.getByLabelText('體驗身分'), { target: { value: '張可樂' } })
  await Promise.resolve()
  mounted.unmount()
  visit('?view=bar')
  expect(screen.queryByRole('button', { name: '製作台' })).toBeNull()
  expect(screen.queryByText('模擬尖峰')).toBeNull()
  expect(button('清空訂單')).toHaveProperty('disabled', true)
  expect(button('折扣')).toHaveProperty('disabled', true)
  click(/重設/)
  click('確認重設')
  expect(button('製作台')).toBeTruthy()
})

test('異店或資料缺漏不恢復，重設不會清除其他門市的檔案', async () => {
  const key = 'pos.cafe.session.1',
    other = 'pos.kiosk.session.1'
  const sample = visit()
  click('清空訂單')
  click('確認移除')
  await Promise.resolve()
  sample.unmount()
  const data = JSON.parse(sessionStorage.getItem(key)!)
  expect(data.active).toBe('A029')
  sessionStorage.setItem(other, '其他門市')
  for (const invalid of [
    { kind: 'kiosk' },
    { version: 0 },
    { history: null },
    { products: {} },
    { orders: {} },
    { active: 'A999' },
    { orders: { A029: { ...data.orders.A029, lines: [null] } } },
  ]) {
    sessionStorage.setItem(key, JSON.stringify({ ...data, ...invalid }))
    const mounted = visit()
    expect(within(screen.getByRole('complementary', { name: '目前訂單' })).getByText('NT$460')).toBeTruthy()
    mounted.unmount()
    await Promise.resolve()
  }
  visit()
  click(/重設/)
  click('確認重設')
  await Promise.resolve()
  expect(sessionStorage.getItem(other)).toBe('其他門市')
})

test('後台完成備餐仍須叫號，吧檯取消其中一件會一併撤回後台叫號', () => {
  visit()
  sale()
  click(/^01 經典拿鐵/)
  click('後台管理')
  fireEvent.click(
    within(screen.getByRole('navigation', { name: '後台功能' })).getByRole('button', { name: '取餐叫號' }),
  )
  click('完成備餐')
  expect(button('確認取餐')).toHaveProperty('disabled', true)
  click('叫號')
  expect(button('確認取餐')).toHaveProperty('disabled', false)
  click('返回收銀')
  click(/^製作台/)
  expect(button(/^02 法式奶油可頌/).getAttribute('aria-pressed')).toBe('true')
  click(/^02 法式奶油可頌/)
  click('後台管理')
  expect(screen.queryByRole('button', { name: '確認取餐' })).toBeNull()
  click('完成備餐')
  expect(button('確認取餐')).toHaveProperty('disabled', true)
  click('叫號')
  click('確認取餐')
  click('返回收銀')
  click(/^製作台/)
  click(/^已取餐/)
  expect(button('撤回取餐')).toBeTruthy()
})
