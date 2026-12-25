import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useLayoutEffect, useRef } from 'react'
import { Link, MemoryRouter, useLocation } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from '../App.tsx'
import { DemoBar } from '../demos/pos/Common.tsx'
import { demos } from '../demos/registry.ts'

// 只需外層的返回列，避開產品轉場和模型載入。兩款 POS 仍以實際的內建列驗證。
vi.mock('../demos/brand/SalonPage.tsx', () => ({ default: () => null }))
vi.mock('../demos/property/hinata/Hinata.tsx', () => ({ default: () => null }))

function Counter() {
  return <DemoBar register={{ show: () => {} }} />
}
vi.mock('../demos/pos/salon/SalonPage.tsx', () => ({ default: Counter }))
vi.mock('../demos/pos/restaurant/RestaurantPage.tsx', () => ({ default: Counter }))

afterEach(() => {
  cleanup()
  document.documentElement.scrollTop = 0
})

test.each([
  ['/demos/pos/salon', 'booking', '預約系統', ''],
  ['/demos/property/hinata', 'property', '房地產', ''],
  ['/demos/brand/salon', 'identity', '形象網站', ''],
  ['/demos/pos/restaurant', 'pos', 'POS 系統', '?type=pos&q=SUMI&category=pos'],
])('直達 %s 顯示作品標題，返回正確分類與原作品焦點', async (pathname, type, label, portalSearch) => {
  const demo = demos.find(entry => entry.path === pathname)!
  const original = document.title
  const entry = { pathname, state: portalSearch ? { portalSearch } : null }
  render(<MemoryRouter initialEntries={[entry]}><App /></MemoryRouter>)
  // 延遲載入畫面也有返回連結，等到作品本身掛載後才驗證。
  await waitFor(() => expect(document.title).toContain(demo.name), { timeout: 5000 })
  const link = screen.getByRole('link', { name: /返回展示中心/ })
  expect(document.title).toContain(label)
  expect(link.getAttribute('href')).toBe('/' + (portalSearch || '?type=' + type))
  fireEvent.click(link)
  await waitFor(() => expect(document.activeElement?.id).toBe('work-' + demo.id))
  expect(document.title).toBe(original)
})


function CompanionLink() {
  const { pathname, state } = useLocation()
  return pathname === '/demos/booking/stay'
    ? <Link to="/demos/dashboard/tide" state={state}>旅宿櫃檯</Link>
    : <Link to="/demos/booking/stay" state={state}>旅客直訂</Link>
}
vi.mock('../demos/booking/stay/Stay.tsx', () => ({ default: CompanionLink }))
vi.mock('../demos/dashboard/tide/Tide.tsx', () => ({ default: CompanionLink }))

test('從直訂切到櫃檯後，返回原搜尋結果並聚焦原本的直訂卡片', async () => {
  const search = '?type=booking&q=' + encodeURIComponent('旅客訂房與改期')
  render(<MemoryRouter initialEntries={['/' + search]}><App /></MemoryRouter>)
  fireEvent.click(await screen.findByRole('link', { name: /體驗 泊岸旅宿 TIDE 直訂/ }))
  fireEvent.click(await screen.findByRole('link', { name: '旅宿櫃檯' }))
  await screen.findByRole('link', { name: '旅客直訂' })
  const back = screen.getByRole('link', { name: /返回展示中心/ })
  expect(back.getAttribute('href')).toBe('/' + search)
  fireEvent.click(back)
  await waitFor(() => expect(document.activeElement?.id).toBe('work-booking-stay'))
})

function JobForm() {
  const { search, state } = useLocation()
  const field = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => {
    if (search === '?view=apply') {
      field.current?.focus()
      document.documentElement.scrollTop = 420
    }
  }, [search])
  return <>
    <input aria-label="應徵職務" ref={field} />
    <Link to="?view=week" state={state}>切換週曆</Link>
    {search === '?view=week' && <h1>本週面試</h1>}
  </>
}
vi.mock('../demos/dashboard/hire/Hire.tsx', () => ({ default: JobForm }))

test('從已捲動的目錄進場會回到頁首，作品內換查詢參數仍保留原位置', async () => {
  const search = '?type=dashboard&q=' + encodeURIComponent('合席')
  render(<MemoryRouter initialEntries={['/' + search]}><App /></MemoryRouter>)
  const card = await screen.findByRole('link', { name: /體驗 合席設計家具/ })
  document.documentElement.scrollTop = 579
  fireEvent.click(card)
  const week = await screen.findByRole('link', { name: '切換週曆' })
  expect(document.documentElement.scrollTop).toBe(0)
  document.documentElement.scrollTop = 175
  fireEvent.click(week)
  await screen.findByRole('heading', { name: '本週面試' })
  expect(document.documentElement.scrollTop).toBe(175)
  fireEvent.click(screen.getByRole('link', { name: /返回展示中心/ }))
  await waitFor(() => expect(document.activeElement?.id).toBe('work-dashboard-hire'))
})

test('直達作品的表單時，保留表單在掛載時主動設定的焦點和捲動位置', async () => {
  render(<MemoryRouter initialEntries={['/demos/dashboard/hire?view=apply']}><App /></MemoryRouter>)
  const field = await screen.findByRole('textbox', { name: '應徵職務' })
  expect(document.activeElement).toBe(field)
  expect(document.documentElement.scrollTop).toBe(420)
})
