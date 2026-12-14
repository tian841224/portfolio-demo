import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { PortalPage } from './PortalPage.tsx'

afterEach(cleanup)

test('首頁列出七個展示作品，只有兩個形象網站已開放', () => {
  render(<PortalPage />, { wrapper: MemoryRouter })

  const cards = screen.getAllByRole('article')
  expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual([
    '購物網站',
    '美業形象網站',
    '產品形象網站',
    'POS 系統',
    '點餐系統',
    'AI 助理',
    '預約系統',
  ])
  for (const card of cards) {
    const opened = within(card).getByRole('heading').textContent .endsWith('形象網站')
    expect(within(card).queryByText('即將推出') === null).toBe(opened)
    expect(within(card).queryByRole('link') !== null).toBe(opened)
  }
})

test('首頁不顯示主標題與說明文字', () => {
  render(<PortalPage />, { wrapper: MemoryRouter })

  expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
  expect(screen.queryByText(/先操作看看/)).toBeNull()
  expect(screen.queryByText(/展示網站陸續開放/)).toBeNull()
})

test('滑鼠移到卡片上會放大，系統設定減少動態時不放大', () => {
  render(<PortalPage />, { wrapper: MemoryRouter })

  for (const card of screen.getAllByRole('article')) {
    expect([...card.classList].filter((name) => name.includes('scale-'))).toEqual(['motion-safe:hover:scale-105'])
    expect(card.classList.contains('motion-safe:transition')).toBe(true)
  }
})

test('卡片桌面三欄、平板兩欄、手機單欄，且寬度一致', () => {
  render(<PortalPage />, { wrapper: MemoryRouter })

  const grid = screen.getByRole('region', { name: '展示作品' })
  expect(grid.classList.contains('grid')).toBe(true)
  expect([...grid.classList].filter((name) => name.includes('grid-cols-'))).toEqual([
    'md:grid-cols-2',
    'lg:grid-cols-3',
  ])
  for (const card of screen.getAllByRole('article').slice(0, -1)) {
    expect([...card.classList].filter((name) => name.includes('col-span-'))).toEqual([])
  }
})

test('最後一列只剩一張時置中：平板兩欄與桌面三欄', () => {
  render(<PortalPage />, { wrapper: MemoryRouter })

  const centring = (card: Element) => [...card.classList].filter((name) => name.includes('col-') || name.includes('mx-auto') || name.startsWith('md:max-lg:w-'))
  const cards = screen.getAllByRole('article')
  expect(cards.slice(0, -1).flatMap(centring)).toEqual([])
  expect(centring(cards[cards.length - 1])).toEqual(['md:max-lg:col-span-2', 'md:max-lg:mx-auto', 'md:max-lg:w-[calc(50%-12px)]', 'lg:col-start-2'])
})
