import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { MemoryRouter } from 'react-router'
import {
  contrast,
  hex,
  load,
  pair,
  ratio,
  readable,
  sampleScale,
  storageKey,
  stylesheet,
  suggest,
  type Palette,
} from './palette'
import Hue from './Hue'
afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
const open = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Hue />
    </MemoryRouter>,
  )
const press = (label: string | RegExp) => fireEvent.click(screen.getByRole('button', { name: label }))
const progress = () => Number(screen.getByRole('progressbar').getAttribute('value'))
function approve() {
  const tip = screen.queryByRole('button', { name: /採用建議/ })
  if (tip) fireEvent.click(tip)
  press('檢查可讀性')
}
test('sRGB 對比符合黑白和臨界色碼，實際值未四捨五入', () => {
  expect(hex(0, 100, 50)).toBe('#FF0000')
  expect(contrast('#000000', '#FFFFFF')).toBe(21)
  expect(contrast('#FFFFFF', '#FFFFFF')).toBe(1)
  expect(contrast('#777777', '#FFFFFF')).toBeLessThan(4.5)
  expect(contrast('#767676', '#FFFFFF')).toBeGreaterThan(4.5)
})
test('每種主色都能只改文字明度達標，保留海報原色與背景', () => {
  for (const chapter of [0, 1, 2])
    for (const first of sampleScale(chapter))
      for (const l of [0, 10, 26, 46, 74, 90, 100]) {
        const p: Palette = { colors: [first, first], light: [l, l], layout: 'ticket' }
        const q = { ...p, light: suggest(chapter, p) }
        expect(ratio(chapter, p)).toBe(1)
        expect(q.light[0]).toBe(l)
        expect(readable(chapter, q)).toBe(true)
        expect(pair(chapter, q)).toEqual(pair(chapter, p))
      }
})
test('鍵盤換色與答錯回饋，套用版面未符合對比不可完成', () => {
  open()
  press(/互補色/)
  const poster = screen.getByRole('img', { name: /Orbit/ })
  const before = poster.innerHTML
  press('檢查配色')
  expect(screen.getByRole('alert').textContent).toContain('六格')
  fireEvent.keyDown(screen.getByLabelText('輔色 15°'), { key: 'ArrowRight' })
  expect(poster.innerHTML).not.toBe(before)
  expect(screen.getByText('目前相距 180°')).toBeTruthy()
  press('檢查配色')
  press(/15° 與 45°/)
  expect(screen.getByRole('alert').textContent).toContain('色環的另一側')
  press(/15° 與 195°/)
  press('導覽內頁')
  press('灰階預覽')
  expect(screen.getByRole('img', { name: /導覽/ }).style.filter).toBe('grayscale(1)')
  fireEvent.change(screen.getByLabelText('文字明度'), { target: { value: 100 } })
  fireEvent.change(screen.getByLabelText('背景明度'), { target: { value: 100 } })
  press('檢查可讀性')
  expect(screen.getByRole('alert').textContent).toContain('低於')
  expect(progress()).toBe(0)
  approve()
  expect(progress()).toBe(1)
  press('繼續調整')
  approve()
  expect(progress()).toBe(1)
})
test('色環頭尾相鄰，三課完成後可重設，還原獨立收藏再微調', () => {
  open()
  press(/類似色/)
  press('主色 345°')
  expect(screen.getByText('目前相距 30°')).toBeTruthy()
  press('檢查配色')
  press(/345° 與 15°/)
  approve()
  press('收藏這組配色')
  press(/繼續學習/)
  press('輔色 45°')
  press('檢查配色')
  press(/15° 與 195°/)
  approve()
  press(/繼續學習/)
  press('底色 20%')
  press('檢查配色')
  press(/明度 20%/)
  approve()
  expect(screen.getByText('三堂課全部完成')).toBeTruthy()
  expect(progress()).toBe(3)
  press('重設課程')
  press('重新開始')
  expect(progress()).toBe(0)
  cleanup()
  open('/?view=book')
  press('移除色票 1')
  press('復原')
  press('載入調整')
  expect(load().work[1].colors).toEqual([345, 15])
  const code = stylesheet(1, load().work[1])
  expect(code).toContain('--poster-secondary')
  expect(code).toContain('--ink')
  fireEvent.change(screen.getByLabelText('文字明度'), { target: { value: 56 } })
  expect(load().saves[0].palette.light).not.toEqual(load().work[1].light)
})
test('無效網址和損壞紀錄不會跳過練習', () => {
  sessionStorage.setItem(storageKey, '{}')
  open('/?view=result&lesson=1')
  expect(screen.getByText('目前相距 150°')).toBeTruthy()
  expect(progress()).toBe(0)
})
