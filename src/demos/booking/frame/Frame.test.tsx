import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import Frame from './Frame.tsx'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const click = (label: string) => fireEvent.click(screen.getByLabelText(label))
const press = (text: string) => fireEvent.click(screen.getByText(text))

test('全票改成優待票、開票與取消保留明細，可重設展示', () => {
  vi.stubGlobal('scrollTo', vi.fn())
  render(<Frame />)
  expect(screen.getByText('NT$ 680')).toBeTruthy()
  click('改為優待票')
  expect(screen.getByText('NT$ 640')).toBeTruthy()
  press('模擬訂票')
  expect(screen.getByText('訂票完成')).toBeTruthy()
  expect(screen.getByText('E5、E6')).toBeTruthy()
  expect(screen.getByText(/04\/17.*18:40/)).toBeTruthy()
  expect(screen.getByText('NT$ 640')).toBeTruthy()
  press('取消訂票並重新選位')
  expect(screen.getByLabelText('E 排 6 號').getAttribute('aria-pressed')).toBe('true')
  click('移除 E6')
  expect(screen.getByText('NT$ 300', { selector: 'strong' })).toBeTruthy()
  click('重設示範')
  expect(screen.getByText('NT$ 680')).toBeTruthy()
})

test('已售座位無法選取，方向鍵略過已售位，超過六張會提示', () => {
  render(<Frame />)
  expect(screen.getByLabelText('E 排 7 號，已售')).toHaveProperty('disabled', true)
  fireEvent.keyDown(screen.getByLabelText('E 排 6 號'), { key: 'ArrowRight' })
  expect(document.activeElement).toBe(screen.getByLabelText('E 排 9 號'))
  for (const n of [1, 2, 3, 4, 5]) click('A 排 ' + n + ' 號')
  expect(screen.getByText(/每筆訂單最多 6 張/)).toBeTruthy()
  expect(screen.getByText('NT$ 2,040')).toBeTruthy()
  expect(screen.getByLabelText('A 排 5 號').getAttribute('aria-pressed')).toBe('false')
})

test('切換場次清除選位與優惠，推薦連座不跨走道', () => {
  render(<Frame />)
  click('改為優待票')
  press('21:30')
  expect(screen.getByText('模擬訂票')).toHaveProperty('disabled', true)
  expect(screen.getByText('NT$ 0')).toBeTruthy()
  press('推薦雙人座')
  expect(screen.getByText('NT$ 680')).toBeTruthy()
  const [a, b] = screen.getAllByLabelText(/^移除 /).map(button => button.textContent!)
  expect(a[0]).toBe(b[0])
  expect(Number(a.slice(1))).toBeGreaterThanOrEqual(3)
  expect(Number(b.slice(1))).toBeLessThanOrEqual(8)
  expect(Number(b.slice(1)) - Number(a.slice(1))).toBe(1)
  fireEvent.change(screen.getByLabelText('放映日期'), { target: { value: '0' } })
  expect(screen.getByText('尚未選位')).toBeTruthy()
})

const fromSeat = (id: string) => {
  const camera = screen.getByLabelText('放大 ' + id[0] + ' 排 ' + id.slice(1) + ' 號 視角')
  expect(camera.querySelector('[role=img]')?.getAttribute('aria-label')).toContain(id + ' 座位')
  expect(document.querySelector('[data-preview=true]')?.getAttribute('data-seat')).toBe(id)
}

test('滑過空位可暫看視角，離開回復；方向鍵移動視角，不會誤訂座位', () => {
  render(<Frame />)
  fromSeat('E5')
  const front = screen.getByLabelText('A 排 1 號')
  fireEvent.pointerEnter(front, { pointerType: 'mouse' })
  fromSeat('A1')
  fireEvent.pointerLeave(front)
  fromSeat('E5')
  fireEvent.keyDown(screen.getByLabelText('E 排 6 號'), { key: 'ArrowRight' })
  fromSeat('E9')
  expect(screen.getByText('NT$ 680')).toBeTruthy()
  expect(screen.queryByLabelText('移除 E9')).toBeNull()
})

test('已選座位可分別試看，移除目前位置會切回其餘座位，換場次後不會殘留比較項目', () => {
  render(<Frame />)
  click('A 排 1 號')
  fromSeat('A1')
  click('預覽 E6')
  fromSeat('E6')
  expect(screen.getByText('NT$ 1,020')).toBeTruthy()
  click('移除 E6')
  fromSeat('A1')
  expect(screen.queryByLabelText('預覽 E6')).toBeNull()
  press('21:30')
  expect(screen.queryByLabelText('預覽 A1')).toBeNull()
  const current = document.querySelector('[data-preview=true]')
  expect(current).toHaveProperty('disabled',false)
  press('推薦雙人座')
  fromSeat(screen.getAllByLabelText(/^移除 /)[0].textContent!)
})
