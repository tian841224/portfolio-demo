import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from './App.tsx'

// 模擬已部署新版本，舊頁籤請求的檔案不再存在。
vi.mock('./demos/brand/SalonPage.tsx', () => {
  throw new Error('chunk failed')
})

beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}) })
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function Previous() {
  const navigate = useNavigate()
  return <button onClick={() => navigate(-1)}>上一頁</button>
}

test('直達作品時下載失敗，可重整或回到原分類的作品位置', async () => {
  render(
    <MemoryRouter initialEntries={['/demos/brand/salon']}>
      <App />
    </MemoryRouter>,
  )

  expect(await screen.findByRole('button', { name: '重新整理' })).toBeTruthy()
  expect(screen.getByRole('alert').textContent).toContain('頁面載入失敗')
  const link = screen.getByRole('link', { name: '← 返回展示中心' })
  expect(link.getAttribute('href')).toBe('/?type=identity')
  fireEvent.click(link)
  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
  expect(document.activeElement?.id).toBe('work-salon-01')
})

test('返回目錄復原查詢與焦點，上一頁不會再次進入失敗的連結', async () => {
  const search = '?type=identity&q=ATELIER'
  render(
    <MemoryRouter initialEntries={['/', {
      pathname: '/demos/brand/salon',
      state: { portalSearch: search, portalDemo: 'salon-01' },
    }]}>
      <Previous />
      <App />
    </MemoryRouter>,
  )

  await screen.findByRole('alert')
  const link = screen.getByRole('link', { name: '← 返回展示中心' })
  expect(link.getAttribute('href')).toBe('/' + search)
  fireEvent.click(link)
  expect(screen.getByRole('searchbox')).toHaveProperty('value', 'ATELIER')
  expect(document.activeElement?.id).toBe('work-salon-01')
  fireEvent.click(screen.getByRole('button', { name: '上一頁' }))
  expect(screen.getByRole('searchbox')).toHaveProperty('value', '')
  expect(screen.queryByRole('alert')).toBeNull()
})
