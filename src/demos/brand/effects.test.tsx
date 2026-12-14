import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeAll, expect, test } from 'vitest'
import { Showcase, Team } from './effects.tsx'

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
  expect(screen.getAllByRole('img').map((image) => image.getAttribute('alt'))).toEqual(['美容師敷上面膜'])

  // 往回捲要換回第一張
  crossMiddle('美容師', false)
  crossMiddle('髮型設計師')

  expect(visible()).toEqual([true, false, false])
})

test('一般情況：橫幅固定並拉長捲動距離，換圖有色塊轉場', () => {
  const { container } = render(
    <>
      <Showcase />
      <Team />
    </>,
  )

  expect(container.querySelector('section')!.classList.contains('h-[240vh]')).toBe(true)
  expect(screen.getByTestId('curtain')).toBeTruthy()
})
