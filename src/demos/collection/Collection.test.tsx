import { cleanup, fireEvent, render, screen, within, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { collection, type Slug } from './catalog.ts'
import { stories } from './stories.ts'
import { makePage } from './Page.tsx'
import { App } from '../../App.tsx'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

function open(slug: Slug) {
  const Page = makePage(collection.find(item => item.slug === slug)!)
  render(<Page />, { wrapper: MemoryRouter })
  return within(screen.getByRole('region', { name: stories[slug].action }))
}

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const result = () => screen.getByRole('dialog').textContent

test.each(collection)('$name 使用自身的主圖與細節照，切換章節後可重設體驗', ({ slug }) => {
  vi.stubEnv('BASE_URL', '/sub/')
  const form = open(slug)
  const story = stories[slug]
  const images = screen.getAllByRole('img')
  for (const img of images) {
    expect(img.getAttribute('alt')).toBeTruthy()
    expect(img.getAttribute('src')).toMatch(new RegExp('^/sub/collection/' + slug + '/(cover|detail)\\.webp$'))
  }
  expect(new Set(images.map(img => img.getAttribute('src'))).size).toBe(2)
  click(story.chapters[1][0])
  expect(screen.getByRole('heading', { name: story.chapters[1][0] })).toBeTruthy()
  expect(form.getAllByRole('button').length).toBeGreaterThan(1)
  click('重新開始')
})

test('搜尋與分類保留，回到剛才瀏覽的作品', async () => {
  render(<MemoryRouter initialEntries={['/?category=culture&q=爵士']}><App /></MemoryRouter>)
  fireEvent.click(screen.getByRole('link', { name: '體驗 藍調現場 Blue Hour' }))
  fireEvent.click(await screen.findByRole('link', { name: '← 返回展示中心' }))
  expect(screen.getByRole('searchbox')).toHaveProperty('value', '爵士')
  expect(screen.getByRole('button', { name: '藝文形象' }).getAttribute('aria-pressed')).toBe('true')
  expect(document.activeElement).toBe(screen.getByRole('link', { name: '體驗 藍調現場 Blue Hour' }))
})

test('依第二個偏好先選也能完整推薦，切換偏好即時換品', () => {
  const form = open('rill')
  click('加牛奶')
  expect(form.getByRole('status').textContent).toContain('選好兩項')
  click('果酸')
  expect(form.getByRole('status').textContent).toContain('草莓牛奶')
  click('堅果')
  expect(form.getByRole('status').textContent).toContain('黑糖拿鐵')
  click('重新開始')
  expect(form.getByRole('status').textContent).toContain('選好兩項')
})

test('預購空單不可送出，數量上限與金額一致', () => {
  const form = open('levain')
  expect(form.getByRole('button', { name: '預覽取貨單' })).toHaveProperty('disabled', true)
  for (let i = 0; i < 6; i++) click('增加奶油可頌')
  expect(form.getByRole('button', { name: '增加奶油可頌' })).toHaveProperty('disabled', true)
  click('減少奶油可頌')
  click('增加核桃酸種')
  click('預覽取貨單')
  expect(result()).toContain('奶油可頌 × 5、核桃酸種 × 1，共 NT$ 620')
})

test('更換課程或日期移除已額滿時段，訂位依人數計價', () => {
  const form = open('nagi')
  click('19:45')
  fireEvent.change(form.getByLabelText('人數'), { target: { value: '1' } })
  expect(form.getByRole('button', { name: '19:45 額滿' })).toHaveProperty('disabled', true)
  click('預覽預約')
  expect(result()).toContain('12:00，季節握壽司，共 2 人，NT$ 3,600')
})

test('保留座不能選，選滿四個仍能取消，更換場次清空座號', () => {
  const form = open('reel')
  expect(form.getByRole('button', { name: 'A2 已售出' })).toHaveProperty('disabled', true)
  for (const name of ['A1', 'A3', 'A4', 'A5']) click(name)
  expect(form.getByRole('button', { name: 'B1' })).toHaveProperty('disabled', true)
  click('A3')
  expect(form.getByRole('status').textContent).toContain('NT$ 840')
  click('19:00 巷口燈還亮')
  expect(form.getByRole('button', { name: '預覽票根' })).toHaveProperty('disabled', true)
})

test('包船底價固定，餐點按人數收費', () => {
  const form = open('sail')
  fireEvent.change(form.getByRole('slider'), { target: { value: '5' } })
  expect(form.getByRole('status').textContent).toContain('NT$ 6,500')
  fireEvent.click(form.getByRole('checkbox'))
  expect(form.getByRole('status').textContent).toContain('NT$ 8,250')
})

test('運費依重量與體積取大值，有最低收費', () => {
  const form = open('relay')
  fireEvent.change(form.getByRole('slider', { name: '總體積' }), { target: { value: '0.5' } })
  expect(form.getByRole('status').textContent).toContain('1 × NT$ 1,800')
  fireEvent.change(form.getByRole('slider', { name: '總毛重' }), { target: { value: '3500' } })
  click('大阪')
  expect(form.getByRole('status').textContent).toContain('NT$ 11,200')
})

test('換木料與座寬時同步調整金額與總寬', () => {
  const form = open('form')
  fireEvent.click(form.getByRole('button', { name: /胡桃木/ }))
  click('54 cm')
  click('預覽訂製單')
  expect(result()).toContain('含扶手寬 64 cm，訂製價 NT$ 22,100')
})

test('換路線不保留先前勾選的裝備', () => {
  const form = open('ridge')
  fireEvent.click(form.getByRole('checkbox', { name: '防水外套' }))
  click('湖畔兩天')
  expect(form.getByRole('status').textContent).toContain('0 / 5')
  click('檢查清單')
  expect(result()).toContain('帳篷與睡袋')
})

test('泡茶計時可以暫停、換茶重設、到時停止', () => {
  vi.useFakeTimers()
  const form = open('tea')
  const wait = (seconds: number) => act(() => vi.advanceTimersByTime(seconds * 1000))
  click('開始計時')
  wait(10)
  click('暫停')
  wait(10)
  expect(form.getByRole('timer').textContent).toBe('0:45')
  click('繼續')
  click('第二泡')
  wait(2)
  expect(form.getByRole('timer').textContent).toBe('0:40')
  click('開始計時')
  wait(41)
  expect(form.getByRole('status').textContent).toContain('時間到')
  click('再泡一次')
  expect(form.getByRole('timer').textContent).toBe('0:40')
})
