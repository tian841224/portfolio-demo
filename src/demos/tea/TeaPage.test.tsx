import { openDemoLink } from '../../portal/testNavigation.ts'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from '../../App.tsx'
import TeaPage from './TeaPage.tsx'

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

const renderTea = () => render(<TeaPage />, { wrapper: MemoryRouter })

test('山澗以茶園、品茶、沖泡和茶寮四章呈現，只讀本地圖片與示意聯絡資料', () => {
  vi.stubEnv('BASE_URL', '/sub/')
  renderTea()
  for (const name of ['茶園手記', '四時茶譜', '沖泡指南', '山上喝茶']) {
    expect(screen.getByRole('region', { name })).toBeTruthy()
  }
  for (const img of document.images) {
    expect(img.getAttribute('src')).toMatch(/^\/sub\/collection\/tea\/[a-z-]+\.webp$/)
    expect(img.hasAttribute('alt')).toBe(true)
  }
  expect(screen.getByLabelText('聯絡資訊（示意）').textContent).toContain('hello@tea.example')
  expect(document.querySelector('form,select,input,textarea')).toBeNull()
  expect(document.body.textContent).not.toMatch(/預約|訂位|報名|購物車/)
})

test('茶席三景可以前後翻頁，從末幅回到沖茶照', () => {
  renderTea()
  const hero = within(screen.getByRole('banner'))
  const image = () => hero.getByRole('img').getAttribute('src')
  expect(image()).toContain('pour.webp')
  fireEvent.click(hero.getByRole('button', { name: '上一幅風景' }))
  expect(image()).toContain('room.webp')
  fireEvent.click(hero.getByRole('button', { name: '下一幅風景' }))
  expect(image()).toContain('pour.webp')
})

test('選茶杯或按方向鍵，同時改變品茶筆記與三泡時間', () => {
  renderTea()
  const brew = screen.getByRole('region', { name: '沖泡指南' })
  const verify = (name: string, tone: string, note: string, temp: number, times: number[]) => {
    const panel = screen.getByRole('tabpanel', { name: new RegExp(name) })
    expect(panel.textContent).toContain(tone)
    expect(panel.textContent).toContain(note)
    expect(brew.textContent).toContain(name)
    expect(brew.textContent).toContain(temp + '°C')
    const steps = within(brew).getAllByRole('listitem')
    expect(steps.map(item => parseInt(item.querySelector('b')!.textContent!))).toEqual(times)
  }
  const cups = screen.getAllByRole('tab')
  verify('山霧烏龍', '淺金', '梔子花', 90, [50, 40, 60])
  fireEvent.click(cups[1])
  verify('霜前青心', '蜜黃', '熟梨', 95, [60, 45, 65])
  fireEvent.keyDown(cups[1], { key: 'ArrowRight' })
  expect(document.activeElement).toBe(cups[2])
  verify('炭焙熟香', '琥珀', '栗子', 100, [45, 35, 55])
  fireEvent.keyDown(cups[2], { key: 'ArrowRight' })
  expect(document.activeElement).toBe(cups[0])
  brew.scrollIntoView = vi.fn()
  fireEvent.click(screen.getByRole('button', { name: '這款怎麼泡' }))
  expect(brew.scrollIntoView).toHaveBeenCalledOnce()
})

test('從目錄搜尋茶葉進站，返回時保留搜尋與作品焦點', async () => {
  render(<MemoryRouter initialEntries={['/?category=service&q=茶葉']}><App /></MemoryRouter>)
  await openDemoLink('體驗 山澗茶席 SAN')
  fireEvent.click(await screen.findByRole('link', { name: '← 返回展示中心' }))
  expect(screen.getByRole('searchbox')).toHaveProperty('value', '茶葉')
  expect(document.activeElement?.id).toBe('work-tea-01')
})
