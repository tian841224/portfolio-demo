import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { categories, demos } from '../demos/registry.ts'
import { directory } from './catalog.ts'
import { PortalPage } from './PortalPage.tsx'

afterEach(cleanup)

function open(path = '/') {
  render(<MemoryRouter initialEntries={[path]}><PortalPage /></MemoryRouter>)
}

test('每個主題只屬於一個類型，形象網站收錄 23 件、購物網站 8 件', () => {
  expect(directory.flatMap(item => item.categories).sort()).toEqual(Object.keys(categories).sort())
  const entries = directory.find(item => item.id === 'identity')!.entries
  expect(entries).toHaveLength(23)
  expect(directory.find(type => type.id === 'shop')!.entries).toHaveLength(8)
  expect(directory.find(type => type.id === 'pos')!.entries.map(entry => entry.id))
    .toEqual(['pos-cafe', 'pos-restaurant', 'pos-retail', 'pos-kiosk'])
  expect(directory.find(type => type.id === 'booking')!.entries.map(entry => entry.id))
    .toEqual(['pos-salon', 'booking-frame', 'booking-railpass'])
  expect(directory.find(type => type.id === 'dashboard')!.entries.map(entry => entry.id)).toEqual(['dashboard-dispatch', 'dashboard-tide', 'dashboard-flux'])
  expect(directory.find(type => type.id === 'course')!.entries.map(entry => entry.id)).toEqual(['course-hue', 'course-iris'])
  expect(directory.flatMap(type => type.entries)).toHaveLength(demos.length)
  expect(entries.slice(0, 7).map(entry => entry.id))
    .toEqual(['salon-01', 'product-01', 'studio-01', 'brasa-01', 'luma-01', 'aoba-01', 'hanahi-01'])
})

test('作品類型依目錄順序顯示件數，切換類型後標記目前頁面', () => {
  open()
  const navigation = within(screen.getByRole('navigation', { name: '網站類型' }))
  const available = directory.filter(type => type.entries.length)
  expect(navigation.getAllByRole('link').slice(0, available.length).map(link => link.textContent))
    .toEqual(available.map(type => type.label + (type.id === 'identity' ? '' : type.entries.length)))
  const more = navigation.queryByRole('button', { name: '更多類型' })
  if (more) fireEvent.click(more)
  expect(navigation.getAllByRole('link')).toHaveLength(directory.length)
  fireEvent.click(navigation.getByRole('link', { name: '房地產' }))
  if (more) fireEvent.click(navigation.getByRole('button', { name: '收起類型' }))
  expect(navigation.getByRole('link', { name: '房地產' }).getAttribute('aria-current')).toBe('page')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('房地產')
})

test.each(directory.filter(type => type.id !== 'identity' && type.id !== 'shop'))('從 $label 目錄直接開啟作品，規劃中的類型只顯示流程', type => {
  open('/?type=' + type.id)
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(type.label)
  if (!type.entries.length) {
    expect(screen.getByText('規劃中，尚未開放操作')).toBeTruthy()
    for (const step of type.flow) expect(screen.getByText(step)).toBeTruthy()
    expect(screen.queryByRole('article')).toBeNull()
    return
  }
  expect(screen.queryByText('規劃中，尚未開放操作')).toBeNull()
  expect(screen.getAllByRole('article')).toHaveLength(type.entries.length)
  const tabs = within(screen.getByRole('group', { name: '細分類型' })).getAllByRole('button').map(button => button.textContent)
  for (const demo of type.entries) {
    const link = screen.getByRole('link', { name: '體驗 ' + demo.name })
    expect(link.getAttribute('href')).toBe(demo.path)
    const images = [...link.querySelectorAll('img')]
    expect(images).toHaveLength(2)
    expect(images[0].src).not.toBe(images[1].src)
    expect(images[1].getAttribute('loading')).toBe('lazy')
    expect(demo.industry.some(industry => tabs.includes(industry))).toBe(true)
  }
})

test('從產品細分類回到全部可直接開啟所有品牌，封面使用主圖和情境照', () => {
  open('/?category=product')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('形象網站')
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2)
  expect(screen.getByRole('heading', { name: '聆 One' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: '全部' }))
  for (const card of screen.getAllByRole('article')) {
    expect(card.querySelectorAll('img')).toHaveLength(2)
    expect(card.querySelectorAll('img')[1].getAttribute('loading')).toBe('lazy')
    expect(within(card).getByRole('link').getAttribute('href')).toMatch(/^\/demos\/brand\//)
  }
})

test('購物網站可以依產業瀏覽，展示內容僅列出該類功能', () => {
  open('/?type=shop')
  expect(screen.getAllByRole('article')).toHaveLength(8)
  for (const article of screen.getAllByRole('article')) {
    expect(within(article).getByRole('link').getAttribute('href')).toMatch(/^\/demos\/shop\//)
    expect(article.querySelectorAll('img')).toHaveLength(2)
    expect(article.querySelector('img')!.getAttribute('src')).toMatch(/cover-sm.webp$/)
  }
  const names = () => screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)
  const women = ['晴日 MORI', 'FRIDAY CLUB', '序衣 SÉRIE']
  expect(names().slice(0, 3)).toEqual(women)
  fireEvent.click(screen.getByRole('button', { name: '女裝' }))
  expect(names()).toEqual(women)
  fireEvent.click(screen.getByRole('button', { name: '珠寶' }))
  expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('映澤 ÉCLAT')
  fireEvent.click(screen.getByRole('button', { name: '進階篩選' }))
  const options = screen.getByRole('combobox', { name: '展示內容' }).textContent
  expect(options).toContain('模擬結帳')
  expect(options).not.toContain('現場手記')
})

test('舊點餐書籤可連到 POS，預約系統可切換美髮、鐵路和影城',()=>{
  open('/?type=ordering')
  expect(screen.getAllByRole('article')).toHaveLength(4)
  expect(screen.queryByRole('link',{name:'點餐系統'})).toBeNull()
  fireEvent.click(screen.getByRole('link',{name:'預約系統'}))
  expect(screen.getAllByRole('article')).toHaveLength(3)
  expect(screen.getByRole('link',{name:'體驗 LUNE 髮藝'}).getAttribute('href')).toBe('/demos/pos/salon')
  fireEvent.click(screen.getByRole('button', {name:'鐵路'}))
  expect(screen.getAllByRole('article')).toHaveLength(1)
  expect(screen.getByRole('link',{name:'體驗 米徑 Railpass'}).getAttribute('href')).toBe('/demos/booking/railpass')
  fireEvent.click(screen.getByRole('button', {name:'影城'}))
  expect(screen.getAllByRole('article')).toHaveLength(1)
  const entry = screen.getByRole('link', {name:'體驗 光序影院 FRAME'})
  expect(entry.getAttribute('href')).toBe('/demos/booking/frame')
  expect([...entry.querySelectorAll('img')].map(img => img.getAttribute('src'))).toEqual([
    expect.stringMatching(/systems\/frame-cover\.webp$/), expect.stringMatching(/systems\/frame-detail\.webp$/),
  ])
})

test('後台管理可按物流篩選，再搜尋運輸派車並顯示兩張地圖預覽', () => {
  open('/?type=dashboard')
  fireEvent.click(screen.getByRole('button', { name: '物流' }))
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: '運輸 派車' } })
  expect(screen.getAllByRole('article')).toHaveLength(1)
  const entry = screen.getByRole('link', { name: '體驗 渡線 Dispatch' })
  expect(entry.getAttribute('href')).toBe('/demos/dashboard/dispatch')
  expect([...entry.querySelectorAll('img')].map(img => img.getAttribute('src'))).toEqual([
    expect.stringMatching(/systems\/dispatch-cover\.webp$/), expect.stringMatching(/systems\/dispatch-detail\.webp$/),
  ])
})

test('旅宿後台可從產業與訂房功能找到排房日曆', () => {
  open('/?type=dashboard')
  fireEvent.click(screen.getByRole('button', { name: '旅宿' }))
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: '飯店 訂房' } })
  expect(screen.getAllByRole('article')).toHaveLength(1)
  const entry = screen.getByRole('link', { name: '體驗 泊岸旅宿 TIDE' })
  expect(entry.getAttribute('href')).toBe('/demos/dashboard/tide')
  expect([...entry.querySelectorAll('img')].map(img => img.getAttribute('src'))).toEqual([
    expect.stringMatching(/systems\/tide-cover\.webp$/), expect.stringMatching(/systems\/tide-detail\.webp$/),
  ])
})
