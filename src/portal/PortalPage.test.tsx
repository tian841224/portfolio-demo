import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { demos } from '../demos/registry.ts'
import { PortalPage } from './PortalPage.tsx'
import { directory } from './catalog.ts'

const brands = directory.find(type => type.id === 'identity')!.entries

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const open = () => render(<PortalPage />, { wrapper: MemoryRouter })
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const search = (value: string) => fireEvent.change(screen.getByRole('searchbox'), { target: { value } })

test('展示中心只列出能直接體驗的版本，每個 ID 和路徑都唯一', () => {
  open()
  expect(screen.getByRole('link', { name: '互動式網站展示中心' })).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('形象網站')
  expect(screen.queryByText('即將推出')).toBeNull()
  expect(screen.getAllByRole('article')).toHaveLength(brands.length)
  expect(new Set(demos.map(demo => demo.id)).size).toBe(demos.length)
  expect(new Set(demos.map(demo => demo.path)).size).toBe(demos.length)
  const links = within(screen.getByRole('region', { name: '展示作品' })).getAllByRole('link')
  expect(links.map(link => link.getAttribute('href'))).toEqual(brands.map(demo => demo.path))
  brands.forEach((demo, index) => {
    expect(within(links[index].closest('article')!).getByRole('link', { name: '體驗 ' + demo.name })).toBe(links[index])
  })
})

test('關鍵字可跨產業、品牌、展示內容搜尋，忽略大小寫並與類型交集', () => {
  open()
  search('  耳機  ONE 規格 ')
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('聆 One')
  click('美業形象')
  expect(screen.getByText('本次篩選沒有結果')).toBeTruthy()
  click('清除搜尋')
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('霧白 ATELIER')
  click('全部')
  expect(screen.getAllByRole('article')).toHaveLength(brands.length)
})

test('進階篩選可組合、收合與一次重設', () => {
  open()
  click('進階篩選')
  const values = ['美容', '法式', '象牙白', '沉浸長頁', '文章閱讀']
  // 「細分類型」下拉只在手機顯示（桌機用分頁），這裡只驗證進階篩選本身
  const selects = screen.getAllByRole('combobox').filter(select => !select.closest('.tab-filter'))
  expect(selects).toHaveLength(values.length)
  selects.forEach((select, i) => fireEvent.change(select, { target: { value: values[i] } }))
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('霧白 ATELIER')
  fireEvent.change(selects[4], { target: { value: '產品規格' } })
  fireEvent.click(screen.getByRole('button', { name: /進階篩選/ }))
  expect(screen.queryByRole('combobox')).toBeNull()
  expect(screen.queryByRole('article')).toBeNull()
  click('清除所有條件')
  expect(screen.getAllByRole('article')).toHaveLength(brands.length)
})

test('頁首只留站名連結，作品只提供體驗入口', () => {
  open()
  const header = within(screen.getByRole('banner'))
  expect(header.getAllByRole('link')).toHaveLength(1)
  expect(header.getByRole('link', { name: '互動式網站展示中心' }).getAttribute('href')).toBe('/')
  expect(header.queryByRole('button')).toBeNull()
  for (const card of screen.getAllByRole('article')) {
    expect(within(card).queryByRole('button')).toBeNull()
    expect(within(card).getByRole('link', { name: /^體驗 / })).toBeTruthy()
  }
})

test('瀏覽、搜尋和篩選不讀寫瀏覽器儲存空間', () => {
  const read = vi.spyOn(Storage.prototype, 'getItem')
  const write = vi.spyOn(Storage.prototype, 'setItem')
  open()
  search('耳機')
  click('產品形象')
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('聆 One')
  click('清除所有條件')
  expect(read).not.toHaveBeenCalled()
  expect(write).not.toHaveBeenCalled()
})

test('切換網站類型與清除條件後，站名仍可回到首頁', () => {
  open()
  fireEvent.click(screen.getByRole('link', { name: '預約系統' }))
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('預約系統')
  fireEvent.click(screen.getByRole('link', { name: '形象網站' }))
  click('產品形象')
  click('清除所有條件')
  expect(screen.getAllByRole('article')).toHaveLength(brands.length)
  expect(screen.getByRole('link', { name: '互動式網站展示中心' }).getAttribute('href')).toBe('/')
})

test('形象網站篩選只列出仍在展示的內容', () => {
  open()
  click('進階篩選')
  const options = screen.getByRole('combobox', { name: '展示內容' }).textContent
  expect(options).toContain('展覽')
  expect(options).not.toMatch(/預約|預購|訂房|訂位|選位|掛號|報名|試算|預覽|推薦|計時/)
  search('調酒 吧台故事')
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('紅幕酒吧 Rouge')
})

test('首頁與查詢頁直接提供目錄及搜尋，不插入輪播', () => {
  for (const path of ['/', '/?q=耳機']) {
    const view = render(<MemoryRouter initialEntries={[path]}><PortalPage /></MemoryRouter>)
    expect(screen.getByRole('banner').nextElementSibling).toBe(screen.getByRole('main'))
    expect(screen.getByRole('searchbox')).toHaveProperty('value', path === '/' ? '' : '耳機')
    expect(screen.queryByRole('region', { name: '精選作品' })).toBeNull()
    view.unmount()
  }
})

test('桌機類型目錄常駐，體驗連結保留原名並提供版面與風格說明', () => {
  open()
  expect(screen.queryByRole('button', { name: '網站類型' })).toBeNull()
  const links = within(screen.getByRole('navigation', { name: '網站類型' })).getAllByRole('link')
  expect(links).toHaveLength(directory.length)
  expect(links[0].getAttribute('aria-current')).toBe('page')
  const card = screen.getByRole('link', { name: '體驗 霧白 ATELIER', description: /法式.*沉浸長頁/ })
  expect(card.getAttribute('aria-describedby')).toBe('caption-salon-01')
})

test('窄螢幕的左側選單可透過遮罩或切換類型收起，關閉後回到觸發按鈕', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
  open()
  const trigger = screen.getByRole('button', { name: '網站類型' })
  const drawer = document.getElementById(trigger.getAttribute('aria-controls')!) as HTMLDialogElement
  // jsdom 尚未實作原生對話框，實機另驗證 Esc 與焦點圈限。
  drawer.showModal = () => { drawer.open = true }
  drawer.close = () => {
    drawer.open = false
    drawer.dispatchEvent(new Event('close'))
  }
  fireEvent.click(trigger)
  expect(screen.getByRole('dialog', { name: '網站類型' })).toBe(drawer)
  expect(document.activeElement).toBe(screen.getByRole('link', { name: '形象網站' }))
  fireEvent.click(drawer)
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(trigger)
  fireEvent.click(trigger)
  fireEvent.click(screen.getByRole('link', { name: '預約系統' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByRole('heading', {level: 1}).textContent).toBe('預約系統')
  expect(document.activeElement).toBe(trigger)
  fireEvent.click(trigger)
  expect(document.activeElement).toBe(screen.getByRole('link', { name: '預約系統' }))
  click('關閉網站類型')
  expect(drawer.open).toBe(false)
})

test('本類無結果才提供保留關鍵字的其他類型，清除原先篩選', () => {
  open()
  click('美業形象')
  search('日向小宅')
  expect(screen.getByRole('status').textContent).toBe('共 0 件作品')
  expect(screen.getByText('以下類型有符合關鍵字的作品。')).toBeTruthy()
  const route = screen.getByRole('link', { name: '房地產（1）' })
  expect(route.getAttribute('href')).toBe('/?type=property&q=' + encodeURIComponent('日向小宅'))
  fireEvent.click(route)
  expect(screen.getByRole('searchbox')).toHaveProperty('value', '日向小宅')
  expect(screen.getByRole('link', { name: '體驗 日向小宅 HINATA' })).toBeTruthy()
  expect(screen.queryByText('沒有符合條件的網站')).toBeNull()
})

test('同類別也能保留關鍵字並解除篩選，真正沒有結果時顯示原說明', () => {
  open()
  search('耳機 ＯＮＥ')
  click('美業形象')
  fireEvent.click(screen.getByRole('link', { name: '清除篩選，查看形象網站（1）' }))
  expect(screen.getByRole('link', { name: '體驗 聆 One' })).toBeTruthy()
  search('找不到這間店')
  expect(screen.getByText('沒有符合條件的網站')).toBeTruthy()
  expect(screen.getByText('試試其他關鍵字，或清除篩選條件。')).toBeTruthy()
  expect(within(screen.getByRole('region', { name: '展示作品' })).queryByRole('link')).toBeNull()
})
