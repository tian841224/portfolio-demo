import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import Flux from './Flux'
import { capacity, day, initial, schedule, schedules, sell, totals } from './energy'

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
  const click = (name: string|RegExp) => fireEvent.click(screen.getByRole('button', { name }))
  const slider = screen.getByRole('slider')
  fireEvent.change(slider, { target: { value: '17' } })
  expect(container.querySelector('.flux')?.getAttribute('data-phase')).toBe('dusk')
  fireEvent.change(slider, { target: { value: '2' } })
  expect(container.querySelector('.flux')?.getAttribute('data-phase')).toBe('night')
  click(/夜間/)
  click(/^太陽能.*kW/)
  click(/^關閉/)
  click('比較電費')
  expect(screen.getByText('一天增加')).toBeTruthy()
  click('重設')
  expect(slider.getAttribute('aria-valuetext')).toBe('12:00')
  expect(screen.getByRole('button', { name: /日間/ }).getAttribute('aria-pressed')).toBe('true')
  click('比較電費')
  expect(screen.getByText('與原設定相同')).toBeTruthy()
})

test('所有自訂起始時刻均充四小時，最省時段計入電池、買電與售電收入', () => {
  const report=schedules(initial)
  expect(report.plans).toHaveLength(21)
  for(const {start,cost} of report.plans){
    const hours=day(schedule(initial,start))
    expect(hours.filter(h=>h.ev>0).map(h=>h.hour)).toEqual([start,start+1,start+2,start+3])
    const total=totals(hours)
    expect(cost).toBeCloseTo(total.purchases-total.income)
    expect(total.load).toBe(totals(day(initial)).load)
  }
  expect(report.best.start).toBe(13)
  expect(report.best.cost).toBeCloseTo(Math.min(...report.plans.map(p=>p.cost)))
  expect(totals(day(initial)).cost-report.best.cost).toBeCloseTo(3.216)
})

test('一鍵改充電排程、設定最後可用時段，停用後再啟用可恢復原時間', () => {
  render(<Flux/>)
  fireEvent.click(screen.getByRole('button',{name:/一天省 3.22 元/}))
  const hour=screen.getByRole('slider')
  expect(hour.getAttribute('aria-valuetext')).toBe('13:00')
  expect(screen.getByText(/預估全日淨收入/)).toBeTruthy()
  fireEvent.change(screen.getByRole('combobox'),{target:{value:'20'}})
  expect(hour.getAttribute('aria-valuetext')).toBe('20:00')
  const toggle=screen.getByRole('switch',{name:'啟用電動車充電排程'})
  fireEvent.click(toggle)
  expect(toggle.getAttribute('aria-checked')).toBe('false')
  expect(screen.getByText(/本日暫停充電/)).toBeTruthy()
  fireEvent.click(toggle)
  expect(screen.getByRole('combobox')).toHaveProperty('value','20')
  fireEvent.click(screen.getByRole('switch',{name:'啟用冷氣'}))
  expect(screen.getByRole('button',{name:/^關閉.*使用中/}).getAttribute('aria-pressed')).toBe('true')
})
