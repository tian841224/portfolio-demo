import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import Flux from './Flux'
import {
  capacity,
  cents,
  chargeCost,
  chargeStatement,
  statement,
  chargeStart,
  day,
  ends,
  initial,
  needs,
  schedule,
  schedules,
  standard,
  totals,
  vehicle,
} from './energy'
import { advance, begin, exportRows, fresh, key, readSnapshot, report, validPrices } from './records'

afterEach(() => {
  cleanup()
  sessionStorage.removeItem(key)
})

test('出發前連續充電，所有候選時段皆可達最高電量，最省以全日淨支出決定', () => {
  for (const plug of [0, 8, 14, 23])
    for (const leave of [plug + 1, 24])
      for (const power of [1500, 3000, 6000])
        for (const from of [40, 59, 61]) {
          const s = {
            ...initial,
            vehicle: { ...vehicle, plug, leave, power, from },
            prices: { ...standard, cheap: 3.65, peak: 8.2, sell: 1.4 },
          }
          const { best, plans } = schedules(s)
          const { achievable, missing, wanted } = needs(s)
          expect(missing + achievable).toBe(wanted)
          expect(best.cost).toBeCloseTo(Math.min(...plans.map((p) => p.cost)))
          for (const { start, cost } of plans) {
            const rows = day(schedule(s, start))
            expect(rows.every((r) => !r.ev || (r.hour >= plug && r.hour < leave && r.ev <= power))).toBe(true)
            expect(totals(rows).ev).toBe(achievable)
            expect(totals(rows).cost).toBeCloseTo(cost)
          }
        }
})

test('僅剩一小時可用、最後不足一小時和已達目標時，不會灌入多餘電量', () => {
  const last = { ...initial, vehicle: { ...vehicle, plug: 23 } }
  expect(chargeStart(last)).toBe(23)
  expect(ends(last, 23)).toBe('24:00')
  expect(needs(last).missing).toBe(9000)
  const partial = { ...last, vehicle: { ...last.vehicle, from: 59 } }
  expect(ends(partial, 23)).toBe('23:12')
  expect(day(partial)[23].ev).toBe(600)
  const skip = { ...partial, vehicle: { ...partial.vehicle, from: 64 } }
  expect(chargeStart(skip)).toBe(null)
  expect(begin({ ...fresh(), settings: skip }).run).toBe(null)
})

test('備援高於最初電量時不向市電借電補滿，也不會先放電', () => {
  for (const solar of [0, 1]) {
    const series = day({ ...initial, solar, reserve: 85 })
    let level = capacity * 0.4
    for (const row of series) {
      if (level < capacity * 0.85) expect(row.battery).toBeGreaterThanOrEqual(0)
      if (row.battery > 0) expect(row.solar).toBeGreaterThanOrEqual(row.load + row.battery)
      expect(row.stored).toBeGreaterThanOrEqual(Math.min(level, capacity * 0.85))
      level = row.stored
    }
  }
  expect(validPrices({ ...standard, begin: 22, end: 22 })).toBe(false)
  expect(validPrices({ ...standard, flat: Infinity })).toBe(false)
})

test('逐時紀錄守恆，提早結束只計實際充入的電。執行中的參數與過去紀錄均不受改價影響', () => {
  const live = begin(fresh())
  expect(advance(live, 'stop')).toEqual(fresh())
  const later = advance(live, 'step')
  const future = { ...later, settings: { ...initial, prices: { ...standard, peak: 39 } } }
  const ended = advance(future, 'stop')
  const early = report(ended.history[0])
  expect(early.stopped).toBe(true)
  expect(early.amount).toBe(3000)
  expect(early.end).toBe('12:00')
  const finished = advance(future, 'finish')
  expect(report(finished.history[0]).actual).toBeCloseTo(totals(day(initial)).cost)
  for (const row of finished.history) {
    const r = report(row)
    expect(r.cost).toBeCloseTo(r.actual - r.baseline)
    for (const part of r.used) {
      expect(part.battery + part.grid + part.solar).toBe(part.ev)
      expect(Math.min(part.grid, part.battery, part.solar)).toBeGreaterThanOrEqual(0)
    }
  }
  const rows = exportRows(finished.history)
  expect(rows.map((row) => row[0])).toEqual(['編號', 'E003', 'E002', 'E001'])
  expect(rows.every((row) => row.length === rows[0].length)).toBe(true)
  expect(typeof rows[1][11]).toBe('number')
})

test('重載驗證電價、日期界線、紀錄唯一性和執行進度，無效時恢復範例', () => {
  const live = advance(begin(fresh()), 'step')
  expect(readSnapshot(JSON.stringify(live))).toEqual(live)
  for (const patch of [
    { hour: 24 },
    { device: 'wind' },
    { settings: { ...initial, prices: {} } },
    { settings: { ...initial, vehicle: { ...vehicle, leave: 0 } } },
    { history: null },
    { history: [live.history[0], live.history[0]] },
    { run: { ...live.run, steps: 4 } },
  ]) {
    expect(readSnapshot(JSON.stringify({ ...live, ...patch }))).toEqual(fresh())
  }
})

test('從充電計畫開始，重開紀錄頁後可沿用進度，改費率時先檢查範圍', () => {
  const show = (view: string) =>
    render(
      <MemoryRouter initialEntries={['/demos/dashboard/flux?view=' + view]}>
        <Flux />
      </MemoryRouter>,
    )
  const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
  const first = show('plan')
  click(/最省 13:00/)
  click('開始模擬充電')
  click('往後一小時')
  first.unmount()
  show('history')
  expect(screen.getByText(/已充 3.00 度/)).toBeTruthy()
  click('提早結束')
  expect(screen.getByText(/本次模擬 · 提早結束/)).toBeTruthy()
  click('電價與備援')
  const peak = screen.getByLabelText('尖峰買電')
  fireEvent.change(peak, { target: { value: '99' } })
  expect(screen.getByRole('button', { name: '套用設定' })).toHaveProperty('disabled', true)
  fireEvent.change(peak, { target: { value: '50.021' } })
  expect(screen.getByRole('button', { name: '套用設定' })).toHaveProperty('disabled', true)
  fireEvent.change(peak, { target: { value: '9.95' } })
  click('套用設定')
  const state = readSnapshot(sessionStorage.getItem(key))
  expect(state.settings.prices?.peak).toBe(9.95)
  expect(state.history[0].settings.prices).toBeUndefined()
})

test('隔夜用車延續午夜前的電池存量，次日重播用電與尖離峰，充電增額採整段時間的差', () => {
  const settings = schedule(
    {
      ...initial,
      vehicle: { ...vehicle, plug: 20, leave: 31, to: 70 },
      battery: 1,
      prices: { ...standard, begin: 21, end: 23 },
    },
    22,
  )
  const data = day(settings)
  expect(data).toHaveLength(48)
  expect(data[24].stored).toBe(data[23].stored + data[24].battery)
  expect(data[24].stored).not.toBe(capacity * 0.4)
  for (let h = 0; h < 24; h++) {
    expect(data[h + 24].price).toBe(data[h].price)
    expect(data[h + 24].solar).toBe(data[h].solar)
    expect(data[h + 24].home).toBe(data[h].home)
  }
  const plans = schedules(settings)
  expect(plans.plans.map((p) => p.start)).toEqual([20, 21, 22, 23, 24, 25])
  for (const p of plans.plans) {
    expect(p.cost).toBeCloseTo(totals(day(schedule(settings, p.start))).cost)
    expect(plans.best.cost).toBeLessThanOrEqual(p.cost + 1e-9)
  }
  const base = begin({ ...fresh(), settings })
  const ended = advance(base, 'finish')
  const full = report(ended.history[0])
  expect(full.used.map((r) => r.hour)).toEqual([22, 23, 24, 25, 26, 27])
  expect(full.end).toBe('翌日 04:00')
  expect(full.daily[0] + full.daily[1]).toBeCloseTo(full.actual)
  expect(full.cost).toBeCloseTo(totals(data).cost - totals(day({ ...settings, ev: 2 })).cost)
  const stopped = advance(advance(advance(advance(base, 'step'), 'step'), 'step'), 'stop')
  const early = report(stopped.history[0])
  expect(early.amount).toBe(9000)
  expect(early.end).toBe('翌日 01:00')
  const row = exportRows(stopped.history)[1]
  expect(row).toContain('翌日 01:00')
  expect(row).toContain('翌日 07:00')
  expect(readSnapshot(JSON.stringify({ ...stopped, hour: 25 })).hour).toBe(25)
})

test('隔日充不滿、出發前暫停，以及隔日只需充一部分小時', () => {
  const vehicle = { plug: 23, leave: 26, from: 20, to: 80, power: 1500 }
  const s = schedule({ ...initial, vehicle }, 23)
  expect(needs(s).missing).toBe(31500)
  expect(ends(s, 23)).toBe('翌日 02:00')
  expect(report(advance(begin({ ...fresh(), settings: s }), 'finish').history[0]).missing).toBe(31500)
  const paused = { ...s, ev: 2 }
  expect(totals(day(paused)).ev).toBe(0)
  expect(begin({ ...fresh(), settings: paused }).run).toBeNull()
  const partial = schedule({ ...s, vehicle: { ...vehicle, to: 21 } }, 25)
  expect(day(partial)[25].ev).toBe(600)
  expect(ends(partial, 25)).toBe('翌日 01:24')
})

test('從本次模擬產生的紀錄重設，舊編號不會覆蓋返回全屋的導覽', async () => {
  const saved = advance(begin(fresh()), 'finish')
  sessionStorage.setItem(key, JSON.stringify(saved))
  render(
    <MemoryRouter initialEntries={['/demos/dashboard/flux?view=history&id=3']}>
      <Flux />
    </MemoryRouter>,
  )
  expect(screen.getByText(/本次模擬 · 已達標/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: '重設' }))
  expect(await screen.findByRole('heading', { name: '全屋用電' })).toBeTruthy()
  expect(readSnapshot(sessionStorage.getItem(key))).toEqual(fresh())
})

test('跨夜尾差分配給翌日，首頁、試算、紀錄和試算表同以分相加', () => {
  const settings = schedule(
    { ...initial, vehicle: { ...vehicle, from: 42, to: 71, power: 6000, plug: 20, leave: 31 } },
    23,
  )
  const readings = day(settings)
  const record = advance(begin({ ...fresh(), settings }), 'finish').history[0]
  const raw = report(record)
  expect(raw.actual).toBeCloseTo(8.724, 6)
  expect(raw.daily[1]).toBeCloseTo(15.906, 6)
  const bill = chargeStatement(raw)
  expect(bill).toEqual({ daily: [-7.18, 15.9], actual: 8.72, baseline: -33.04, cost: 41.76 })
  expect(chargeStatement(chargeCost(settings))).toEqual(bill)
  expect(statement(readings, 0).cost).toBe(bill.daily[0])
  expect(statement(readings, 1).cost).toBe(bill.daily[1])
  expect(statement(readings).cost).toBe(bill.actual)
  const row = exportRows([record])[1]
  expect(row.slice(11, 14)).toEqual([bill.cost, bill.actual, bill.baseline])
  expect(row.slice(22, 24)).toEqual(bill.daily)
})

test('各時段以分核對買賣與淨額，無論費率高低、是否供電和是否提前結束', () => {
  for (const solar of [0, 1])
    for (const rate of [0, 0.01, 1.27, 2.4, 21.02, 50])
      for (const power of [1500, 3000, 6000]) {
        const settings = schedule(
          {
            ...initial,
            solar,
            vehicle: { ...vehicle, power, plug: 18, leave: 32 },
            prices: { ...standard, sell: rate, peak: rate * 0.5, cheap: 1.33 },
          },
          22,
        )
        for (const steps of [0, 1, 3, 12]) {
          const readings = day(settings, steps)
          const all = statement(readings),
            a = statement(readings, 0),
            b = statement(readings, 1)
          const bill = chargeStatement(chargeCost(settings, readings))
          for (const k of ['cost', 'purchases', 'income'] as const) {
            expect(cents(a[k]) + cents(b[k])).toBe(cents(all[k]))
          }
          for (const p of [all, a, b]) {
            expect(cents(p.purchases) - cents(p.income)).toBe(cents(p.cost))
            expect(Math.min(p.purchases, p.income)).toBeGreaterThanOrEqual(0)
          }
          expect(cents(bill.actual) - cents(bill.baseline)).toBe(cents(bill.cost))
          expect(bill.daily).toEqual([a.cost, b.cost])
        }
      }
})

function HistoryKeys() {
  const navigate = useNavigate()
  const { search } = useLocation()
  return (
    <>
      <button onClick={() => navigate(-1)}>上一頁</button>
      <button onClick={() => navigate(1)}>下一頁</button>
      <span data-testid="current-search">{search}</span>
    </>
  )
}

test('舊紀錄連結、篩選、上一頁和重新開啟都對準同一筆充電紀錄', () => {
  const stopped = advance(advance(begin(fresh()), 'step'), 'stop')
  sessionStorage.setItem(key, JSON.stringify(stopped))
  const open = (path: string) => render(
    <MemoryRouter initialEntries={['/demos/dashboard/flux' + path]}>
      <HistoryKeys />
      <Flux />
    </MemoryRouter>,
  )
  const result = () => screen.getByLabelText('依充電結果篩選') as HTMLSelectElement
  const details = () => document.querySelector('.fx-session h3')?.textContent
  const query = () => screen.getByTestId('current-search').textContent!
  const first = open('?view=history&id=2')
  expect(details()).toContain('E002')
  fireEvent.change(result(), { target: { value: '提早結束' } })
  expect(new URLSearchParams(query()).get('result')).toBe('提早結束')
  expect(details()).toContain('E003')
  fireEvent.click(screen.getByText('上一頁'))
  expect(details()).toContain('E002')
  expect(result().value).toBe('全部')
  fireEvent.click(screen.getByText('下一頁'))
  expect(result().value).toBe('提早結束')
  fireEvent.click(document.querySelector('.fx-list button[aria-pressed]')!)
  const path = query()
  expect(new URLSearchParams(path).get('id')).toBe('3')
  first.unmount()
  const reloaded = open(path)
  expect(result().value).toBe('提早結束')
  expect(details()).toContain('E003')
  reloaded.unmount()
  open('?view=history&id=2&result=提早結束')
  expect(details()).toContain('E002')
  expect(query()).toBe('?view=history&id=2')
})
