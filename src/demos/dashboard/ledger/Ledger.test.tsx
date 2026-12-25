import { fireEvent, cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeAll, afterAll, afterEach, expect, test } from 'vitest'
import Ledger from './Ledger'
import { cache } from './seed'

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
  sessionStorage.removeItem(cache)
})
const mount = (query = '') =>
  render(
    <MemoryRouter initialEntries={['/demos/dashboard/ledger' + query]}>
      <Ledger />
    </MemoryRouter>,
  )
const click = (text: string) => fireEvent.click(screen.getByText(text, { selector: 'button' }))
const confirm = (text: string) =>
  fireEvent.click(within(document.querySelector('dialog')!).getByText(text, { selector: 'button' }))
const fill = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
test('修訂複製舊報價，從草稿重整後送交，客戶簽回後在訂單看到相同報價', () => {
  mount('?view=deals&id=P250')
  click('修訂報價')
  confirm('建立修訂版')
  fireEvent.click(screen.getByLabelText('移除第 4 列'))
  fill('第 3 列 數量', '3')
  click('儲存草稿')
  expect(screen.getByText('已儲存草稿')).toBeTruthy()
  cleanup()
  mount('?view=quotes&id=P250&rev=2')
  expect(screen.getByLabelText('第 3 列 數量')).toHaveProperty('value', '3')
  click('送交客戶')
  confirm('確認送交')
  click('客戶簽回頁')
  expect(document.querySelector('.ld-mast')).toBeNull()
  expect(document.querySelector('.ld-paper')!.textContent).toContain('NT$110,775')
  click('接受並簽回')
  fireEvent.click(screen.getByRole('checkbox'))
  confirm('確認簽回')
  expect(screen.getByText('已成立訂單 SO-8403')).toBeTruthy()
  click('返回工作室')
  click('查看訂單')
  expect(document.querySelector('aside')!.textContent).toContain('Q250-02')
  expect(document.querySelector('aside')!.textContent).toContain('$110,775')
})
test('過期報價不能簽回，損壞狀態可重設，跟進結果可讀且留在商機', () => {
  sessionStorage.setItem(cache, '{"events":[{}]}')
  mount('?view=review&id=P245&rev=1')
  expect(screen.getByText(/報價已過期/)).toBeTruthy()
  expect(screen.queryByText('接受並簽回')).toBeNull()
  click('返回工作室')
  click('重設')
  confirm('確認重設')
  click('完成')
  fill('跟進結果', '客戶需要更換紙張')
  confirm('完成跟進')
  expect(screen.getByText(/客戶需要更換紙張/)).toBeTruthy()
  expect(screen.queryByText('完成')).toBeNull()
})

test('商機排序可以反向及還原，沒有安排跟進的案件固定放在最後', () => {
  mount()
  const controls = within(screen.getByRole('group', { name: '商機清單排序' }))
  const follow = controls.getByRole('button', { name: '下次跟進' })
  const amount = controls.getByRole('button', { name: '未稅金額' })
  const titles = () => Array.from(document.querySelectorAll('.ld-lead b'), (el) => el.textContent)
  const original = titles()
  const unplanned = ['台北店陳列設計', '城市誌秋季號', '桌燈說明書']
  fireEvent.click(follow)
  expect(follow.getAttribute('aria-pressed')).toBe('true')
  expect(controls.getByRole('status').textContent).toContain('由早到晚再按反向')
  expect(titles()[0]).toBe('展間導視規劃')
  expect(titles().slice(-3)).toEqual(unplanned)
  fireEvent.click(follow)
  expect(controls.getByRole('status').textContent).toContain('由晚到早再按還原')
  expect(titles()[0]).toBe('門市年度設計合約')
  expect(titles().slice(-3)).toEqual(unplanned)
  fireEvent.click(amount)
  expect(follow.getAttribute('aria-pressed')).toBe('false')
  expect(amount.getAttribute('aria-pressed')).toBe('true')
  expect(titles()[0]).toBe('沿岸藝術季識別')
  fireEvent.click(amount)
  expect(titles()[0]).toBe('桌燈說明書')
  fireEvent.click(amount)
  expect(amount.getAttribute('aria-pressed')).toBe('false')
  expect(titles()).toEqual(original)
})

test('由網址還原商機排序、篩選及選取，改排日期或切換清單仍保留篩選', () => {
  mount('?view=deals&sort=金額&reverse=1&stage=進行中&id=P249')
  const name = () => document.querySelector('.ld-opportunity h2')?.textContent
  const first = () => document.querySelector('.ld-lead b')?.textContent
  expect(first()).toBe('展間導視規劃')
  expect(name()).toBe('沿岸藝術季識別')
  click('下次跟進')
  expect(name()).toBe('沿岸藝術季識別')
  fireEvent.click(screen.getByLabelText('看板檢視'))
  fireEvent.click(screen.getByLabelText('清單檢視'))
  expect(first()).toBe('展間導視規劃')
  expect(document.querySelectorAll('.ld-lead')).toHaveLength(7)
  expect(document.querySelector('.ld-sort-note')?.textContent).toContain('由早到晚')
})
