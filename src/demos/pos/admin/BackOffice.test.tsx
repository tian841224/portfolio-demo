import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest'
import RestaurantPage from '../restaurant/RestaurantPage.tsx'
import RetailPage from '../retail/RetailPage.tsx'
import SalonPage from '../salon/SalonPage.tsx'
import { toCsv } from './csv.ts'

const dialog = HTMLDialogElement.prototype
const original = { showModal: dialog.showModal, close: dialog.close }
beforeAll(() => {
  dialog.showModal = function () { this.open = true }
  dialog.close = function () { this.open = false }
})
afterAll(() => { Object.assign(dialog, original) })
afterEach(() => { cleanup(); vi.restoreAllMocks() })

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const nav = (name: string) => fireEvent.click(within(screen.getByRole('navigation', { name: '後台功能' })).getByRole('button', { name: new RegExp(name) }))
const toast = () => document.querySelector('.adm .pos-toast')!.textContent!
const kpi = (label: string) => screen.getByText(label).parentElement!.textContent!

test('三套 POS 都有後台入口，並能回到收銀畫面保留原本的訂單', () => {
  for (const Page of [RestaurantPage, RetailPage, SalonPage]) {
    render(<MemoryRouter><Page /></MemoryRouter>)
    click('後台管理')
    expect(screen.getByRole('heading', { name: '營運總覽' })).toBeTruthy()
    expect(screen.getByRole('navigation', { name: '後台功能' })).toBeTruthy()
    click('返回收銀')
    expect(screen.queryByRole('navigation', { name: '後台功能' })).toBeNull()
    cleanup()
  }
})

test('總覽即時加入本次結帳：營業額、筆數、付款方式與熱銷品項', () => {
  render(<MemoryRouter><RestaurantPage /></MemoryRouter>)
  click('後台管理')
  expect(kpi('今日營業額')).toContain('$32,300')
  expect(kpi('結帳筆數')).toContain('41')
  click('返回收銀')
  click('A03 桌，用餐中')
  click('結帳')
  click('信用卡')
  click('確認收款')
  click('完成')
  click('後台管理')
  expect(kpi('今日營業額')).toContain('$33,260')
  expect(kpi('結帳筆數')).toContain('42')
  expect(kpi('結帳筆數')).toContain('含本次試用 1 筆')
  expect(screen.getByRole('img', { name: /現金 3[0-9.]+%，信用卡 6[0-9.]+%/ })).toBeTruthy()
})

test('進出貨：驗證數量、不能超出庫存，登錄後更新庫存與提醒', () => {
  render(<MemoryRouter><RestaurantPage /></MemoryRouter>)
  click('後台管理')
  nav('進出貨')
  expect(screen.getByText('3 項低於安全量，建議補貨。')).toBeTruthy()
  click('補貨 鮭魚清肉')
  expect(screen.getByLabelText(/數量/)).toHaveProperty('value', '7')
  fireEvent.click(screen.getByRole('button', { name: '登錄進貨' }))
  const row = screen.getByText('鮭魚清肉').closest('tr')!
  expect(row.textContent).toContain('10 kg')
  expect(row.textContent).toContain('充足')
  expect(screen.getByText('2 項低於安全量，建議補貨。')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: '出貨' }))
  fireEvent.change(screen.getByLabelText(/數量/), { target: { value: '99' } })
  fireEvent.click(screen.getByRole('button', { name: '登錄出貨' }))
  expect(screen.getByRole('alert').textContent).toContain('不能超過現有庫存 10kg')
  fireEvent.change(screen.getByLabelText(/數量/), { target: { value: '0' } })
  fireEvent.click(screen.getByRole('button', { name: '登錄出貨' }))
  expect(screen.getByRole('alert').textContent).toContain('1 以上的整數')
  fireEvent.change(screen.getByLabelText(/數量/), { target: { value: '4' } })
  fireEvent.click(screen.getByRole('button', { name: '登錄出貨' }))
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.getByText('鮭魚清肉').closest('tr')!.textContent).toContain('6 kg')
  expect(within(screen.getByRole('heading', { name: '異動紀錄' }).closest('section')!).getByText(/出貨 −4kg/)).toBeTruthy()
})

test('切換分頁後進出貨的異動仍保留，總覽的庫存提醒同步更新', () => {
  render(<MemoryRouter><SalonPage /></MemoryRouter>)
  click('後台管理')
  nav('進出貨')
  click('補貨 染髮手套')
  fireEvent.click(screen.getByRole('button', { name: '登錄進貨' }))
  nav('營運總覽')
  expect(document.querySelector('.adm-alerts')!.textContent).not.toContain('染髮手套')
  nav('進出貨')
  expect(screen.getByText('染髮手套').closest('tr')!.textContent).toContain('4 盒')
})

test('匯出 CSV：預覽內容與下載檔名，無資料時不可下載', () => {
  const create = vi.fn(() => 'blob:demo')
  Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() })
  const clicked = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  render(<MemoryRouter><RetailPage /></MemoryRouter>)
  click('後台管理')
  nav('報表')
  expect(screen.getByRole('table').textContent).toContain('11:00–12:00')
  fireEvent.click(screen.getByRole('button', { name: '下載 CSV' }))
  expect(clicked).toHaveBeenCalledOnce()
  expect(create).toHaveBeenCalledOnce()
  expect(toast()).toContain('已下載 銷售彙總-今日.csv（12 列）')

  fireEvent.change(screen.getByLabelText('報表內容'), { target: { value: 'moves' } })
  expect(screen.getByRole('button', { name: '下載 CSV' })).toHaveProperty('disabled', true)
  fireEvent.change(screen.getByLabelText('報表內容'), { target: { value: 'stock' } })
  expect(screen.getByRole('table').textContent).toContain('機能防風外套')
  expect(screen.getByRole('table').textContent).toContain('缺貨')
})

test('CSV 內容加上 BOM，逗號與引號會被跳脫', () => {
  expect(toCsv([['品項', '備註'], ['外套, 藍', '說"明"']])).toBe('﻿品項,備註\r\n"外套, 藍","說""明"""')
})

test('店務設定可調整稅別與人員角色，並顯示權限標籤', () => {
  render(<MemoryRouter><RestaurantPage /></MemoryRouter>)
  click('後台管理')
  nav('店務設定')
  expect(screen.getByRole('checkbox', { name: '服務費 10%' })).toHaveProperty('checked', true)
  const clerk = screen.getByLabelText('黃小安')
  expect(clerk.parentElement!.nextElementSibling!.textContent).toBe('收銀')
  fireEvent.change(clerk, { target: { value: '領班' } })
  expect(clerk.parentElement!.nextElementSibling!.textContent).toBe('收銀報表進出貨')
  click('儲存設定')
  expect(toast()).toContain('設定已儲存')
})
