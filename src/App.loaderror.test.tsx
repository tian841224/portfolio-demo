import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Link, MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from './App.tsx'

// 模擬 Demo 的 chunk 下載失敗
vi.mock('./demos/brand/SalonPage.tsx', () => {
  throw new Error('chunk failed')
})

afterEach(cleanup)

test('Demo 載入失敗時顯示重新整理，回到首頁後恢復正常', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  render(
    <MemoryRouter initialEntries={['/demos/brand/salon']}>
      <Link to="/">回首頁</Link>
      <App />
    </MemoryRouter>,
  )

  expect(await screen.findByRole('button', { name: '重新整理' })).toBeTruthy()

  fireEvent.click(screen.getByRole('link', { name: '回首頁' }))

  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
})
