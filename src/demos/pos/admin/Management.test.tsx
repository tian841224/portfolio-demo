import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import CafePage from '../cafe/CafePage.tsx'
import KioskPage from '../kiosk/KioskPage.tsx'
import SalonPage from '../salon/SalonPage.tsx'
import { next,today } from '../salon/model.ts'

const dialog = HTMLDialogElement.prototype
const original = { showModal: dialog.showModal, close: dialog.close }
beforeAll(() => {
  dialog.showModal = function () { this.open = true }
  dialog.close = function () { this.open = false }
})
afterAll(() => { Object.assign(dialog, original) })
afterEach(() => { cleanup(); sessionStorage.removeItem('pos.salon.session.1') })
// Keep repeated queries away from the many empty schedule and product buttons.
// Composite accessible names still use role queries within the active region.
const region = () => document.querySelector<HTMLElement>('dialog[open]') ??
  document.querySelector<HTMLElement>('.adm:not([hidden]) .adm-main')
const button = (name: string | RegExp) => {
  if (name === '返回收銀') return screen.getByText(name, { selector: 'button.pos-demo-return' })
  if (name === '設計師') return within(screen.getByLabelText('櫃檯功能')).getByText(name, { selector: 'button' })
  const area = within(region() ?? document.body)
  if (typeof name === 'string') {
    const matches = area.queryAllByText(name, { selector: 'button' })
    if (matches.length === 1 && !matches[0].closest('[hidden]')) return matches[0]
  }
  return area.getByRole('button', { name })
}
const click = (name: string | RegExp) => fireEvent.click(button(name))
const input = (label: string, value: string) =>
  fireEvent.change(within(region() ?? document.body).getByLabelText(label), { target: { value } })
const nav = (name: string) =>
  fireEvent.click(within(screen.getByLabelText('後台功能')).getByLabelText(name, { selector: 'button' }))
const main=()=>document.querySelector('.adm-main')!.textContent!
const start=()=>render(<MemoryRouter initialEntries={['/demos/pos/salon']}><SalonPage/></MemoryRouter>)

test('新增設計師後可依班別預約，結帳的抽成不受未來調整影響',()=>{
  start()
  expect(within(document.querySelector<HTMLElement>('.pos-demo')!).getByRole('link',{name:'返回展示中心'}).getAttribute('href')).toBe('/?type=booking')
  click('設計師')
  click('新增設計師')
  input('設計師姓名','Mia')
  input('上班時間','13')
  input('服務抽成（%）','35')
  click('建立設計師')
  nav('員工打卡')
  expect(main()).toContain('Mia')
  click('返回收銀')
  click('新增預約')
  input('顧客稱呼','周先生')
  input('設計師','3')
  expect(screen.getByLabelText('今日空檔')).toHaveProperty('value','13')
  click('確認預約')
  expect(button(/周先生 · Mia 13:00/)).toBeTruthy()
  click('結帳')
  click('信用卡')
  click('確認收款')
  click('完成')
  click('設計師')
  input('服務抽成（%）','50')
  click('儲存變更')
  nav('業績與結算')
  expect(screen.getByText('Mia').closest('tr')!.textContent).toContain('$315')
  expect(main()).toContain('$35,900')
  input('實點現金','6251')
  expect(button('結算本班')).toHaveProperty('disabled',true)
  input('差額原因（必填）','多一元')
  click('結算本班')
  click('確認結算')
  expect(main()).toContain('第 2 班')
  expect(button('結算本班')).toHaveProperty('disabled',true)
  expect(main()).toContain('S001')
  expect(screen.getByText('Mia').closest('tr')!.textContent).toContain('$0')
})

test('排休阻擋衝突，改期與取消後釋出空檔但仍可查紀錄',()=>{
  start()
  click('設計師')
  click('加入排休')
  expect(button('儲存變更')).toHaveProperty('disabled',true)
  expect(screen.getByRole('alert').textContent).toContain('尚有預約')
  click('返回收銀')
  click('修改預約')
  input('預約日期',next(today(),1))
  click('儲存預約')
  expect(screen.getByLabelText('日程日期')).toHaveProperty('value',next(today(),1))
  expect(button(/陳佳穎 · Nina/)).toBeTruthy()
  click('取消預約')
  click('確認取消預約')
  expect(screen.queryByRole('button',{name:/陳佳穎 · Nina/})).toBeNull()
  click('後台管理')
  nav('預約管理')
  expect(main()).toContain('已取消')
  click('新增預約')
  expect(screen.getByLabelText('可預約時段')).toHaveProperty('value','10')
})

test.each([['日隅',CafePage,'經典拿鐵'],['日日堡',KioskPage,'經典起司牛肉堡']] as const)('%s 的商品、出餐、取餐與結算共用同一筆交易',(brand,Page,item)=>{
  render(<MemoryRouter><Page/></MemoryRouter>)
  click('後台管理')
  expect(document.querySelector('.adm-logo')!.textContent).toContain(brand)
  nav('商品管理')
  input(item+' 售價','200')
  click('儲存商品')
  nav('線上菜單')
  expect(main()).toContain(item)
  expect(main()).not.toContain('鰻魚飯')
  click('返回收銀')
  if(brand==='日日堡') { click(/確認訂單/);click('前往付款') }
  else {click('結帳');click('信用卡')}
  click(brand==='日日堡'?'確認付款':'確認收款')
  click('完成')
  click('後台管理')
  nav('取餐叫號')
  expect(main()).toContain(item)
  click('完成備餐')
  click('叫號')
  expect(document.querySelector('.ops-numbers')!.textContent).toContain(brand==='日日堡'?'K037':'A028')
  click('確認取餐')
  expect(screen.queryByRole('button',{name:'確認取餐'})).toBeNull()
  nav('進出貨')
  expect(main()).toContain('配方扣料')
  nav('交班結算')
  click('帳實相符，帶入金額')
  click('結算本班')
  click('確認結算')
  expect(main()).toContain('S001')
})

test('收銀員無法管理權限、收班或折扣，店長授權後實際生效',()=>{
  render(<MemoryRouter><CafePage/></MemoryRouter>)
  click('後台管理')
  nav('角色與權限')
  input('體驗身分','張可樂')
  expect(screen.queryByRole('button',{name:'交班結算'})).toBeNull()
  expect(screen.getByLabelText('收銀員 套用折扣')).toHaveProperty('disabled',true)
  click('返回收銀')
  expect(button('折扣')).toHaveProperty('disabled',true)
  click('後台管理')
  input('體驗身分','林小安')
  fireEvent.click(screen.getByLabelText('收銀員 套用折扣'))
  fireEvent.click(screen.getByLabelText('收銀員 交班結算'))
  input('體驗身分','張可樂')
  nav('交班結算')
  expect(main()).toContain('本班實收')
  click('返回收銀')
  expect(button('折扣')).toHaveProperty('disabled',false)
})

test('新服務可從櫃檯建立預約，服務時長用於預約時段',()=>{
  start()
  click('後台管理')
  nav('服務項目')
  click('新增服務')
  input('服務名稱','髮型諮詢')
  input('服務價格','700')
  input('服務時間','1.5')
  click('建立並儲存服務')
  click('返回收銀')
  click('新增預約')
  input('預約日期',next(today(),1))
  input('顧客稱呼','林先生')
  input('主要服務','9')
  click('確認預約')
  expect(button(/林先生 · Nina 10:00 – 11:30 髮型諮詢/)).toBeTruthy()
  expect(screen.getAllByText('NT$700').length).toBeGreaterThan(0)
})

test('新增咖啡商品時沿用規格並可調整上架狀態',()=>{
  render(<MemoryRouter><CafePage/></MemoryRouter>)
  click('後台管理')
  nav('商品管理')
  click('新增商品')
  input('商品名稱','黑糖拿鐵')
  input('新商品售價','145')
  click('建立並上架')
  click('返回收銀')
  click('黑糖拿鐵 $145')
  click('加入訂單 $145')
  expect(button(/編輯黑糖拿鐵/)).toBeTruthy()
  click('後台管理')
  fireEvent.click(screen.getByRole('switch',{name:'黑糖拿鐵 供應'}))
  click('儲存商品')
  click('返回收銀')
  expect(screen.queryByRole('button',{name:/^黑糖拿鐵/})).toBeNull()
  expect(button(/編輯黑糖拿鐵/)).toBeTruthy()
})
