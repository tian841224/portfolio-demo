import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from './App.tsx'
import { demos } from './demos/registry.ts'

afterEach(cleanup)

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )

test('原形象網站選單仍可進入美業頁面', async () => {
  open('/demos/brand')

  expect(screen.getAllByRole('article').map((card) => within(card).getByRole('heading').textContent)).toEqual(demos.map(demo => demo.name))
  fireEvent.click(screen.getByRole('link', { name: '體驗 霧白 ATELIER' }))

  expect(await screen.findByRole('heading', { level: 1, name: '留一點白，給自己。' }, { timeout: 3500 })).toBeTruthy()
})

test('美業頁面依序呈現參考版型的所有區塊', async () => {
  open('/demos/brand/salon')

  await screen.findByRole('heading', { level: 1 })
  expect(screen.getAllByRole('heading').map((heading) => `${heading.tagName} ${heading.textContent}`)).toEqual([
    'H1 留一點白，給自己。',
    'H2 服務介紹',
    'H2 護理項目',
    'H3 髮型 Hair',
    'H3 護膚 Skin',
    'H3 身體 Body',
    'H2 滋養保濕修護',
    'H2 團隊介紹',
    'H3 髮型設計師',
    'H3 美容師',
    'H3 芳療師',
    'H2 顧客回饋',
    'H2 護理理念',
    'H3 01. 植物成分',
    'H3 02. 衛生',
    'H3 03. 自然氣色',
    'H3 04. 舒適空間',
    'H2 美學專欄',
    'H3 換季時，肌膚需要的三件事',
    'H3 在家也能維持的髮絲光澤',
    'H3 第一次做臉前可以先知道的事',
    'H2 聯絡我們',
  ])
  expect(screen.getAllByText('示範評價')).toHaveLength(3)
  expect(screen.getByRole('contentinfo').textContent).toContain('霧白 ATELIER（示範品牌）')
  expect(screen.getAllByText(/NT\$/)).toHaveLength(3)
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
  expect(screen.getByRole('dialog').classList.contains('text-[#423529]')).toBe(true)

  fireEvent.click(screen.getByRole('button', { name: '知道了' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('美業頁面可以返回展示中心', async () => {
  open('/demos/brand/salon')

  fireEvent.click(await screen.findByRole('link', { name: '← 返回展示中心' }))

  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
})

test('不存在的網址回到展示中心', () => {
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

test('原形象網站連結與首頁使用相同的美業封面與路由', () => {
  open('/demos/brand')

  const card = screen.getByRole('link', { name: '體驗 霧白 ATELIER' }).closest('article')!
  expect(card.querySelector('a')?.getAttribute('href')).toBe('/demos/brand/salon')
  expect(card.querySelector('img')?.getAttribute('src')).toContain('atelier-muse.webp')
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
    ['夕光下閉目、長髮微揚的女性', '/sub/atelier-muse.webp'],
    ['午後日光照進霧白沙龍', '/sub/atelier-space.webp'],
    ['玻璃滴管上的琥珀色精華油', '/sub/atelier-oil.webp'],
    ['庭院的日光照進獨立護理室', '/sub/salon/room.webp'],
    ['柔順的長捲髮', '/sub/salon/hair.webp'],
    ['美容師用化妝棉輕拭客人雙頰', '/sub/salon/cleanse.webp'],
    ['熱石按摩', '/sub/salon/body.webp'],
    ['逆光中的精華油與玻璃瓶', '/sub/atelier-pipette.webp'],
    ['髮型設計師修剪髮尾', '/sub/salon/intro.webp'],
    ['美容師為客人清潔下顎與頸部', '/sub/salon/esthetician.webp'],
    ['芳療師取用精油', '/sub/salon/article-serum.webp'],
    ['霧白沙龍空間', '/sub/atelier-space.webp'],
  ])
  vi.unstubAllEnvs()
})

test('沒有訂閱區塊，聯絡我們放 Google 地圖', async () => {
  open('/demos/brand/salon')

  fireEvent.click(await screen.findByRole('button', { name: '查看區域地圖' }))
  const map = await screen.findByTitle('店家位置地圖')
  const url = new URL(map.getAttribute('src')!)
  expect(url.origin + url.pathname).toBe('https://www.google.com/maps')
  expect(url.searchParams.get('output')).toBe('embed')
  expect(url.searchParams.get('q')).toBe('台北市大安區')
  expect(map.closest('section')!.id).toBe('contact')
  expect(screen.queryByRole('textbox')).toBeNull()
  expect(screen.queryByRole('button', { name: '訂閱' })).toBeNull()
})

test('霧白的主選單與手動換頁可操作', async () => {
  open('/demos/brand/salon')
  const nav = await screen.findByRole('navigation', { name: '主選單' })
  expect(within(nav).getAllByRole('button')).toHaveLength(4)
  const toggle = screen.getByRole('button', { name: '切換選單' })
  fireEvent.click(toggle)
  expect(toggle.getAttribute('aria-expanded')).toBe('true')
  fireEvent.keyDown(toggle, { key: 'Escape' })
  expect(toggle.getAttribute('aria-expanded')).toBe('false')
  fireEvent.click(screen.getByRole('button', { name: '上一張主視覺' }))
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('從一滴油，慢慢放鬆。')
  fireEvent.click(screen.getByRole('button', { name: '下一張主視覺' }))
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('留一點白，給自己。')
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

test('點開療程詳情可看時間、價格並返回原按鈕', async () => {
  open('/demos/brand/salon')
  const button = await screen.findByRole('button', { name: '護膚護理詳情' })
  fireEvent.click(button)
  expect(screen.getByRole('dialog').textContent).toContain('75 分鐘 ｜ NT$ 2,600 起（示範價格）')
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(document.activeElement).toBe(button)
})

test('沒有多餘的社群帶、關於我們與重複的預約區塊', async () => {
  open('/demos/brand/salon')
  await screen.findByRole('heading', { level: 1 })

  for (const name of ['Instagram', 'Facebook', '關於我們', '預約時間']) {
    expect(screen.queryByRole('button', { name })).toBeNull()
  }
})

test('捲到頁尾也能返回展示中心', async () => {
  open('/demos/brand/salon')

  const footer = await screen.findByRole('contentinfo')
  fireEvent.click(within(footer).getByRole('link', { name: '返回展示中心' }))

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

test('形象網站選單可以返回展示中心', () => {
  open('/demos/brand')

  fireEvent.click(screen.getByRole('link', { name: '← 返回展示中心' }))

  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
})

test('進入形象網站選單時捲回頁首', () => {
  document.documentElement.scrollTop = 600
  open('/demos/brand')

  expect(document.documentElement.scrollTop).toBe(0)
})

test('從首頁直達美業，返回後仍套用原先的搜尋與類別', async () => {
  open('/?category=brand&q=atelier')
  fireEvent.click(screen.getByRole('link', { name: '體驗 霧白 ATELIER' }))
  fireEvent.click(await screen.findByRole('link', { name: '← 返回展示中心' }))
  expect(screen.getByRole('searchbox')).toHaveProperty('value', 'atelier')
  expect(screen.getByRole('button', { name: '美業形象' }).getAttribute('aria-pressed')).toBe('true')
  expect(screen.getAllByRole('article')).toHaveLength(1)
})

test.each(['/roadmap', '/?view=saved'])('舊網址 %s 仍可瀏覽目錄與切換分類', path => {
  open(path)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('形象網站')
  expect(screen.getAllByRole('article')).toHaveLength(demos.length)
  fireEvent.click(screen.getByRole('link', { name: '購物網站' }))
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('購物網站')
  expect(screen.queryByText(/開發藍圖|我的收藏/)).toBeNull()
})
