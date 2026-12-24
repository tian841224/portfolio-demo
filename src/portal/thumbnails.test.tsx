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
  expect(directory.find(type=>type.id === 'booking')!.entries.map(entry=>entry.id)).toEqual(['pos-salon', 'booking-frame'])
  expect(directory.find(type => type.id === 'dashboard')!.entries.map(entry => entry.id)).toEqual(['dashboard-dispatch', 'dashboard-tide'])
  expect(directory.find(type => type.id === 'course')!.entries.map(entry => entry.id)).toEqual(['course-hue'])
  expect(directory.flatMap(type => type.entries)).toHaveLength(demos.length)
  expect(entries.slice(0, 7).map(entry => entry.id))
    .toEqual(['salon-01', 'product-01', 'studio-01', 'brasa-01', 'luma-01', 'aoba-01', 'hanahi-01'])
})

test('目錄的七個主要入口與兩個延伸類型均可瀏覽，收起時保留目前類型', () => {
  open()
  const navigation = within(screen.getByRole('navigation', { name: '網站類型' }))
  const names = () => navigation.getAllByRole('link').map(link => link.textContent)
  expect(names()).toEqual(['形象網站', '購物網站8', 'POS 系統4', '預約系統2', '後台管理2', '線上課程1', 'AI 助理'])
  fireEvent.click(navigation.getByRole('button', { name: '更多類型' }))
  expect(names().slice(7)).toEqual(['房地產', '個人作品集'])
  fireEvent.click(navigation.getByRole('link', { name: '房地產' }))
  fireEvent.click(navigation.getByRole('button', { name: '收起類型' }))
  expect(navigation.getByRole('link', { name: '房地產' }).getAttribute('aria-current')).toBe('page')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('房地產')
})

test('尚未上線的類型只顯示流程、版型與規劃狀態，不提供空的體驗連結', () => {
  open('/?type=ai-chat')
  expect(screen.getByText('規劃中，尚未開放操作')).toBeTruthy()
  expect(screen.getByText('提出問題')).toBeTruthy()
  expect(screen.getByText(/浮動客服/)).toBeTruthy()
  expect(screen.queryByRole('article')).toBeNull()
  fireEvent.click(screen.getByRole('link', { name: '形象網站' }))
  expect(screen.getAllByRole('article')).toHaveLength(23)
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

test('舊點餐分類書籤顯示整合後的 POS 目錄，預約系統可切換美髮和影城',()=>{
  open('/?type=ordering')
  expect(screen.getAllByRole('article')).toHaveLength(4)
  expect(screen.queryByRole('link',{name:'點餐系統'})).toBeNull()
  fireEvent.click(screen.getByRole('link',{name:'預約系統'}))
  expect(screen.getAllByRole('article')).toHaveLength(2)
  expect(screen.getByRole('link',{name:'體驗 LUNE 髮藝'}).getAttribute('href')).toBe('/demos/pos/salon')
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
