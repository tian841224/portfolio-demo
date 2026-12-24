import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import Iris from './Iris'
import { advice, defocus, exposure, initial } from './optics'

afterEach(cleanup)

test('曝光倍率與景深符合光圈、快門和 ISO 的級數', () => {
  expect(exposure(initial)).toBe(0)
  expect(exposure({ ...initial, aperture: 2.8 })).toBeCloseTo(2)
  expect(exposure({ ...initial, iso: 200 })).toBeCloseTo(1)
  expect(exposure({ ...initial, shutter: 500 })).toBeCloseTo(-1)
  expect(defocus({ ...initial, aperture: 11 }, 1080)).toBeLessThan(defocus(initial, 1080))
  expect(defocus({ ...initial, near: false }, 1080)).toBeGreaterThan(0)
})

test('三個任務允許等效曝光，同時檢查拍攝目標與失敗回饋', () => {
  expect(advice(0, initial)).toMatch(/調快快門/)
  expect(advice(0, { ...initial, shutter: 1000 })).toMatch(/曝光不足/)
  expect(advice(0, { ...initial, shutter: 1000, aperture: 2.8 })).toBeNull()
  expect(advice(0, { ...initial, shutter: 1000, iso: 400 })).toBeNull()
  expect(advice(1, { ...initial, shutter: 30 })).toMatch(/曝光過度/)
  expect(advice(1, { ...initial, shutter: 30, aperture: 16 })).toBeNull()
  const roof = { ...initial, aperture: 8, shutter: 1000, iso: 800 }
  expect(advice(2, roof)).toMatch(/屋瓦/)
  expect(advice(2, { ...roof, near: false })).toBeNull()
})

test('刻度、對焦與任務皆可操作，重來還原原始機身設定', () => {
  render(<Iris />)
  const button = (name: string | RegExp) => screen.getByRole('button', { name })
  fireEvent.click(button('對焦屋瓦'))
  fireEvent.click(button(/看清屋瓦/))
  fireEvent.click(button('下一級感光度'))
  expect(screen.getByText('ISO 200')).toBeTruthy()
  expect(button('對焦屋瓦').getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByRole('status').textContent).toMatch(/顆粒/)
  fireEvent.click(button('重來'))
  expect(button(/凝住風車/).getAttribute('aria-pressed')).toBe('true')
  expect(button('對焦風車').getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByText('ISO 100')).toBeTruthy()
})
