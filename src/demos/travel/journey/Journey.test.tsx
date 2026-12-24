import { afterEach, expect, test } from 'vitest'
import { fireEvent, cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Journey, { storageKey } from './Journey'
const open = (path = '/demos/travel/journey') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Journey />
    </MemoryRouter>,
  )
const click = (label: string | RegExp) =>
  fireEvent.click(screen.getByText(label, { selector: 'button' }))
const confirm = (name: string) =>
  fireEvent.click(within(screen.getByRole('dialog')).getByText(name, { selector: 'button' }))
const label = (name: string) => fireEvent.click(screen.getByLabelText(name))
const input = (field: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(field), { target: { value } })
afterEach(() => {
  cleanup()
  sessionStorage.removeItem(storageKey)
})
test('跨日更動與復原保留原本動線，預估時間會標記閉館', () => {
  open()
  label('調整 北門驛')
  input('日期', '1')
  input('位置', '1')
  confirm('儲存這一站')
  expect(document.querySelectorAll('.jc-row')).toHaveLength(5)
  label('復原上一步')
  expect(document.querySelectorAll('.jc-row')).toHaveLength(4)
  fireEvent.click(screen.getByText('DAY 01'))
  click(/09:00 出發/)
  input('車站出發', '885')
  confirm('套用時間與交通')
  expect(document.querySelector('.jc-warning')?.textContent).toContain('開放至')
  click(/改成 .*從車站出發/)
  expect(document.querySelector('.jc-warning')).toBeNull()
})
test('走過第一站後下雨，保持進度至隔次開啟與分享，使用者可選擇保留自己的行程', () => {
  const app = open()
  click('出發手冊')
  click('完成這站')
  click('雨天備案')
  confirm('套用雨備')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('北門驛候車室')
  click('旅費與分享')
  const url = screen.getByLabelText('分享網址') as HTMLInputElement
  const route = '/?' + url.value.split('?')[1]
  app.unmount()
  const restored = open('/?view=walk')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('北門驛候車室')
  restored.unmount()
  sessionStorage.clear()
  open(route)
  expect(screen.getByText('分享的嘉義路書')).toBeTruthy()
  expect(sessionStorage.getItem(storageKey)).toBeNull()
  click('使用這份路書')
  confirm('確認取代')
  click('出發手冊')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('北門驛候車室')
})
test('照原路返回時存檔損毀可重設，分享網址不完整不覆蓋進度', () => {
  sessionStorage.setItem(storageKey, 'broken')
  open('/?book=%%%')
  expect(screen.getByText('分享的路書無法開啟')).toBeTruthy()
  click('開啟原行程')
  label('重設行程')
  confirm('確認重設')
  expect(sessionStorage.getItem(storageKey)).not.toBe('broken')
})

test('手機可把暫緩的地點移到備選，指定日期和位置放回', () => {
  open()
  label('調整 林森路火雞肉飯')
  input('此站花費（元）', '260')
  confirm('先不去，移到備選')
  expect(document.querySelectorAll('.jc-row')).toHaveLength(3)
  click('備選 1')
  expect(screen.getByText(/NT\$260/)).toBeTruthy()
  input('放回日期', '1')
  input('放回位置', '1')
  confirm('放回行程')
  const rows = document.querySelectorAll('.jc-row')
  expect(rows).toHaveLength(5)
  expect(rows[1].textContent).toContain('林森路火雞肉飯')
})
