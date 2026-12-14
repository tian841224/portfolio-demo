import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { PortalPage } from './PortalPage.tsx'

afterEach(cleanup)

test('首頁列出五個展示作品，且都標示即將推出', () => {
  render(<PortalPage />)

  const cards = screen.getAllByRole('article')
  expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual([
    '購物網站',
    '形象網站',
    'POS 系統',
    '點餐系統',
    'AI 助理',
  ])
  for (const card of cards) {
    expect(within(card).getByText('即將推出')).toBeTruthy()
    expect(within(card).queryByRole('link')).toBeNull()
  }
})

test('購物網站與形象網站是寬卡，其餘三張是窄卡', () => {
  render(<PortalPage />)

  const widths = screen
    .getAllByRole('article')
    .map((card) => (card.classList.contains('lg:col-span-3') ? '寬' : card.classList.contains('lg:col-span-2') ? '窄' : '未設定'))
  expect(widths).toEqual(['寬', '寬', '窄', '窄', '窄'])
})

test('首頁顯示主標題與資料不儲存的說明', () => {
  render(<PortalPage />)

  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('先操作看看，再決定怎麼做。')
  expect(screen.getByText(/資料皆為示範，不會儲存/)).toBeTruthy()
})
