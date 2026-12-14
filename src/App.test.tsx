import { cleanup, fireEvent, render, screen } from '@testing-library/react'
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

test('首頁的形象網站卡片可以點進美業頁面，其他卡片仍是即將推出', async () => {
  open('/')

  expect(screen.getAllByText('即將推出')).toHaveLength(5)
  fireEvent.click(screen.getByRole('link', { name: '體驗 形象網站' }))

  expect(await screen.findByRole('heading', { level: 1, name: '美，不必用力。' })).toBeTruthy()
})

test('美業頁面只有介紹與聯絡方式', async () => {
  open('/demos/brand')

  await screen.findByRole('heading', { level: 1 })
  expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([
    '服務介紹',
    '護理項目',
    '聯絡我們',
  ])
  expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
    '髮型',
    '護膚',
    '身體',
  ])
  expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
    '美，不必用力。',
    '服務介紹',
    '護理項目',
    '髮型',
    '護膚',
    '身體',
    '聯絡我們',
  ])
  expect(screen.getByRole('contentinfo').textContent).toContain('霧白 ATELIER（示範品牌）')
  expect(screen.queryByText(/NT\$/)).toBeNull()
  expect(screen.queryByText(/設計師/)).toBeNull()
})

test.each([
  ['手機 0900-000-000', '展示版本，不會撥打電話。'],
  ['LINE 諮詢', '展示版本，不會開啟 LINE。'],
])('按聯絡按鈕「%s」只顯示展示版說明，可以關閉', async (button, message) => {
  open('/demos/brand')

  const trigger = await screen.findByRole('button', { name: button })
  fireEvent.click(trigger)
  expect(screen.getByRole('dialog').textContent).toContain(message)

  fireEvent.click(screen.getByRole('button', { name: '知道了' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(trigger)
})

test('美業頁面可以返回作品集', async () => {
  open('/demos/brand')

  fireEvent.click(await screen.findByRole('link', { name: '← 返回作品集' }))

  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
})

test('不存在的網址回到作品集', () => {
  open('/demos/nothing')

  expect(screen.getByRole('region', { name: '展示作品' })).toBeTruthy()
})

test.each([
  ['介紹', 'intro'],
  ['聯絡', 'contact'],
  ['往下看介紹', 'intro'],
])('按「%s」捲到對應段落', async (button, target) => {
  const scrolled: string[] = []
  Element.prototype.scrollIntoView = function () {
    scrolled.push(this.id)
  }
  open('/demos/brand')

  fireEvent.click(await screen.findByRole('button', { name: button }))

  expect(scrolled).toEqual([target])
})

test('聯絡彈窗可用 Esc 關閉，焦點回到原按鈕', async () => {
  open('/demos/brand')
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
  expect(card.textContent).toContain('美，不必用力。')
})

test('焦點不在彈窗按鈕上時，Esc 仍可關閉、Tab 不會離開彈窗', async () => {
  open('/demos/brand')
  fireEvent.click(await screen.findByRole('button', { name: 'LINE 諮詢' }))
  ;(document.activeElement as HTMLElement).blur()

  expect(fireEvent.keyDown(document.body, { key: 'Tab' })).toBe(false)
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '知道了' }))
  fireEvent.keyDown(document.body, { key: 'Escape' })

  expect(screen.queryByRole('dialog')).toBeNull()
})

test('美業頁面用五張實拍照片，且都有替代文字', async () => {
  // 模擬部署在子路徑：照片網址必須跟著 base 走
  vi.stubEnv('BASE_URL', '/sub/')
  open('/demos/brand')

  await screen.findByRole('heading', { level: 1 })
  expect(screen.getAllByRole('img').map((image) => [image.getAttribute('alt'), image.getAttribute('src')])).toEqual([
    ['閉眼微笑的女性', '/sub/salon/hero.webp'],
    ['設計師正在為客人剪髮', '/sub/salon/intro.webp'],
    ['柔順的長捲髮', '/sub/salon/hair.webp'],
    ['敷臉護理中的客人', '/sub/salon/skin.webp'],
    ['熱石按摩', '/sub/salon/body.webp'],
  ])
  vi.unstubAllEnvs()
})
