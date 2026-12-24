import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import Books, { storage } from './Books'
import { draftKey } from './Bank'
import { transfers } from './accounts'
afterEach(() => {
  cleanup()
  sessionStorage.removeItem(storage)
  for (const t of transfers) sessionStorage.removeItem(draftKey + t.id)
})
const open = (url = '/') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Books />
    </MemoryRouter>,
  )
const click = (text: string | RegExp) => fireEvent.click(screen.getByText(text, { selector: 'button' }))
const accept = () => fireEvent.click(within(screen.getByRole('dialog')).getByText('確認登記'))
const change = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } })
test('自動分配後可覆寫金額，超出時提示差額，重整保留草稿，核對後才入帳', () => {
  const view = open()
  click('依到期日分配')
  expect(screen.getByLabelText('A-104 沖抵金額')).toHaveProperty('value', '63000')
  change('A-107 沖抵金額', '22000')
  expect(screen.getByRole('alert').textContent).toContain('1,000')
  expect(screen.getByText('核對沖抵')).toHaveProperty('disabled', true)
  view.unmount()
  open()
  expect(screen.getByLabelText('A-107 沖抵金額')).toHaveProperty('value', '22000')
  change('A-107 沖抵金額', '21000')
  click('核對沖抵')
  expect(sessionStorage.getItem(storage)).toBeNull()
  accept()
  expect(screen.getByText(/已全數沖抵/)).toBeTruthy()
  fireEvent.click(screen.getByText(/A-107 工程監造/))
  expect(screen.getByText('尚未收款').nextElementSibling?.textContent).toBe('NT$ 21,000')
  click('前往逾期追蹤')
  expect(screen.getByText('逾期未收合計').nextElementSibling?.textContent).toBe('NT$ 21,000')
  click('核對追蹤')
  accept()
  expect(screen.getByText(/這批款項已登記/)).toBeTruthy()
})

test('同額入款不自動認列，可以撤回後指定另一個客戶', () => {
  open('/?view=bank&ref=B-5020')
  expect(screen.getByLabelText('收款對象')).toHaveProperty('value', '')
  change('收款對象', 'CN')
  click('依到期日分配')
  click('核對沖抵')
  accept()
  click('撤回沖抵 P-103')
  change('更正原因', '配對客戶有誤')
  click('核對撤回')
  accept()
  expect(screen.getByLabelText('收款對象')).toHaveProperty('value', '')
  expect(screen.getByText(/V-104 配對客戶有誤/)).toBeTruthy()
  change('收款對象', 'YT')
  click('依到期日分配')
  expect(screen.getByLabelText('A-105 沖抵金額')).toHaveProperty('value', '52500')
})

test('新增示範請款，限制折讓額並還原示範資料', () => {
  open('/?view=claims')
  click('新增請款')
  change('未稅金額', '15000')
  click('核對請款')
  accept()
  click('登記折讓')
  change('含稅折讓額', '15751')
  expect(screen.getByText('核對折讓')).toHaveProperty('disabled', true)
  change('含稅折讓額', '750')
  change('折讓原因', '協議折價')
  click('核對折讓')
  accept()
  expect(screen.getByText('尚未收款').nextElementSibling?.textContent).toBe('NT$ 15,000')
  click('作業日誌')
  expect(screen.getByText(/A-111 協議折價/)).toBeTruthy()
  click('重設')
  click('確認重設')
  expect(sessionStorage.getItem(storage)).toBe('[]')
})

test('直接開已沖抵流水時清單顯示同一筆，異常暫存可重設', () => {
  sessionStorage.setItem(storage, '[{"op":"match","lines":[]}]')
  open('/?view=bank&ref=B-5017')
  expect(screen.getByRole('alert').textContent).toContain('已還原初始帳簿')
  expect(
    screen.getByText('遠岸陶藝', { selector: 'b' }).closest('button')?.getAttribute('aria-pressed'),
  ).toBe('true')
  click('重設')
  click('確認重設')
  expect(sessionStorage.getItem(storage)).toBe('[]')
  expect(screen.queryByRole('alert')).toBeNull()
})

test('登記前若有其他異動，必須依最新帳簿重做分配', () => {
  open()
  click('依到期日分配')
  click('核對沖抵')
  const other = JSON.stringify([{ op: 'credit', bill: 'A-107', amount: 25000, reason: '協議折價' }])
  sessionStorage.setItem(storage, other)
  accept()
  expect(screen.getByRole('alert').textContent).toContain('帳務資料已更新')
  expect(sessionStorage.getItem(storage)).toBe(other)
  click('依到期日分配')
  expect(screen.getByLabelText('A-107 沖抵金額')).toHaveProperty('value', '17000')
})
