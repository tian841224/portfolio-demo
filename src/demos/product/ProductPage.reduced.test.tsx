import { act, cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeAll, expect, test, vi } from 'vitest'
import ProductPage from './ProductPage.tsx'

// Motion 會快取偏好設定，所以減少動態的情況放在獨立檔案
beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('prefers-reduced-motion'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  })) as unknown as typeof window.matchMedia
})

afterEach(cleanup)

test('系統減少動態時：輪播不自動換張，圖片不做捲動縮放', () => {
  vi.useFakeTimers()
  render(<ProductPage />, { wrapper: MemoryRouter })

  act(() => vi.advanceTimersByTime(20000))

  expect(screen.getAllByRole('listitem')[0].getAttribute('aria-current')).toBe('true')
  expect(screen.queryByRole('button', { name: /自動播放/ })).toBeNull()
  for (const name of ['聆 One 耳罩耳機', '耳罩外側的金屬飾板']) {
    expect(screen.getByRole('img', { name }).parentElement!.getAttribute('style')).toBeNull()
  }
  vi.useRealTimers()
})
