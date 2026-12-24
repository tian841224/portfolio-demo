import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Orders, { key } from './Orders'
const open = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Orders />
    </MemoryRouter>,
  )
const click = (text: string | RegExp) => fireEvent.click(screen.getByText(text, { selector: 'button' }))
const accept = (text: string | RegExp) =>
  fireEvent.click(within(screen.getByRole('dialog')).getByText(text, { selector: 'button' }))
afterEach(() => {
  cleanup()
  sessionStorage.removeItem(key)
})
test('拆單後顧客與店家同步，重新整理仍可續寄', () => {
  const app = open()
  click('安排出貨')
  fireEvent.click(screen.getByLabelText('減少山徑筆記本'))
  accept('確認出貨 · 4 件')
  click('顧客追蹤頁')
  expect(screen.getByText(/包裹 1 · PK108601/)).toBeTruthy()
  click('模擬到店')
  accept('確認已到店')
  click('模擬取件')
  accept('確認已收件')
  click('申請退換貨')
  accept('送出退貨申請')
  click('回店家訂單')
  click('受理退貨')
  accept('安排收回')
  app.unmount()
  open('/?view=order&id=P-1086')
  click('模擬收回並驗收')
  accept('驗收通過')
  click('原卡退款')
  accept(/確認刷退/)
  expect(screen.getByText('部分退款')).toBeTruthy()
  click('預購到貨')
  accept('確認到貨 · 1 件')
  click('安排出貨')
  accept('確認出貨 · 2 件')
  expect(screen.getByText(/包裹 2 · PK108602/)).toBeTruthy()
})
test('顧客頁不顯示內部金流異常，店家可從同一單接手', () => {
  open('/?view=track&id=P-1082')
  expect(screen.queryByText(/刷退失敗/)).toBeNull()
  expect(screen.queryByText('重試刷退')).toBeNull()
  click('回店家訂單')
  expect(screen.getByText(/金流未回應/)).toBeTruthy()
  click('重試刷退')
  accept(/確認刷退/)
  expect(screen.queryByText('重試刷退')).toBeNull()
})
test('紀錄損毀可重設，外部更新後禁止送出舊畫面', () => {
  sessionStorage.setItem(key, '{}')
  open()
  expect(screen.getByRole('alert').textContent).toContain('損壞')
  click('安排出貨')
  sessionStorage.setItem(key, '[]')
  accept(/確認出貨/)
  expect(screen.getByRole('alert').textContent).toContain('已有異動')
  fireEvent.click(screen.getByLabelText('重設示範'))
  accept('確認重設')
  expect(sessionStorage.getItem(key)).toBe('[]')
})

test('顧客追蹤連結找不到單號時不顯示其他客人的資料', () => {
  open('/?view=track&id=P-0000')
  expect(screen.getByText('找不到這筆訂單')).toBeTruthy()
  expect(screen.queryByText(/宋宜庭|P-1086/)).toBeNull()
})
test('篩選內完成刷退不會誤入下一單，可返回全部訂單', () => {
  open('/?view=list&filter=待退款')
  click('重試刷退')
  accept(/確認刷退/)
  expect(screen.getByText(/此訂單已移出目前篩選結果/)).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('P-1082')
})

test('清除搜尋後保留狀態篩選與輸入焦點，能繼續查找單號', () => {
  open('/?view=list&filter=待退款')
  const input = screen.getByLabelText('搜尋訂單')
  fireEvent.change(input, { target: { value: '不存在' } })
  expect(screen.getByText('沒有符合的訂單')).toBeTruthy()
  const clear = screen.getByLabelText('清除搜尋')
  clear.focus()
  fireEvent.click(clear)
  expect(document.activeElement).toBe(input)
  expect(input).toHaveProperty('value', '')
  expect(screen.getByLabelText('訂單狀態')).toHaveProperty('value', '待退款')
  fireEvent.change(input, { target: { value: '１０８２' } })
  expect(within(screen.getByLabelText('訂單列表')).getByText('P-1082')).toBeTruthy()
})
