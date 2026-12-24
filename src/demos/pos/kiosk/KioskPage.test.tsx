import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import { cost, line, ticket, totals } from '../../../features/pos'
import { formula, ingredients } from '../admin/business'
import { inventory, stationTasks } from './orders'
import { combos, items } from './menu'
import KioskPage from './KioskPage'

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
          pathname: '/demos/pos/kiosk',
          search,
          state: { portalSearch: '?type=pos&q=burger' },
        },
      ]}
    >
      <KioskPage />
    </MemoryRouter>,
  )
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => fireEvent.click(button(name))
const nav = (name: string) =>
  fireEvent.click(within(screen.getByRole('navigation', { name: '後台功能' })).getByRole('button', { name }))
const state = () => JSON.parse(sessionStorage.getItem('pos.kiosk.session.1')!)
function checkout() {
  click('確認訂單')
  click('前往付款')
  click('確認付款')
  click('完成')
}
function station() {
  click('店員操作')
  click('出餐站')
}
const recipes = formula('kiosk')

test('九種配餐都同步價差、收據、站別與扣料，既定套餐不重複扣杯', () => {
  expect(combos).toHaveLength(9)
  combos.forEach(({ side, drink }, index) => {
    for (const base of [items[0], items[12]]) {
      const isMeal = base.photo === 12
      const entry = line(base, 2, index + (isMeal ? 0 : 1), true)
      expect(cost(entry)).toBe(2 * (base.price + side.delta + drink.delta + 15 + (isMeal ? 0 : 70)))
      const t = ticket('K000', '外帶', [entry])
      const usage = ingredients(t, recipes)
      expect(usage.B06).toBe(2)
      expect(usage.B04 ?? 0).toBe(side.id === 4 ? 0.24 : 0)
      expect(usage.B07 ?? 0).toBe(side.id === 5 ? 0.24 : 0)
      expect(usage.B08 ?? 0).toBe(side.id === 6 ? 0.28 : 0)
      expect(stationTasks(entry).map((t) => t.title)).toEqual([
        base.name.replace(/套餐$/, ''),
        items[side.id].name,
        items[drink.id].name,
      ])
    }
  })
  expect(
    ingredients(ticket('K000', '內用', [line(items[4], 1, 1), line(items[8], 1, 1, true)]), recipes).B04,
  ).toBeCloseTo(0.3)
})

test('同單保留量、已收款用量及停售狀態都能制約可選配餐', () => {
  const bill = ticket('K001', '內用', [line(items[4], 25)])
  const empty = ticket('K002', '內用')
  const base = { products: items, recipes, history: [], hidden: [] }
  const cart = inventory(base, []).room(bill)
  expect(cart.limit(line(items[12])).max).toBe(0)
  expect(cart.first(items[12]).variant).toBe(3)
  expect(inventory(base, []).room(bill, bill.lines[0]).limit(line(items[12])).max).toBe(25)
  const paid = {
    ticket: bill,
    time: '12:00',
    method: '現金' as const,
    paid: totals(bill).total,
    usage: ingredients(bill, recipes),
  }
  const stock = inventory({ ...base, history: [paid], hidden: [5] }, [])
  expect(stock.room(empty).limit(line(items[12])).issue).toContain('薯條')
  expect(stock.room(empty).limit(line(items[12], 1, 3)).issue).toContain('洋蔥圈')
  expect(stock.room(empty).first(items[12]).variant).toBe(6)
  expect(
    inventory({ ...base, hidden: [4, 5, 6] }, [])
      .room(empty)
      .first(items[12]).issue,
  ).toContain('暫停供應')
})

test('感應逾時沒有入帳，原單重試後只產生一筆，重新開舊連結也看不到收據', async () => {
  const mounted = visit()
  click('外帶')
  click('確認訂單')
  click('前往付款')
  click('模擬感應失敗')
  await Promise.resolve()
  expect(state().history).toHaveLength(0)
  click('重試付款')
  expect(screen.getByRole('dialog').textContent).toContain('取餐號碼 K037')
  click('完成')
  await Promise.resolve()
  expect(state().history).toHaveLength(1)
  expect(state().history[0].ticket.service).toBe('外帶')
  mounted.unmount()
  visit('?view=ticket&id=K037')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(button('確認訂單')).toHaveProperty('disabled', true)
  expect(button('內用').getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByRole('link', { name: '返回展示中心' }).getAttribute('href')).toBe('/?type=pos&q=burger')
})

test('已加入套餐的配餐停售後可回原單更換，不必重點其他品項', () => {
  visit()
  click(/^招牌脆雞堡套餐/)
  click(/^洋蔥圈/)
  click('加入訂單 $199')
  click('後台管理')
  nav('商品管理')
  fireEvent.click(screen.getByRole('switch', { name: '黃金洋蔥圈 供應' }))
  click('儲存商品')
  click('返回收銀')
  click('確認訂單')
  expect(button('前往付款')).toHaveProperty('disabled', true)
  click(/^招牌脆雞堡套餐/)
  expect(screen.getAllByRole('button', { name: /^洋蔥圈/ })[0]).toHaveProperty('disabled', true)
  click(/^雞塊/)
  click('更新餐點 $209')
  expect(button('前往付款')).toHaveProperty('disabled', false)
  expect(screen.getByText('NT$399')).toBeTruthy()
})

test('未製作的本班退單要選原因，退款後歸還原料與點數，保留可追查紀錄', async () => {
  visit()
  checkout()
  station()
  click('整單退款')
  expect(button(/^確認退款/)).toHaveProperty('disabled', true)
  fireEvent.change(screen.getByLabelText('退單原因'), { target: { value: '重複付款' } })
  click('確認退款 $190')
  expect(screen.getByText('目前沒有待出餐的訂單')).toBeTruthy()
  click(/^退單/)
  click(/^K037/)
  expect(screen.getByRole('dialog').textContent).toContain('重複付款')
  click('完成')
  click('點餐首頁')
  click('交易紀錄')
  expect(screen.getByText('結帳後可在這裡查看收據')).toBeTruthy()
  await Promise.resolve()
  expect(state().voids).toEqual(['K037'])
  expect(state()['bun.refunds'][0].id).toBe('K037')
})

test('分站製作後鎖定退款，全部完成才可叫號，公開螢幕不透露餐點或付款資訊', () => {
  visit()
  checkout()
  station()
  expect(button('叫號 K037')).toHaveProperty('disabled', true)
  click(/經典起司牛肉堡/)
  expect(button('整單退款')).toHaveProperty('disabled', true)
  click(/海鹽薯條/)
  click('叫號 K037')
  click('取餐看板')
  expect(screen.getByRole('heading', { name: /請取餐/ }).parentElement!.textContent).toContain('K037')
  expect(screen.getByRole('main').textContent).not.toMatch(/牛肉堡|190|信用卡/)
  click('出餐站')
  click('確認取餐')
  click(/^已取餐/)
  click('撤回取餐')
  click(/^待出餐/)
  expect(button('叫號 K037')).toHaveProperty('disabled', false)
})

test('空訂單或錯誤單號不能直接付款，缺少信用卡設備時保留現金找零', async () => {
  const mounted = visit('?view=payment&id=K999')
  expect(screen.queryByRole('button', { name: '確認付款' })).toBeNull()
  await Promise.resolve()
  const data = state()
  mounted.unmount()
  data.devices.刷卡機 = false
  data.devices.行動支付 = false
  sessionStorage.setItem('pos.kiosk.session.1', JSON.stringify(data))
  visit('?view=payment&id=K037')
  expect(screen.queryByRole('button', { name: '信用卡' })).toBeNull()
  expect(button('現金').getAttribute('aria-pressed')).toBe('true')
  fireEvent.change(screen.getByLabelText('投入金額'), { target: { value: '180' } })
  click('確認付款')
  expect(screen.getByRole('alert').textContent).toContain('還差 $10')
  fireEvent.change(screen.getByLabelText('投入金額'), { target: { value: '500' } })
  click('確認付款')
  expect(screen.getByRole('dialog').textContent).toContain('找零$310')
})

test('已結班的未製作訂單仍須出餐而不能從舊班次退款', () => {
  visit()
  checkout()
  click('後台管理')
  nav('交班結算')
  click('帳實相符，帶入金額')
  click('結算本班')
  click('確認結算')
  click('返回收銀')
  station()
  expect(button('整單退款')).toHaveProperty('disabled', true)
  expect(screen.getByText('這筆已經結班')).toBeTruthy()
})
