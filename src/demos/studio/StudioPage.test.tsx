import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { App } from '../../App.tsx'
import StudioPage from './StudioPage.tsx'

afterEach(cleanup)

function open() {
  render(<StudioPage />, { wrapper: MemoryRouter })
  // jsdom 沒有原生對話框方法，僅替本次掛載的元素補上開合行為。
  const dialog = document.querySelector('dialog')!
  dialog.showModal = () => { dialog.open = true }
  dialog.close = () => {
    dialog.open = false
    dialog.dispatchEvent(new Event('close'))
  }
}

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

test('從企業形象開啟汐序，返回保留篩選', async () => {
  render(<MemoryRouter initialEntries={['/?category=company']}><App /></MemoryRouter>)
  fireEvent.click(screen.getByRole('link', { name: '體驗 汐序建築 SEVRA' }))
  await screen.findByRole('heading', { name: 'SEVRA' })
  fireEvent.click(screen.getByRole('link', { name: '← 返回展示中心' }))
  expect(screen.getAllByRole('article')).toHaveLength(5)
  expect(screen.getByRole('link', { name: '體驗 汐序建築 SEVRA' })).toBeTruthy()
  expect(screen.getByRole('button', { name: '企業形象' }).getAttribute('aria-pressed')).toBe('true')
})

test('封面支援向前循環、鍵盤、縮圖與觸控滑動', () => {
  open()
  click('上一件作品')
  expect(screen.getByRole('button', { name: '查看赤土迴廊' })).toBeTruthy()
  const hero = screen.getByRole('banner')
  fireEvent.keyDown(hero, { key: 'ArrowRight' })
  expect(screen.getByRole('button', { name: '查看潮界之屋' })).toBeTruthy()
  click('切換至杉間茶席')
  expect(screen.getByRole('button', { name: '切換至杉間茶席' }).getAttribute('aria-pressed')).toBe('true')
  fireEvent.touchStart(hero, { touches: [{ clientX: 280, clientY: 150 }] })
  fireEvent.touchEnd(hero, { changedTouches: [{ clientX: 90, clientY: 135 }] })
  expect(screen.getByRole('button', { name: '查看赤土迴廊' })).toBeTruthy()
})

test('從清單開啟案例、預覽初談清單，可重選或關閉', () => {
  open()
  click('清單')
  expect(screen.getByRole('button', { name: '清單' }).getAttribute('aria-pressed')).toBe('true')
  click('開啟杉間茶席詳情')
  expect(screen.getByRole('dialog', { name: '杉間茶席' }).textContent).toContain('嘉義・阿里山')
  click('洽詢相似計畫')
  click('預覽初談清單')
  expect(screen.getByRole('status').textContent).toContain('來客動線')
  click('重新選擇')
  click('住宅 潮界之屋')
  click('預覽初談清單')
  expect(screen.getByRole('status').textContent).toContain('同住人數')
  expect(screen.queryByRole('textbox')).toBeNull()
  click('關閉')
  expect(screen.queryByRole('dialog')).toBeNull()
  click('圖集')
  expect(screen.getByRole('button', { name: '圖集' }).getAttribute('aria-pressed')).toBe('true')
})
