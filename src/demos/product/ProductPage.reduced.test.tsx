import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeAll, expect, test } from 'vitest'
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

test('系統減少動態時：敘述段不固定、文字不淡化，圖片不做捲動縮放', () => {
  render(<ProductPage />, { wrapper: MemoryRouter })

  const section = document.getElementById('highlight')!
  expect(section.classList.contains('h-[220vh]')).toBe(false)
  expect(section.querySelector('.sticky')).toBeNull()
  expect(screen.getByText('每一個細節都回到耳邊。').getAttribute('style')).toBeNull()
  expect(screen.getByRole('img', { name: '耳罩外側的金屬飾板' }).getAttribute('style')).toBeNull()
  expect(screen.getByRole('img', { name: '聆 One 耳罩耳機' }).parentElement!.getAttribute('style')).toBeNull()
})
