import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from '../../App.tsx'
import { Highlights } from './Highlights.tsx'

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

const open = (path = '/demos/brand/product') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

test('形象網站選單的產品卡片可以點進產品頁', async () => {
  open('/demos/brand')

  fireEvent.click(screen.getByRole('link', { name: '體驗 聆 One' }))

  expect(await screen.findByRole('heading', { level: 1, name: '聆聽，重新打磨。' }, { timeout: 3500 })).toBeTruthy()
})

test('產品頁照版型依序呈現各段落', async () => {
  open()

  await screen.findByRole('heading', { level: 1 })
  expect(screen.getAllByRole('heading').map((heading) => `${heading.tagName} ${heading.textContent}`)).toEqual([
    'H1 聆聽，重新打磨。',
    'H2 重點一次看。',
    'H2 仔細看看。',
    'H2 聲音，藏在細節裡。',
    'H2 讓噪音退場。',
    'H2 毫不費力。',
    'H2 規格',
    'H2 聆 One',
  ])
  expect(screen.getByRole('contentinfo').textContent).toContain('虛構示範產品')
})

const current = () => screen.getAllByRole('listitem').findIndex((card) => card.getAttribute('aria-current') === 'true')

test('重點輪播會自動換張，可以暫停，也能用圓點指定', () => {
  vi.useFakeTimers()
  render(
    <MemoryRouter>
      <Highlights />
    </MemoryRouter>,
  )
  expect(current()).toBe(0)

  act(() => vi.advanceTimersByTime(4500))
  expect(current()).toBe(1)

  fireEvent.click(screen.getByRole('button', { name: '暫停自動播放' }))
  act(() => vi.advanceTimersByTime(20000))
  expect(current()).toBe(1)

  fireEvent.click(screen.getByRole('button', { name: '第 5 張' }))
  expect(current()).toBe(4)

  // 恢復播放後從最後一張回到第一張
  fireEvent.click(screen.getByRole('button', { name: '自動播放' }))
  act(() => vi.advanceTimersByTime(4500))
  expect(current()).toBe(0)
  vi.useRealTimers()
})

test('輪播換張與視窗尺寸改變時都把目前這張捲到中央', () => {
  const scroll = vi.fn()
  Element.prototype.scrollTo = scroll
  render(
    <MemoryRouter>
      <Highlights />
    </MemoryRouter>,
  )
  // jsdom 不做版面配置：清單寬 1000，每張寬 800、相隔 820
  const size = (node: Element, key: string, value: number) => Object.defineProperty(node, key, { configurable: true, value })
  const cards = screen.getAllByRole('listitem')
  const list = cards[0].parentElement!
  size(list, 'clientWidth', 1000)
  cards.forEach((card, index) => {
    size(card, 'clientWidth', 800)
    size(card, 'offsetLeft', 100 + index * 820)
  })

  fireEvent.click(screen.getByRole('button', { name: '第 3 張' }))
  expect(scroll).toHaveBeenLastCalledWith({ left: 1640, behavior: 'smooth' })

  size(list, 'clientWidth', 900)
  fireEvent(window, new Event('resize'))
  expect(scroll).toHaveBeenLastCalledWith({ left: 1690, behavior: 'smooth' })
})

test.each([
  ['控制旋鈕', 'crown', '轉動調整音量'],
  ['頭帶', 'canopy', '透氣的編織網'],
  ['耳墊', 'cushion', '記憶泡棉'],
  ['耳罩', 'detail', '金屬飾板'],
  ['伸縮臂', 'arm', '合適長度'],
])('仔細看看：點「%s」展開說明並換成對應特寫', async (name, file, note) => {
  vi.stubEnv('BASE_URL', '/sub/')
  open()
  await screen.findByRole('heading', { level: 1 })
  const closer = () => document.getElementById('closer')!
  expect(within(closer()).getByRole('img').getAttribute('src')).toBe('/sub/product/hero-silver.png')

  fireEvent.click(screen.getByRole('button', { name }))

  expect(within(closer()).getByRole('img').getAttribute('src')).toBe(`/sub/product/${file}.png`)
  expect(screen.getByRole('button', { name }).getAttribute('aria-expanded')).toBe('true')
  expect(closer().textContent).toContain(note)
})

test('仔細看看的顏色：三色色票換產品圖', async () => {
  vi.stubEnv('BASE_URL', '/sub/')
  open()
  await screen.findByRole('heading', { level: 1 })
  const stage = () => within(document.getElementById('closer')!).getByRole('img')

  for (const [name, file] of [
    ['深海藍', 'night'],
    ['暖沙', 'sand'],
    ['月光銀', 'silver'],
  ]) {
    fireEvent.click(screen.getByRole('button', { name }))
    expect(stage().getAttribute('src')).toBe(`/sub/product/hero-${file}.png`)
    expect(stage().getAttribute('alt')).toBe(`聆 One ${name}`)
    expect(screen.getByRole('button', { name }).getAttribute('aria-pressed')).toBe('true')
  }
})

test('降噪與通透模式可以切換', async () => {
  open()
  await screen.findByRole('heading', { level: 1 })
  const section = () => document.getElementById('noise')!.textContent

  expect(section()).toContain('把捷運與冷氣的聲音壓到最低')
  fireEvent.click(screen.getByRole('button', { name: '通透模式' }))

  expect(section()).toContain('讓周遭的聲音自然傳進來')
  expect(screen.getByRole('button', { name: '通透模式' }).getAttribute('aria-pressed')).toBe('true')
})

test.each([
  ['總覽', 'highlights'],
  ['外觀', 'closer'],
  ['規格', 'spec'],
  ['購買', 'buy'],
])('產品選單按「%s」捲到對應段落', async (button, target) => {
  const scrolled: string[] = []
  Element.prototype.scrollIntoView = function () {
    scrolled.push(this.id)
  }
  open()

  const nav = await screen.findByRole('navigation', { name: '產品選單' })
  fireEvent.click(within(nav).getByRole('button', { name: button }))

  expect(scrolled).toEqual([target])
})

test('按立即預購只顯示展示版說明，Esc 關閉後焦點回到按鈕', async () => {
  open()
  await screen.findByRole('heading', { level: 1 })
  const trigger = within(document.getElementById('buy')!).getByRole('button', { name: '立即預購' })

  fireEvent.click(trigger)
  expect(screen.getByRole('dialog').textContent).toContain('展示版本，不會建立訂單或收款。')
  expect(screen.getByRole('dialog').classList.contains('text-[#1D1D1F]')).toBe(true)
  fireEvent.keyDown(document.body, { key: 'Escape' })

  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('可以從產品頁返回展示中心', async () => {
  open()

  fireEvent.click(await screen.findByRole('link', { name: '← 返回展示中心' }))

  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
})

test('產品圖都帶原始尺寸，載入前不會讓版面位移', async () => {
  open()
  await screen.findByRole('heading', { level: 1 })

  const images = screen.getAllByRole('img').filter((node) => node.tagName === 'IMG')
  expect(images.length).toBeGreaterThan(6)
  for (const image of images) {
    if (image.getAttribute('src')!.endsWith('.webp')) {
      const src = image.getAttribute('src')!
      const square = src.endsWith('one-macro.webp') || (src.includes('product/highlights/') && !src.endsWith('commute.webp'))
      expect([image.getAttribute('width'), image.getAttribute('height')]).toEqual(square ? ['1254', '1254'] : ['1672', '941'])
      continue
    }
    expect(Number(image.getAttribute('width')) * 9).toBe(Number(image.getAttribute('height')) * 10)
  }
})

test('選單的產品封面與配戴情境使用部署子路徑', () => {
  vi.stubEnv('BASE_URL', '/sub/')
  open('/demos/brand')

  const card = screen.getByRole('link', { name: '體驗 聆 One' }).closest('article')!
  expect([...card.querySelectorAll('img')].map((image) => image.getAttribute('src'))).toEqual([
    '/sub/one-studio.webp',
    '/sub/one-listener.webp',
  ])
})

test('主視覺有價格，按「立即選購」捲到購買段落', async () => {
  const scrolled: string[] = []
  Element.prototype.scrollIntoView = function () {
    scrolled.push(this.id)
  }
  open()

  const hero = (await screen.findByRole('heading', { level: 1 })).closest('header')!
  expect(hero.textContent).toContain('NT$ 6,990')
  fireEvent.click(within(hero).getByRole('button', { name: '立即選購' }))

  expect(scrolled).toEqual(['buy'])
})

test('外觀配色延續到預購示意圖與確認視窗', async () => {
  open()
  fireEvent.click(await screen.findByRole('button', { name: '暖沙' }))
  const buy = within(document.getElementById('buy')!)
  expect(buy.getByRole('img').getAttribute('src')).toContain('hero-sand.png')
  fireEvent.click(buy.getByRole('button', { name: '立即預購' }))
  expect(screen.getByRole('dialog').textContent).toContain('聆 One · 暖沙')
})
