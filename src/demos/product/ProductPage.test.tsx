import { openDemoLink } from '../../portal/testNavigation.ts'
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

  await openDemoLink('體驗 聆 One')

  expect(screen.getByRole('heading', { level: 1, name: '聆聽，重新打磨。' })).toBeTruthy()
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
  const size = (node: Element, key: string, value: number) =>
    Object.defineProperty(node, key, { configurable: true, value })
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
  expect(within(closer()).getByRole('img').getAttribute('src')).toBe('/sub/product/finishes/silver.webp')

  fireEvent.click(screen.getByRole('button', { name }))

  expect(within(closer()).getByRole('img').getAttribute('src')).toBe(`/sub/product/finishes/${file}.webp`)
  expect(screen.getByRole('button', { name }).getAttribute('aria-expanded')).toBe('true')
  expect(closer().textContent).toContain(note)
})

test('三種配色並列展示，不需要選色或購買', async () => {
  open()
  const gallery = within(await screen.findByRole('region', { name: '產品配色' }))
  expect(gallery.getAllByRole('img').map((img) => img.getAttribute('alt'))).toEqual([
    '聆 One 月光銀',
    '聆 One 深海藍',
    '聆 One 暖沙',
  ])
  expect(gallery.queryByRole('button')).toBeNull()
  expect(screen.queryByRole('button', { name: /購買|選購|預購/ })).toBeNull()
})

test('降噪與通透模式皆有文字介紹', async () => {
  open()
  await screen.findByRole('heading', { level: 1 })
  const section = document.getElementById('noise')!
  expect(section.textContent).toContain('把捷運與冷氣的聲音壓到最低')
  expect(section.textContent).toContain('讓周遭的聲音自然傳進來')
  expect(within(section).queryByRole('button')).toBeNull()
})

test.each([
  ['總覽', 'highlights'],
  ['外觀', 'closer'],
  ['規格', 'spec'],
  ['聯絡', 'contact'],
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
      if (src.includes('/finishes/')) {
        expect([image.getAttribute('width'), image.getAttribute('height')]).toEqual(['620', '620'])
        continue
      }
      const square =
        src.endsWith('one-macro.webp') || (src.includes('product/highlights/') && !src.endsWith('commute.webp'))
      expect([image.getAttribute('width'), image.getAttribute('height')]).toEqual(
        square ? ['1254', '1254'] : ['1672', '941'],
      )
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

test('產品頁可閱讀規格及示意聯絡資訊，沒有價格或購物表單', async () => {
  open()
  expect((await screen.findByLabelText('聯絡資訊（示意）')).textContent).toContain('hello@ling.example')
  expect(screen.queryByText(/NT\$/)).toBeNull()
  expect(document.querySelector('input,select,form')).toBeNull()
})

test('三色輪播及頁尾共用相同的金屬外殼照片', async () => {
  open()
  const finishes = await screen.findByRole('region', { name: '產品配色' })
  const paths = (root: Element) => [...root.querySelectorAll('img')].map((img) => img.getAttribute('src'))
  expect(paths(finishes)).toEqual(['silver', 'night', 'sand'].map((id) => '/product/finishes/' + id + '.webp'))
  expect(paths(document.querySelector('#highlights li:last-child')!)).toEqual(paths(finishes))
})
