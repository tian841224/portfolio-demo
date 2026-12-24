import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { MemoryRouter } from 'react-router'
import { makeBook, tune, retry, expose, load, storageKey, matching, targets } from './course'
import Iris from './Iris'
import { guidance, steps, advice, defocus, exposure, initial } from './optics'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
const open = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Iris />
    </MemoryRouter>,
  )
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const press = (name: string | RegExp) => fireEvent.click(button(name))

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

test('暮色場景亮度差六級，手持下限與景深雜訊目標可並存', () => {
  expect(exposure(initial, 3)).toBe(-6)
  expect(advice(3, { ...targets[3], shutter: 15 })).toMatch(/手震/)
  expect(advice(4, { ...targets[4], iso: 3200 })).toMatch(/ISO/)
  targets.forEach((target, i) => {
    expect(advice(i, target)).toBeNull()
    expect(Math.abs(exposure(target, i))).toBeLessThan(0.33)
  })
})
test('底片以每課八張分開保存，比較只接受同一場景', () => {
  let b = makeBook()
  for (const i of [0, 1, 3]) b = expose(tune(b, i, targets[i]), i)
  expect(matching(b, b.roll[0])).toEqual([])
  expect(matching(b, b.roll[1])).toEqual([b.roll[2]])
  for (let i = 0; i < 12; i++) b = expose(b, 0)
  expect(b.roll).toHaveLength(10)
  expect(b.passed).toEqual([0, 1, 3])
  const next = retry(b, 0)
  expect(next.passed).toEqual([1, 3])
  expect(next.settings[0]).toEqual(initial)
  expect(next.roll.map((x) => x.id)).toEqual([3, 2])
  expect(next.serial).toBe(b.serial)
})
test('課綱選擇、刻度、對焦、建議與重做，保留其他課程的紀錄', () => {
  sessionStorage.setItem(storageKey, JSON.stringify(expose(tune(makeBook(), 0, targets[0]), 0)))
  open()
  press(/看清屋瓦/)
  press('開始練習')
  press('對焦屋瓦')
  press('下一級感光度')
  expect(screen.getByText('ISO 200')).toBeTruthy()
  expect(button('對焦屋瓦').getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByRole('status').textContent).toMatch(/顆粒/)
  press('重做本課')
  press('保留紀錄')
  expect(load().settings[2].iso).toBe(200)
  press('重做本課')
  press('確認重做')
  expect(load().passed).toEqual([0])
  expect(button('對焦風車').getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByText('ISO 100')).toBeTruthy()
})
test('講評連到左右比片再套回機身，清除全課程須確認', () => {
  const shot = expose(tune(makeBook(), 1, targets[1]), 1)
  sessionStorage.setItem(storageKey, JSON.stringify(expose(shot, 0)))
  open('/?view=review&shot=2')
  expect(screen.getByText(/調快快門/)).toBeTruthy()
  press('相片比較')
  fireEvent.change(screen.getByLabelText('左右底片分界'), { target: { value: '85' } })
  press('交換左右')
  fireEvent.click(screen.getAllByRole('button', { name: '套回機身' })[0])
  expect(screen.getByText('F16')).toBeTruthy()
  press('清空全部進度')
  press('清空全課程')
  expect(load()).toEqual(makeBook())
})
test('不合法儲存或已移除的底片會回到底片簿，可再次進入取景器', () => {
  sessionStorage.setItem(storageKey, JSON.stringify({ ...makeBook(), passed: [15] }))
  open('/?view=review&shot=81')
  expect(screen.getByText('這裡還沒有底片。')).toBeTruthy()
  press('開始練習')
  expect(button('拍攝')).toBeTruthy()
})

test('每課全刻度 4,480 種設定依提示可抵達通過值，且沒有越界和循環', () => {
  let count = 0
  for (let i = 0; i < targets.length; i++)
    for (const aperture of steps.aperture)
      for (const shutter of steps.shutter)
        for (const iso of steps.iso)
          for (const near of [true, false]) {
            count++
            let current = { aperture, shutter, iso, near }
            for (let moves = 0; ; moves++) {
              const tip = guidance(i, current)
              if (!tip) break
              const { next } = tip
              if (
                moves > 24 ||
                !steps.aperture.includes(next.aperture) ||
                !steps.iso.includes(next.iso) ||
                !steps.shutter.includes(next.shutter)
              )
                throw Error(JSON.stringify({ i, current, tip }))
              current = next
            }
            const line = current.near === targets[i].near && Math.abs(exposure(current, i)) <= 0.33
            const goal = [
              current.shutter >= 1000,
              current.shutter <= 30,
              current.shutter >= 1000 && current.aperture >= 8,
              current.shutter >= 60 && current.aperture <= 2.8,
              current.shutter >= 60 && current.iso <= 800 && current.aperture >= 4,
            ]
            if (!line || !goal[i]) throw Error(JSON.stringify({ i, current }))
          }
  expect(count).toBe(4480)
  expect(advice(2, { near: false, aperture: 22, shutter: 2000, iso: 6400 })).toContain('F16')
  expect(advice(0, { near: true, aperture: 2, shutter: 2000, iso: 100 })).toBeNull()
  expect(advice(4, { near: false, aperture: 4, shutter: 125, iso: 800 })).toContain('1/60')
})
