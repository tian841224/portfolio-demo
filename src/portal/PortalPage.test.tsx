import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { PortalPage } from './PortalPage.tsx'

afterEach(cleanup)

test('首頁列出六個展示作品，且都標示即將推出', () => {
  render(<PortalPage />)

  const cards = screen.getAllByRole('article')
  expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual([
    '購物網站',
    '形象網站',
    'POS 系統',
    '點餐系統',
    'AI 助理',
    '預約系統',
  ])
  for (const card of cards) {
    expect(within(card).getByText('即將推出')).toBeTruthy()
    expect(within(card).queryByRole('link')).toBeNull()
  }
})

test('首頁不顯示主標題與說明文字', () => {
  render(<PortalPage />)

  expect(screen.queryByRole('heading', { level: 1 })).toBeNull()
  expect(screen.queryByText(/先操作看看/)).toBeNull()
  expect(screen.queryByText(/展示網站陸續開放/)).toBeNull()
})

test('滑鼠移到卡片上會放大，系統設定減少動態時不放大', () => {
  render(<PortalPage />)

  for (const card of screen.getAllByRole('article')) {
    expect([...card.classList].filter((name) => name.includes('scale-'))).toEqual(['motion-safe:hover:scale-105'])
    expect(card.classList.contains('motion-safe:transition')).toBe(true)
  }
})

test('卡片桌面三欄、平板兩欄、手機單欄，且寬度一致', () => {
  render(<PortalPage />)

  const grid = screen.getByRole('region', { name: '展示作品' })
  expect(grid.classList.contains('grid')).toBe(true)
  expect([...grid.classList].filter((name) => name.includes('grid-cols-'))).toEqual([
    'md:grid-cols-2',
    'lg:grid-cols-3',
  ])
  for (const card of screen.getAllByRole('article')) {
    expect([...card.classList].filter((name) => name.includes('col-span-'))).toEqual([])
  }
})
