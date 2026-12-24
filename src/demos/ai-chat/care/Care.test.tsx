import { afterEach, expect, test } from 'vitest'
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Care, { key } from './Care'

const open = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Care />
    </MemoryRouter>,
  )
const click = (name: string | RegExp) => fireEvent.click(screen.getByText(name, { selector: 'button' }))
const write = (name: string, text: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value: text } })
const accept = (name: string) =>
  fireEvent.click(within(screen.getByRole('dialog')).getByText(name, { selector: 'button' }))
afterEach(() => {
  cleanup()
  sessionStorage.removeItem(key)
})

test('從手冊詢問、轉交、記筆記與公開回覆，重整後顧客仍只能讀公開對話', () => {
  const app = open()
  click('保固卡')
  expect(screen.getByText('2028/04/22')).toBeTruthy()
  click('使用手冊')
  click('橘色指示燈')
  click('帶到對話中詢問')
  click('正常水位')
  click('轉接客服')
  accept('建立服務單')
  click('切換客服端回覆')
  expect(screen.getByText(/收到，請先停用/)).toBeTruthy()
  click('內部筆記')
  write('儲存筆記', '請轉北區')
  click('儲存筆記')
  expect(screen.getByText('請轉北區')).toBeTruthy()
  write('送出回覆', '方便收件嗎？')
  click('送出回覆')
  click('查看顧客端')
  expect(screen.queryByText('請轉北區')).toBeNull()
  expect(screen.getByText('方便收件嗎？')).toBeTruthy()
  app.unmount()
  open('/?view=ticket&id=YR-204')
  expect(screen.queryByText('請轉北區')).toBeNull()
  expect(screen.getByText('方便收件嗎？')).toBeTruthy()
  click('已解決，結案')
  accept('確認結案')
  fireEvent.click(screen.getByLabelText('4 顆星'))
  click('送出評分')
  expect(screen.getByText(/本次評分/)).toBeTruthy()
})

test('客服提出換貨，顧客選定時段後可取消，原回覆期限重新計算', () => {
  open('/?view=desk&id=YR-202')
  click('安排收件')
  fireEvent.click(screen.getByText('到府換貨'))
  click('送出方案')
  accept('送出方案')
  click(/切換顧客端預約/)
  click(/11\/18 10:00/)
  click('確認預約')
  accept('確認預約')
  expect(screen.getByText('更改時段')).toBeTruthy()
  click('取消預約')
  accept('取消預約')
  expect(screen.getByText(/已取消預約/)).toBeTruthy()
  expect(screen.getByText(/客服應於/)).toBeTruthy()
})

test('錯案深連不顯示其他顧客內容，損壞資料可重設', () => {
  sessionStorage.setItem(key, '[{"op":"reply","id":"YR-404"}]')
  open('/?view=ticket&id=YR-203')
  expect(screen.getByRole('alert').textContent).toContain('還原')
  expect(screen.queryByText(/希望安排下午/)).toBeNull()
  expect(screen.queryByText(/橘燈連續閃爍/)).toBeNull()
  fireEvent.click(screen.getByLabelText('重設展示資料'))
  accept('確認重設')
  expect(screen.getByText('咖啡機不出水')).toBeTruthy()
  expect(sessionStorage.getItem(key)).toBe('[]')
})

test('內部草稿與公開草稿分開保留，補問保固時仍有安全提醒', () => {
  open()
  write('送出', '機器底部滲水')
  click('送出')
  click('轉接客服')
  accept('建立服務單')
  write('送出補充', '請問還有保固嗎')
  click('送出補充')
  expect(screen.getByText('緊急 · 請保持停用')).toBeTruthy()
  click('切換客服端回覆')
  write('送出回覆', '公開草稿')
  click('內部筆記')
  expect(screen.getByLabelText('儲存筆記')).toHaveProperty('value', '')
  write('儲存筆記', '內部草稿')
  click('公開回覆')
  expect(screen.getByLabelText('送出回覆')).toHaveProperty('value', '公開草稿')
  click('內部筆記')
  expect(screen.getByLabelText('儲存筆記')).toHaveProperty('value', '內部草稿')
  click('儲存筆記')
  expect(screen.getByLabelText('送出回覆')).toHaveProperty('value', '公開草稿')
  click('查看顧客端')
  expect(screen.queryByText('內部草稿')).toBeNull()
})
