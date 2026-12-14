import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from './App.tsx'

afterEach(cleanup)

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

test('首頁的形象網站卡片先進選單，再點進美業頁面', async () => {
  open('/')

  expect(screen.getAllByText('即將推出')).toHaveLength(5)
  expect(screen.queryByText('美業形象網站')).toBeNull()
  fireEvent.click(screen.getByRole('link', { name: '體驗 形象網站' }))
  expect(screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent)).toEqual(['美業形象網站', '產品形象網站'])
  fireEvent.click(screen.getByRole('link', { name: '體驗 美業形象網站' }))

  expect(await screen.findByRole('heading', { level: 1, name: '與霧白一起，綻放自然魅力' })).toBeTruthy()
})

test('美業頁面依序呈現參考版型的所有區塊', async () => {
  open('/demos/brand/salon')

  await screen.findByRole('heading', { level: 1 })
  expect(screen.getAllByRole('heading').map((heading) => `${heading.tagName} ${heading.textContent}`)).toEqual([
    'H1 與霧白一起，綻放自然魅力',
    'H2 服務介紹',
    'H2 護理項目',
    'H3 髮型',
    'H3 護膚',
    'H3 身體',
    'H2 滋養保濕修護',
    'H2 團隊介紹',
    'H3 髮型設計師',
    'H3 美容師',
    'H3 芳療師',
    'H2 顧客回饋',
    'H2 護理理念',
    'H3 植物成分',
    'H3 衛生',
    'H3 自然氣色',
    'H3 舒適空間',
    'H2 美學專欄',
    'H3 換季時，肌膚需要的三件事',
    'H3 在家也能維持的髮絲光澤',
    'H3 第一次做臉前可以先知道的事',
    'H2 聯絡我們',
  ])
  expect(screen.getAllByText('示範評價')).toHaveLength(3)
  expect(screen.getByRole('contentinfo').textContent).toContain('霧白 ATELIER（示範品牌）')
  expect(screen.queryByText(/NT\$/)).toBeNull()
})

test('按「閱讀」顯示該篇文章的標題與摘要', async () => {
  open('/demos/brand/salon')

  fireEvent.click(await screen.findByRole('button', { name: '閱讀：換季時，肌膚需要的三件事' }))

  expect(screen.getByRole('dialog', { name: '換季時，肌膚需要的三件事' }).textContent).toContain('先加強保濕')
  expect(screen.getByRole('dialog').textContent).toContain('換季時，肌膚需要的三件事')
})

test.each([
  ['手機 0900-000-000', '展示版本，不會撥打電話。'],
  ['LINE 諮詢', '展示版本，不會開啟 LINE。'],
])('按聯絡按鈕「%s」只顯示展示版說明，可以關閉', async (button, message) => {
  open('/demos/brand/salon')

  const trigger = await screen.findByRole('button', { name: button })
  fireEvent.click(trigger)
  expect(screen.getByRole('dialog').textContent).toContain(message)
  expect(screen.getByRole('dialog').classList.contains('text-[#17122B]')).toBe(true)

  fireEvent.click(screen.getByRole('button', { name: '知道了' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('美業頁面可以返回作品集', async () => {
  open('/demos/brand/salon')

  fireEvent.click(await screen.findByRole('link', { name: '← 返回作品集' }))

  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
})

test('不存在的網址回到作品集', () => {
  open('/demos/nothing')

  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
})

test.each([
  ['頁尾選單', '介紹', 'intro'],
  ['頁尾選單', '聯絡方式', 'contact'],
  ['頁尾選單', '團隊', 'team'],
  ['頁尾選單', '顧客回饋', 'reviews'],
  ['頁尾選單', '美學專欄', 'journal'],
])('%s按「%s」捲到對應段落', async (menu, button, target) => {
  const scrolled: string[] = []
  Element.prototype.scrollIntoView = function () {
    scrolled.push(this.id)
  }
  open('/demos/brand/salon')

  const nav = await screen.findByRole('navigation', { name: menu })
  fireEvent.click(within(nav).getByRole('button', { name: button }))

  expect(scrolled).toEqual([target])
})

test.each([
  ['往下看介紹', 'intro'],
])('按「%s」捲到對應段落', async (button, target) => {
  const scrolled: string[] = []
  Element.prototype.scrollIntoView = function () {
    scrolled.push(this.id)
  }
  open('/demos/brand/salon')

  fireEvent.click(await screen.findByRole('button', { name: button }))

  expect(scrolled).toEqual([target])
})

test('聯絡彈窗可用 Esc 關閉，焦點回到原按鈕', async () => {
  open('/demos/brand/salon')
  const trigger = await screen.findByRole('button', { name: 'LINE 諮詢' })

  fireEvent.click(trigger)
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })

  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('首頁形象網站卡片顯示「體驗」，縮圖是美業頁面', () => {
  open('/')

  const card = screen.getByRole('link', { name: '體驗 形象網站' }).closest('article')!
  expect(card.textContent).toContain('體驗 →')
  expect(card.textContent).toContain('與霧白一起，綻放自然魅力')
})

test('焦點不在彈窗按鈕上時，Esc 仍可關閉、Tab 不會離開彈窗', async () => {
  open('/demos/brand/salon')
  fireEvent.click(await screen.findByRole('button', { name: 'LINE 諮詢' }))
  ;(document.activeElement as HTMLElement).blur()

  expect(fireEvent.keyDown(document.body, { key: 'Tab' })).toBe(false)
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '知道了' }))
  fireEvent.keyDown(document.body, { key: 'Escape' })

  expect(screen.queryByRole('dialog')).toBeNull()
})

test('美業頁面的照片網址跟著 base 走，且都有替代文字', async () => {
  // 模擬部署在子路徑：照片網址必須跟著 base 走
  vi.stubEnv('BASE_URL', '/sub/')
  open('/demos/brand/salon')

  await screen.findByRole('heading', { level: 1 })
  // 非作用中的團隊照片是 aria-hidden，這裡連隱藏的一起檢查網址
  expect(screen.getAllByRole('img', { hidden: true }).filter((image) => image.tagName === 'IMG').map((image) => [image.getAttribute('alt'), image.getAttribute('src')])).toEqual([
    ['閉眼微笑的女性', '/sub/salon/hero.webp'],
    ['安靜的護理室', '/sub/salon/room.webp'],
    ['柔順的長捲髮', '/sub/salon/hair.webp'],
    ['敷臉護理中的客人', '/sub/salon/skin.webp'],
    ['熱石按摩', '/sub/salon/body.webp'],
    ['手上滴上精華油', '/sub/salon/band.webp'],
    ['髮型設計師修剪髮尾', '/sub/salon/intro.webp'],
    ['美容師為客人敷面膜', '/sub/salon/skin.webp'],
    ['芳療師取用精油', '/sub/salon/article-serum.webp'],
  ])
  vi.unstubAllEnvs()
})

test('沒有訂閱區塊，聯絡我們放 Google 地圖', async () => {
  open('/demos/brand/salon')

  const map = await screen.findByTitle('店家位置地圖')
  const url = new URL(map.getAttribute('src')!)
  expect(url.origin + url.pathname).toBe('https://www.google.com/maps')
  expect(url.searchParams.get('output')).toBe('embed')
  expect(url.searchParams.get('q')).toBe('台北市大安區')
  expect(map.closest('section')!.id).toBe('contact')
  expect(screen.queryByRole('textbox')).toBeNull()
  expect(screen.queryByRole('button', { name: '訂閱' })).toBeNull()
})

test('上方只有店名標題，沒有導覽按鈕', async () => {
  open('/demos/brand/salon')

  const bar = (await screen.findByText('霧白 ATELIER', { selector: 'header strong' })).closest('header')!

  expect(bar.textContent).toBe('霧白 ATELIER')
  expect(within(bar).queryByRole('button')).toBeNull()
  expect(screen.queryByRole('navigation', { name: '主選單' })).toBeNull()
})

test('按「了解更多」捲到護理項目', async () => {
  const scrolled: string[] = []
  Element.prototype.scrollIntoView = function () {
    scrolled.push(this.id)
  }
  open('/demos/brand/salon')

  fireEvent.click(await screen.findByRole('button', { name: '了解更多' }))

  expect(scrolled).toEqual(['care'])
})

test('主視覺固定在原位，後面的內容往上蓋過它', async () => {
  open('/demos/brand/salon')

  const hero = (await screen.findByRole('heading', { level: 1 })).closest('header')!

  expect(hero.classList.contains('sticky')).toBe(true)
  expect(hero.nextElementSibling!.classList.contains('z-10')).toBe(true)
})

test('沒有多餘的社群帶、關於我們與重複的預約區塊', async () => {
  open('/demos/brand/salon')
  await screen.findByRole('heading', { level: 1 })

  for (const name of ['Instagram', 'Facebook', '關於我們', '預約時間']) {
    expect(screen.queryByRole('button', { name })).toBeNull()
  }
})

test('捲到頁尾也能返回作品集', async () => {
  open('/demos/brand/salon')

  const footer = await screen.findByRole('contentinfo')
  fireEvent.click(within(footer).getByRole('link', { name: '返回作品集' }))

  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
})

test('顧客回饋卡不放照片，聯絡區帶預約標語', async () => {
  open('/demos/brand/salon')
  await screen.findByRole('heading', { level: 1 })

  const reviews = document.getElementById('reviews')!
  expect(reviews.querySelector('img')).toBeNull()
  expect(reviews.querySelector('[style*="url("]')).toBeNull()
  expect(document.getElementById('contact')!.textContent).toContain('留一段時間給自己')
})

test('形象網站選單可以返回作品集', () => {
  open('/demos/brand')

  fireEvent.click(screen.getByRole('link', { name: '← 返回作品集' }))

  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
})

test('進入形象網站選單時捲回頁首', () => {
  document.documentElement.scrollTop = 600
  open('/demos/brand')

  expect(document.documentElement.scrollTop).toBe(0)
})
