import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { BrandMenu } from './BrandMenu.tsx'
import { PortalPage } from './PortalPage.tsx'
import css from './thumbnails.css?raw'

afterEach(cleanup)

const demoIds = ['shop', 'brand', 'pos', 'ordering', 'ai-chat', 'booking']

test('每張卡片的縮圖都有模擬游標，且游標在 hover 時有動畫', () => {
  const check = (ids: string[]) => {
    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(ids.length)
    cards.forEach((card, index) => {
      const name = `anim-${ids[index]}-cursor`
      expect(card.querySelector(`.${name}`)).not.toBeNull()
      expect(css).toContain(`article:hover .${name}`)
    })
  }

  render(<PortalPage />, { wrapper: MemoryRouter })
  check(demoIds)
  cleanup()

  render(<BrandMenu />, { wrapper: MemoryRouter })
  check(['brand', 'product'])
})

test('畫面上每個動畫元素都有對應的 hover 規則與 keyframes', () => {
  const { container } = render(
    <>
      <PortalPage />
      <BrandMenu />
    </>,
    { wrapper: MemoryRouter },
  )

  const names = new Set(
    [...container.querySelectorAll('[class*="anim-"]')].flatMap((node) =>
      [...node.classList].filter((name) => name.startsWith('anim-')),
    ),
  )
  expect(names.size).toBeGreaterThan(12)
  for (const name of names) {
    const rule = new RegExp(`article:hover \\.${name} \\{\\s*animation: ([\\w-]+) `).exec(css)
    expect(rule, name).not.toBeNull()
    expect(css).toContain(`@keyframes ${rule![1]} {`)
  }
})

test('動畫只在 hover 卡片時播放，且循環', () => {
  const rules = [...css.matchAll(/([^{}]+)\{[^{}]*\banimation:([^;]+);/g)]

  expect(rules.length).toBeGreaterThan(12)
  for (const [, selector, value] of rules) {
    expect(selector.trim()).toMatch(/^article:hover \./)
    expect(value).toContain('infinite')
  }
})

test('系統設定減少動態時不播放：所有 animation 都在 no-preference 區塊內', () => {
  const start = css.indexOf('@media (prefers-reduced-motion: no-preference) {')
  const end = css.indexOf('\n}', start)

  expect(start).toBeGreaterThan(-1)
  expect(css.slice(0, start)).not.toContain('animation:')
  expect(css.slice(end)).not.toContain('animation:')
  expect(css.slice(start, end)).toContain('animation:')
})
