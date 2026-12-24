import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import Flux from './Flux'
import { capacity, day, initial, sell, totals } from './energy'

afterEach(cleanup)

test('逐時發電、購售電、充放電與全屋負載守恆，儲能不得超過額定值', () => {
  for (const battery of [0, 1, 2]) {
    const readings = day({ ...initial, battery })
    let level = .4 * capacity
    for (const r of readings) {
      expect(r.grid + r.solar).toBe(r.pump + r.home + r.ev + r.battery)
      expect(r.stored).toBe(level + r.battery)
      expect(r.stored).toBeGreaterThanOrEqual(.1 * capacity)
      expect(r.stored).toBeLessThanOrEqual(capacity)
      expect(Math.abs(r.battery)).toBeLessThanOrEqual(2000)
      if (battery === 2) expect(r.battery).toBe(0)
      if (battery === 1 && (r.hour < 16 || r.hour >= 22)) expect(r.battery).toBeGreaterThanOrEqual(0)
      level = r.stored
    }
  }
})

test('費率及充電排程影響每日電費，日夜兩種排程充入等量電力', () => {
  const base = day(initial)
  expect(base[12].grid).toBe(-720)
  expect(base[12].cost).toBeCloseTo(-.72 * sell)
  expect(base[20].price).toBe(6)
  const night = day({ ...initial, ev: 1 })
  expect(totals(night).load).toBe(totals(base).load)
  expect(totals(night).cost).toBeGreaterThan(totals(base).cost)
  expect(totals(base).load - totals(day({ ...initial, ev: 2 })).load).toBe(12000)
  const off = totals(day({ ...initial, battery: 2, solar: 1, grid: 1 }))
  expect(off.sold).toBe(0)
  expect(off.cost).toBeCloseTo(off.load * 3.6 / 1000)
})

test('以住宅模型選取設備、調整策略、查看全日變化並重設', () => {
  const { container } = render(<Flux />)
  const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
  const slider = screen.getByRole('slider')
  fireEvent.change(slider, { target: { value: '17' } })
  expect(container.querySelector('.flux')?.getAttribute('data-phase')).toBe('dusk')
  fireEvent.change(slider, { target: { value: '2' } })
  expect(container.querySelector('.flux')?.getAttribute('data-phase')).toBe('night')
  click('夜間')
  click('調整太陽能')
  click('關閉')
  click('全日比較')
  expect(screen.getByText('一天增加')).toBeTruthy()
  click('重設')
  expect(slider.getAttribute('aria-valuetext')).toBe('12:00')
  expect(screen.getByRole('button', { name: '日間' }).getAttribute('aria-pressed')).toBe('true')
  click('全日比較')
  expect(screen.getByText('與原設定相同')).toBeTruthy()
})
