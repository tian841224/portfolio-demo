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

test('每個主題只屬於一個類型，39 個作品都收錄在形象網站', () => {
  expect(directory.flatMap(item => item.categories).sort()).toEqual(Object.keys(categories).sort())
  const entries = directory.find(item => item.id === 'identity')!.entries
  expect(entries).toHaveLength(39)
  expect(entries.slice(0, 9).map(entry => entry.id))
    .toEqual(['salon-01', 'product-01', 'studio-01', 'brasa-01', 'luma-01', 'pace-01', 'aoba-01', 'hanahi-01', 'arc-01'])
})

test('目錄的六個主要入口與四個延伸類型均可瀏覽，收起時保留目前類型', () => {
  open()
  const navigation = within(screen.getByRole('navigation', { name: '網站類型' }))
  const names = () => navigation.getAllByRole('link').map(link => link.textContent)
  expect(names()).toEqual(['形象網站', '購物網站', 'POS 系統', '點餐系統', 'AI 助理', '預約系統'])
  fireEvent.click(navigation.getByRole('button', { name: '更多類型' }))
  expect(names().slice(6)).toEqual(['後台管理', '房地產', '線上課程', '個人作品集'])
  fireEvent.click(navigation.getByRole('link', { name: '房地產' }))
  fireEvent.click(navigation.getByRole('button', { name: '收起類型' }))
  expect(navigation.getByRole('link', { name: '房地產' }).getAttribute('aria-current')).toBe('page')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('房地產')
})

test('尚未上線的類型只顯示流程、版型與規劃狀態，不提供空的體驗連結', () => {
  open('/?type=shop')
  expect(screen.getByText('規劃中，尚未開放操作')).toBeTruthy()
  expect(screen.getByText('加入購物車')).toBeTruthy()
  expect(screen.getByText(/日系生活/)).toBeTruthy()
  expect(screen.queryByRole('article')).toBeNull()
  fireEvent.click(screen.getByRole('link', { name: '形象網站' }))
  expect(screen.getAllByRole('article')).toHaveLength(demos.length)
})

test('從產品細分類回到全部可直接開啟所有品牌，封面使用主圖和情境照', () => {
  open('/?category=product')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('形象網站')
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(5)
  expect(screen.getByRole('heading', { name: '聆 One' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: '全部' }))
  for (const card of screen.getAllByRole('article')) {
    expect(card.querySelectorAll('img')).toHaveLength(2)
    expect(card.querySelectorAll('img')[1].getAttribute('loading')).toBe('lazy')
    expect(within(card).getByRole('link').getAttribute('href')).toMatch(/^\/demos\/brand\//)
  }
})
