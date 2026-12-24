import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Depot, { storage } from './Depot'
import { apply, start, type Command } from './warehouse'

const open = (url = '/') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Depot />
    </MemoryRouter>,
  )
const click = (name: string | RegExp) => fireEvent.click(screen.getByText(name, { selector: 'button' }))
function scan(code: string) {
  const button = screen.getByText('點擊模擬掃描').closest('button')!
  expect(button.textContent).toContain(code)
  fireEvent.click(button)
}
const qty = (n: number) =>
  fireEvent.change(screen.getByRole('spinbutton'), { target: { value: String(n) } })
const log = (): Command[] => JSON.parse(sessionStorage.getItem(storage) || '[]')
const current = () => log().reduce(apply, start())
afterEach(() => {
  cleanup()
  sessionStorage.removeItem(storage)
  sessionStorage.removeItem('lane.selection.1')
})

test('用鍵盤和示範標籤掃碼，短收後重整可接著上架，錯碼不扣貨', () => {
  const entry = open()
  fireEvent.click(screen.getByText(/試掃其他標籤/))
  expect(screen.getByRole('alert').textContent).toContain('請改掃商品 F110')
  const input = screen.getByLabelText('輸入條碼')
  fireEvent.change(input, { target: { value: ' f110 ' } })
  fireEvent.submit(input.closest('form')!)
  fireEvent.click(screen.getByLabelText('減少一箱'))
  click('確認收貨')
  expect(current().dock['IN-401']).toBe(5)
  entry.unmount()
  open('/?view=receive&ref=IN-401')
  click(/試掃其他標籤/)
  expect(screen.getByRole('alert').textContent).toContain('請改掃儲位 A-01')
  expect(log()).toHaveLength(1)
  scan('A-01')
  scan('F110')
  click('確認上架 A-01')
  expect(current().shelf['A-01']).toBe(4)
  scan('A-02')
  scan('F110')
  click('確認上架 A-02')
  expect(current().dock['IN-401']).toBe(0)
  expect(current().received['IN-401']).toBe(5)
  click('用現有庫存建立批次')
  click(/建立批次 · 預留/)
  expect(current().waves[0].orders).toEqual(['SO-701', 'SO-702'])
})

test('缺貨不可先預留，重新挑選一張可揀的單，掃對儲位及品號後才開放分裝', () => {
  open('/?view=pick&ref=new')
  expect(screen.getByText(/錐形濾紙 缺/)).toBeTruthy()
  expect(screen.getByText(/建立批次 · 預留/)).toHaveProperty('disabled', true)
  for (const i of [0, 1, 2]) fireEvent.click(screen.getAllByRole('checkbox')[i])
  click(/建立批次 · 預留/)
  scan('C-01')
  scan('G412')
  click('確認取貨')
  scan('D-02')
  scan('T610')
  click('確認取貨')
  click('前往分箱出貨')
  scan('BX-703')
  scan('G412')
  click('確認裝入')
  expect(screen.getByText(/未裝齊，無法封箱/)).toBeTruthy()
  scan('BX-703')
  scan('T610')
  click('確認裝入')
  scan('BX-703')
  click('確認封箱')
  scan('BX-703')
  click('確認交運出貨')
  expect(current().parcels['SO-703'].state).toBe('shipped')
})

test('初盤與帳面不符交接另一名倉員，主管需確認原因才能過帳', () => {
  open('/?view=count&ref=C-02')
  click('開始盤點 C-02')
  scan('C-02')
  scan('G412')
  qty(1)
  click('提交初盤')
  expect(screen.getByText('交接第二人複盤')).toBeTruthy()
  scan('C-02')
  scan('G412')
  qty(2)
  click('提交複盤')
  expect(screen.getByText('核准調整庫存')).toHaveProperty('disabled', true)
  fireEvent.change(screen.getByLabelText('差異原因'), { target: { value: '短少' } })
  click('核准調整庫存')
  expect(current().shelf['C-02']).toBe(4)
  fireEvent.click(within(screen.getByRole('dialog')).getByText('確認核准盤點調整'))
  expect(current().shelf['C-02']).toBe(2)
  click('庫存履歷')
  fireEvent.change(screen.getByLabelText('選擇作業單'), { target: { value: 'G412' } })
  expect(screen.getByText(/盤點調整 4 → 2/, { selector: 'span' })).toBeTruthy()
})

test('舊畫面不可覆蓋已收貨紀錄，重設需確認；無效紀錄可復原', () => {
  const entry = open()
  scan('F110')
  sessionStorage.setItem(
    storage,
    JSON.stringify([{ op: 'receive', sku: 'F110', ref: 'IN-401', qty: 1 }]),
  )
  click('確認收貨')
  expect(screen.getByRole('alert').textContent).toContain('已更新')
  expect(current().received['IN-401']).toBe(1)
  click('重設')
  click('返回')
  expect(log()).toHaveLength(1)
  entry.unmount()
  sessionStorage.setItem(storage, '[{}]')
  open()
  expect(screen.getByRole('alert').textContent).toContain('回到期初庫存')
  click('重設')
  click('確認重設示範')
  expect(log()).toHaveLength(0)
})
