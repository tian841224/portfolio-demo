import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from '../../App.tsx'

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

const open = (path = '/demos/product') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

test('首頁的產品形象網站卡片可以點進產品頁', async () => {
  open('/')

  fireEvent.click(screen.getByRole('link', { name: '體驗 產品形象網站' }))

  expect(await screen.findByRole('heading', { level: 1, name: '聆 One' })).toBeTruthy()
})

test('產品頁依序呈現特色、降噪、功能卡、顏色、規格與預購', async () => {
  open()

  await screen.findByRole('heading', { level: 1 })
  expect(screen.getAllByRole('heading').map((heading) => `${heading.tagName} ${heading.textContent}`)).toEqual([
    'H1 聆 One',
    'H2 主動降噪。吵雜留在外面。',
    'H3 聲音',
    'H3 續航',
    'H3 觸控',
    'H3 舒適',
    'H2 挑一個你的顏色。',
    'H2 規格',
    'H2 聆 One',
  ])
  expect(screen.getByRole('contentinfo').textContent).toContain('虛構示範產品')
})

test('點色票會換成該顏色的產品圖', async () => {
  vi.stubEnv('BASE_URL', '/sub/')
  open()
  await screen.findByRole('heading', { level: 1 })
  const picked = () => within(document.getElementById('color')!).getByRole('img')
  expect(picked().getAttribute('src')).toBe('/sub/product/hero-silver.png')

  fireEvent.click(screen.getByRole('button', { name: '深海藍' }))

  expect(picked().getAttribute('src')).toBe('/sub/product/hero-night.png')
  expect(picked().getAttribute('alt')).toBe('聆 One 深海藍')
  expect(screen.getByRole('button', { name: '深海藍' }).getAttribute('aria-pressed')).toBe('true')

  fireEvent.click(screen.getByRole('button', { name: '暖沙' }))

  expect(picked().getAttribute('src')).toBe('/sub/product/hero-sand.png')
})

test.each([
  ['特色', 'highlight'],
  ['顏色', 'color'],
  ['規格', 'spec'],
  ['購買', 'buy'],
  ['了解特色', 'highlight'],
])('按「%s」捲到對應段落', async (button, target) => {
  const scrolled: string[] = []
  Element.prototype.scrollIntoView = function () {
    scrolled.push(this.id)
  }
  open()

  fireEvent.click(await screen.findByRole('button', { name: button }))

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

test('可以從產品頁返回作品集', async () => {
  open()

  fireEvent.click(await screen.findByRole('link', { name: '← 返回作品集' }))

  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
})

test('敘述與外殼特寫排在主視覺之後、降噪之前', async () => {
  open()
  await screen.findByRole('heading', { level: 1 })

  const nodes = [
    screen.getByRole('heading', { level: 1 }),
    screen.getByText('戴上的瞬間，'),
    screen.getByRole('img', { name: '耳罩外側的金屬飾板' }),
    screen.getByRole('heading', { name: '主動降噪。吵雜留在外面。' }),
    screen.getByRole('heading', { name: '聲音' }),
  ]
  for (let index = 1; index < nodes.length; index++) {
    expect(nodes[index - 1].compareDocumentPosition(nodes[index]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  }
})

test('一般情況：敘述段固定在畫面上，文字尚未捲到前是淡的', async () => {
  open()
  await screen.findByRole('heading', { level: 1 })

  const section = document.getElementById('highlight')!
  expect(section.classList.contains('h-[220vh]')).toBe(true)
  expect(section.querySelector('.sticky')).not.toBeNull()
  expect(screen.getByText('每一個細節都回到耳邊。').style.opacity).toBe('0.18')
  expect(screen.getByRole('img', { name: '耳罩外側的金屬飾板' }).style.transform).toContain('scale')
})

test('產品圖都帶原始尺寸，載入前不會讓版面位移', async () => {
  open()
  await screen.findByRole('heading', { level: 1 })

  const images = screen.getAllByRole('img').filter((node) => node.tagName === 'IMG')
  expect(images).toHaveLength(5)
  for (const image of images) {
    expect([image.getAttribute('width'), image.getAttribute('height')]).toEqual(['1400', '1260'])
  }
})

test('首頁產品卡片縮圖載入小尺寸圖', () => {
  vi.stubEnv('BASE_URL', '/sub/')
  open('/')

  const card = screen.getByRole('link', { name: '體驗 產品形象網站' }).closest('article')!
  expect([...card.querySelectorAll('img')].map((image) => image.getAttribute('src'))).toEqual([
    '/sub/product/thumb/hero-silver.png',
    '/sub/product/thumb/hero-night.png',
    '/sub/product/thumb/hero-sand.png',
  ])
})
