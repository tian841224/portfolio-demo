import { afterEach, beforeEach, vi } from 'vitest'

// jsdom 的預設媒體查詢寬度是 1024，更改 innerWidth 不會影響 matchMedia。
export function testViewport(initialWidth: number) {
  const original = window.matchMedia.bind(window)
  let width = initialWidth
  const media = new EventTarget()
  beforeEach(() => {
    width = initialWidth
    vi.stubGlobal('matchMedia', (query: string) => {
      const min = /^\(min-width:\s*(\d+)px\)$/.exec(query)
      if (!min) return original(query)
      return Object.assign(media, { matches: width >= Number(min[1]), media: query })
    })
  })
  afterEach(() => vi.unstubAllGlobals())
  return (value: number) => {
    width = value
    media.dispatchEvent(new Event('change'))
  }
}
