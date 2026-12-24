import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { Showcase, Team } from './effects.tsx'
import { drop, serumFrame } from './serum.ts'

// 可手動觸發的 IntersectionObserver：模擬捲到某一段
const observers: { options?: IntersectionObserverInit; targets: Set<Element>; callback: IntersectionObserverCallback }[] = []

beforeAll(() => {
  globalThis.IntersectionObserver = class {
    entry: (typeof observers)[number]
    constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
      this.entry = { callback, options, targets: new Set() }
      observers.push(this.entry)
    }
    observe(target: Element) {
      this.entry.targets.add(target)
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  } as unknown as typeof IntersectionObserver
})

afterEach(cleanup)

const visible = () => [...document.querySelectorAll('#team img')].map((image) => image.classList.contains('opacity-100'))

/** 讓某個職稱段落進入或離開畫面中線 */
function crossMiddle(name: string, isIntersecting = true) {
  const heading = screen.getByRole('heading', { name })
  const line = observers.filter((observer) => observer.options?.rootMargin === '-50% 0px -50% 0px')
  const hit = line.flatMap((observer) => [...observer.targets].filter((target) => target.contains(heading)).map((target) => ({ observer, target })))
  expect(hit).toHaveLength(1)
  act(() => {
    hit[0].observer.callback([{ target: hit[0].target, isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver)
  })
}

test('團隊照片跟著跨過畫面中線的段落切換', () => {
  render(<Team />)
  expect(visible()).toEqual([true, false, false])

  // 真實捲動會先經過第一段，往回捲時是它第二次進入中線
  crossMiddle('髮型設計師')
  crossMiddle('髮型設計師', false)
  crossMiddle('美容師')

  expect(visible()).toEqual([false, true, false])
  expect(screen.getAllByRole('img').map((image) => image.getAttribute('alt'))).toEqual(['美容師以白色毛巾輕敷客人的額角'])

  // 往回捲要換回第一張
  crossMiddle('美容師', false)
  crossMiddle('髮型設計師')

  expect(visible()).toEqual([true, false, false])
})

test('捲動時用空滴管當底圖，將精華油照片的倒影裁入油滴', () => {
  const { container } = render(<Showcase />)

  expect(container.querySelector('section')!.classList.contains('h-[180vh]')).toBe(true)
  expect(screen.getByRole('img').getAttribute('src')).toMatch(/atelier-pipette\.webp$/)
  const texture = container.querySelector('svg image')!
  expect(texture.getAttribute('href')).toMatch(/atelier-oil\.webp$/)
  expect(texture.closest('g[clip-path]')?.getAttribute('clip-path')).toMatch(/-drop\)$/)
})

test('油滴在管口成形，離開後加速下落並完全隱沒在瓶緣後方', () => {
  const at = (progress: number) => {
    const { y, top, height } = serumFrame(progress)
    return { top: drop.height + (y + top) * drop.radius, bottom: drop.height + (y + height) * drop.radius }
  }
  for (const t of [0, .2, .4]) expect(at(t).top).toBeCloseTo(drop.height)
  expect(at(.4).bottom).toBeGreaterThan(at(.2).bottom)
  expect(at(.5).top).toBeGreaterThan(drop.height)
  expect(at(.8).bottom - at(.7).bottom).toBeGreaterThan(at(.7).bottom - at(.6).bottom)
  expect(at(.65).bottom).toBeLessThan(drop.rim)
  expect(at(1).top).toBeGreaterThan(drop.rim)
})

test('團隊換圖用淡入，照片上沒有色塊蓋住', () => {
  const { container } = render(<Team />)

  const images = [...container.querySelectorAll('img')]
  for (const image of images) {
    expect(image.classList.contains('motion-safe:transition-opacity')).toBe(true)
  }
  expect([...images[0].parentElement!.children]).toEqual(images)
})
