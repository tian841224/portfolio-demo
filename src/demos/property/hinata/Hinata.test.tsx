import { MemoryRouter } from 'react-router'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import Hinata from './Hinata.tsx'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

const button = (name: string | RegExp) => screen.getByRole('button', { name }) as HTMLButtonElement
const press = (name: string | RegExp) => fireEvent.click(button(name))

test('點選平面圖、翻頁及放大照片保持同步，切換房型會回到客廳', () => {
  render(
    <MemoryRouter>
      <Hinata />
    </MemoryRouter>,
  )
  expect(screen.getByAltText('朝木・客廳空間示意')).toBeTruthy()
  press('書房')
  expect(screen.getByAltText('朝木・書房空間示意')).toBeTruthy()
  press('放大空間照片')
  const gallery = within(screen.getByRole('dialog'))
  fireEvent.keyDown(gallery.getByRole('button', { name: '下一個空間' }), { key: 'ArrowRight' })
  expect(gallery.getByAltText('朝木・客廳空間示意')).toBeTruthy()
  press(/關閉/)
  expect(button('客廳').getAttribute('aria-pressed')).toBe('true')
  press('餐廚')
  press(/B 型/)
  expect(screen.getByAltText('暮禾・客廳空間示意')).toBeTruthy()
  press('次臥')
  expect(screen.getByAltText('暮禾・次臥空間示意')).toBeTruthy()
})

test('篩選支援無結果與已售戶，對照另戶價格和格局再進入可售戶', () => {
  render(
    <MemoryRouter>
      <Hinata />
    </MemoryRouter>,
  )
  press('A5・5 樓，切換戶別')
  fireEvent.change(screen.getByLabelText('總價上限'), { target: { value: '1200' } })
  expect(screen.getByText('目前沒有符合條件的戶別。')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('只看可售'))
  press(/A2/)
  expect(button('已售出').disabled).toBe(true)
  press('比較戶別')
  expect(screen.getByText('B7 總價多 630 萬元')).toBeTruthy()
  fireEvent.change(screen.getByLabelText('比較戶別二'), { target: { value: 'B6' } })
  expect(screen.getByText('B6 總價多 570 萬元')).toBeTruthy()
  press('看 B6 格局')
  expect(button('B6・6 樓，切換戶別')).toBeTruthy()
  expect(button('預約看屋').disabled).toBe(false)
})

test('預約需有可用時段，可改期、保留與取消，瀏覽其他房型時仍是原預約戶別', () => {
  render(
    <MemoryRouter>
      <Hinata />
    </MemoryRouter>,
  )
  press('預約看屋')
  expect(button('確認預約').disabled).toBe(true)
  expect(button(/已額滿/).disabled).toBe(true)
  press('10:00')
  press('確認預約')
  expect(screen.getByText(/已預約 A5/)).toBeTruthy()
  press(/關閉/)
  press(/B 型/)
  press(/我的預約/)
  press('更改時間')
  expect(button('確認改期').disabled).toBe(true)
  press('15:30')
  press('確認改期')
  expect(screen.getByText(/已預約 A5/)).toBeTruthy()
  expect(screen.getByText(/15:30/)).toBeTruthy()
  press('取消預約')
  press('保留預約')
  press('取消預約')
  press('確認取消')
  expect(screen.getByText('已取消預約')).toBeTruthy()
  press('繼續看屋')
  expect(button('預約看屋').disabled).toBe(false)
})

test('指定戶別與走廊鏡位，方向鍵沿住宅動線選擇，放大後仍同步', () => {
  render(
    <MemoryRouter initialEntries={['/?unit=B6&room=hall']}>
      <Hinata />
    </MemoryRouter>,
  )
  expect(button('走廊').getAttribute('aria-pressed')).toBe('true')
  fireEvent.keyDown(window, { key: 'ArrowUp' })
  expect(screen.getByAltText('暮禾・衛浴空間示意')).toBeTruthy()
  fireEvent.keyDown(window, { key: 'ArrowDown' })
  expect(screen.getByAltText('暮禾・走廊空間示意')).toBeTruthy()
  press('放大空間照片')
  fireEvent.keyDown(window, { key: 'ArrowLeft' })
  press('關閉')
  expect(button('餐廚').getAttribute('aria-pressed')).toBe('true')
})

test('比較頁調整頭期與利率，兩戶月付款、總支出同步變動，回看時保留條件', () => {
  render(
    <MemoryRouter initialEntries={['/?view=compare&unit=B6&other=A3']}>
      <Hinata />
    </MemoryRouter>,
  )
  const costs = () => screen.getByRole('table', { name: '房貸試算金額' }).textContent
  const initial = costs()
  fireEvent.change(screen.getByLabelText('頭期款'), { target: { value: '40' } })
  const down = costs()
  expect(down).not.toBe(initial)
  fireEvent.change(screen.getByLabelText('年利率'), { target: { value: '3.5' } })
  expect(costs()).not.toBe(down)
  press('看 B6 格局')
  press('比較戶別')
  expect((screen.getByLabelText('比較戶別二') as HTMLSelectElement).value).toBe('A3')
  expect((screen.getByLabelText('年利率') as HTMLSelectElement).value).toBe('3.5')
  press('還原試算條件')
  expect(costs()).toBe(initial)
})

test('換戶預約、重載與取消後仍可查看過往異動', () => {
  const start = () =>
    render(
      <MemoryRouter>
        <Hinata />
      </MemoryRouter>,
    )
  const { unmount } = start()
  press('預約看屋')
  press('10:00')
  press('確認預約')
  press('更改時間')
  fireEvent.change(screen.getByLabelText('看屋戶別'), { target: { value: 'B7' } })
  fireEvent.change(screen.getByLabelText('看屋人數'), { target: { value: '3' } })
  press('確認改期')
  unmount()
  start()
  press('看屋紀錄')
  expect(screen.getByText(/已預約 B7/)).toBeTruthy()
  expect(screen.getByText(/已改期.*HN-A5/)).toBeTruthy()
  press('取消預約')
  press('確認取消')
  press('繼續看屋')
  press('看屋紀錄')
  expect(screen.getByText(/已取消 B7/)).toBeTruthy()
})

test('照片缺失可重試且不影響其他鏡位', () => {
  render(
    <MemoryRouter>
      <Hinata />
    </MemoryRouter>,
  )
  fireEvent.error(screen.getByAltText('朝木・客廳空間示意'))
  expect(screen.getByText(/暫時無法載入/)).toBeTruthy()
  press('重新載入')
  expect(screen.getByAltText('朝木・客廳空間示意')).toBeTruthy()
  fireEvent.error(screen.getByAltText('朝木・客廳空間示意'))
  press('走廊')
  expect(screen.getByAltText('朝木・走廊空間示意')).toBeTruthy()
})
