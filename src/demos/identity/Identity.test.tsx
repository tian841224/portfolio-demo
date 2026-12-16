import { testViewport } from '../testViewport.ts'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from '../../App.tsx'
import Aoba from './Aoba.tsx'
import Brasa from './Brasa.tsx'
import Hanahi from './Hanahi.tsx'
import Luma from './Luma.tsx'

testViewport(390)

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => fireEvent.click(button(name))
test.each([
  ['brasa', '炭火料理', '餐飲形象'],
  ['luma', '旅宿', '旅宿形象'],
  ['aoba', '牙醫', '醫療形象'],
  ['hanahi', '花束', '花藝形象'],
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

test.each([
  [Brasa, 'brasa', ['番茄清湯・羅勒油', '青豆冷湯・薄荷', '晚餐從午後三點生火']],
  [Luma, 'luma', ['潮聲雙人房', '樹影雙人房', '暖木家庭套房', '半島散步圖']],
  [Aoba, 'aoba', ['林禾安', '周以晴', '徐樹文', '初診須知', '先約好暫停的手勢']],
  [Hanahi, 'hanahi', ['暮粉', '朝陽', '莓果', '緞帶拆開以後']],
] as const)('%s 進站就能閱讀各項介紹和聯絡資料', (Page, slug, copy) => {
  render(<Page />, { wrapper: MemoryRouter })
  const main = screen.getByRole('main')
  for (const name of copy) expect(main.textContent).toContain(name)
  expect(document.querySelector('select,input,form,textarea')).toBeNull()
  expect(document.body.textContent).not.toMatch(/預約|預訂|預覽|訂位|試算|掛號|報名|取花單/)
  expect(screen.getByLabelText('聯絡資訊（示意）').textContent).toContain('hello@' + slug + '.example')
})

test.each([
  [Brasa, ['週二至週日', '17:30', '22:30']],
  [Luma, ['入住', '15:00', '退房', '11:00']],
  [Aoba, ['週一至週六', '09:00', '18:30', '週日休診']],
  [Hanahi, ['枝日花室', '週二休息']],
] as const)('%s 在頁內列出品牌聯絡方式和到訪資訊', (Page, facts) => {
  render(<Page />, { wrapper: MemoryRouter })
  const contact = document.getElementById('contact')!
  for (const text of facts) expect(contact.textContent).toContain(text)
  expect(contact.querySelectorAll('address')).toHaveLength(1)
  fireEvent.click(within(contact).getByRole('button', { name: /回頁首/ }))
  expect(document.activeElement?.id).toBe('site-top')
})
