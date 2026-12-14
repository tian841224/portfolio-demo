import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import ProductPage from './ProductPage.tsx'

// jsdom 不能真的捲動，改由測試指定捲動進度
const scroll = vi.hoisted(() => ({ progress: 0 }))

vi.mock('motion/react', async (importOriginal) => {
  const motion = await importOriginal<typeof import('motion/react')>()
  return { ...motion, useScroll: () => ({ scrollYProgress: motion.useMotionValue(scroll.progress) }) }
})

afterEach(cleanup)

test.each([
  [0, 'scale(1.4)'],
  [1, 'none'],
])('聲音段落的特寫隨捲動拉遠：進度 %s 時為 %s', (progress, transform) => {
  scroll.progress = progress

  render(<ProductPage />, { wrapper: MemoryRouter })

  expect(screen.getByRole('img', { name: '耳罩外側的金屬飾板' }).parentElement!.style.transform).toBe(transform)
})
