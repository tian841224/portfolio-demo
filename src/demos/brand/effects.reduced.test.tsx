import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { Showcase } from './effects.tsx'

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

test('系統減少動態時：橫幅不固定、不做捲動變形', () => {
  const { container } = render(<Showcase />)

  expect(container.querySelector('section')!.classList.contains('h-[180vh]')).toBe(false)
  expect(screen.getByRole('img').getAttribute('src')).toMatch(/atelier-oil\.webp$/)
  expect(container.querySelector('svg')).toBeNull()
  expect(screen.getByRole('heading', { name: '滋養保濕修護' }).getAttribute('style')).toBeNull()
  for (const image of container.querySelectorAll('img')) {
    expect(image.getAttribute('style')).toBeNull()
  }
})
