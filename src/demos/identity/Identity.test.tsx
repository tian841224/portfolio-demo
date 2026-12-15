import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from '../../App.tsx'
import Aoba from './Aoba.tsx'
import Arc from './Arc.tsx'
import Brasa from './Brasa.tsx'
import Hanahi from './Hanahi.tsx'
import Luma from './Luma.tsx'
import Pace from './Pace.tsx'

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => fireEvent.click(button(name))
const select = (name: string, value: number) => fireEvent.change(screen.getByRole('combobox', { name }), { target: { value } })
const preview = (name: string) => screen.getByRole('dialog', { name }).textContent

test.each([
  ['brasa', '炭火料理', '餐飲形象'],
  ['luma', '旅宿', '旅宿形象'],
  ['pace', '跑團', '運動形象'],
  ['aoba', '牙醫', '醫療形象'],
  ['hanahi', '花束', '花藝形象'],
  ['arc', '租車', '汽車形象'],
])('以行業關鍵字找到 %s，返回保留條件，圖片支援子路徑', async (site, keyword, category) => {
  vi.stubEnv('BASE_URL', '/sub/')
  render(<MemoryRouter initialEntries={['/?q=' + keyword]}><App /></MemoryRouter>)
  click(category)
  const link = within(screen.getByRole('article')).getByRole('link')
  expect(link.getAttribute('href')).toBe('/demos/brand/' + site)
  expect(link.querySelector('img')!.getAttribute('src')).toContain('/sub/identity/' + site + '/')
  fireEvent.click(link)
  const back = await screen.findByRole('link', { name: '← 返回展示中心' }, { timeout: 4000 })
  expect(document.querySelector('header img')!.getAttribute('src')).toContain('/sub/identity/' + site + '/')
  fireEvent.click(back)
  expect(screen.getByRole('searchbox')).toHaveProperty('value', keyword)
  expect(button(category).getAttribute('aria-pressed')).toBe('true')
})

test('炭室的套餐、時段與人數帶入訂位，關閉後可重新選取', () => {
  render(<Brasa />, { wrapper: MemoryRouter })
  click('田園晚餐')
  expect(screen.getByText('青豆冷湯・薄荷')).toBeTruthy()
  select('用餐人數', 3)
  select('入席時間', 2)
  click(/確認訂位/)
  expect(preview('訂位預覽')).toMatch(/20:00，4 位。已選田園晚餐，合計 NT\$ 6,720/)
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.activeElement).toBe(button(/確認訂位/))
  click('炭火晚餐')
  click(/確認訂位/)
  expect(preview('訂位預覽')).toContain('NT$ 9,120')
})

test('澄隅根據入住人數切換可用房型，最晚入住日搭配五晚也有退房日', () => {
  render(<Luma />, { wrapper: MemoryRouter })
  select('入住日期', 8)
  select('住宿晚數', 4)
  select('入住人數', 3)
  expect(button(/潮聲雙人房/)).toHaveProperty('disabled', true)
  expect(button(/暖木家庭套房/).getAttribute('aria-pressed')).toBe('true')
  click(/預訂 5 晚/)
  expect(preview('住宿預覽')).toContain('4 人，5 晚 NT$ 46,000')
  expect(preview('住宿預覽')).not.toContain('undefined')
  click('知道了')
  select('入住人數',1)
  click(/樹影雙人房/)
  expect(button(/預訂 5 晚/).textContent).toContain('NT$ 24,000')
})

test('跑團篩選後報名次週場次，選擇的課程、時間及集合點一致', () => {
  render(<Pace />, { wrapper: MemoryRouter })
  click('進階')
  expect(screen.queryByText('日落輕鬆跑')).toBeNull()
  const second = within(screen.getByRole('group',{ name:'開跑日期' })).getAllByRole('button')[1]
  fireEvent.click(second)
  click(/報名試跑/)
  expect(preview('試跑報名預覽')).toContain(second.textContent)
  expect(preview('試跑報名預覽')).toMatch(/臺北田徑場集合。操場間歇跑/)
})

test('青禾不可選已滿時段，換日期或科別時清除舊時段', () => {
  render(<Aoba />, { wrapper: MemoryRouter })
  expect(button(/已滿/)).toHaveProperty('disabled', true)
  click('09:30')
  expect(button('確認掛號')).toHaveProperty('disabled', false)
  fireEvent.click(within(screen.getByRole('group', { name:'門診日期' })).getAllByRole('button')[1])
  expect(button('確認掛號')).toHaveProperty('disabled', true)
  click('09:30')
  click('兒童牙科')
  expect(button('確認掛號')).toHaveProperty('disabled', true)
  click('10:00')
  click('確認掛號')
  expect(preview('掛號預覽')).toMatch(/兒童牙科，周以晴 醫師.*10:00/)
})

test('枝日更換花色、卡片和花束大小後顯示對應預覽', () => {
  render(<Hanahi />, { wrapper: MemoryRouter })
  click('朝陽')
  click('小束')
  select('03　挑一句卡片祝福', 2)
  expect(screen.getByRole('img', { name:'朝陽花束' }).getAttribute('src')).toMatch(/sun.webp$/)
  click(/預覽取花單/)
  expect(preview('花禮預覽')).toMatch(/朝陽・小束，NT\$ 980.*想把路上看見的春天送給你/)
})

test('弧線首尾車款可循環切換，試算和展間同步顯示', () => {
  render(<Arc />, { wrapper: MemoryRouter })
  click('上一款車')
  expect(screen.getByRole('heading', { level:1 }).textContent).toBe('Huracán')
  click('下一款車')
  expect(screen.getByRole('heading', { level:1 }).textContent).toBe('Panamera')
  click('R8')
  expect(screen.getByRole('heading', { level:1 }).textContent).toBe('R8')
  select('取車日期',6)
  select('取車據點',1)
  select('租期',6)
  click(/預覽租車單/)
  expect(preview('租車預覽')).toMatch(/R8，台中展間.*7 天合計 NT\$ 138,600/)
})
