import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from './App.tsx'

vi.mock('./demos/registry.ts', async importOriginal => {
  const original = await importOriginal<typeof import('./demos/registry.ts')>()
  const { lazy } = await import('react')
  const pending = lazy<() => null>(() => new Promise(() => {}))
  return {
    ...original,
    demos: original.demos.map(demo => demo.path === '/demos/property/hinata' ? { ...demo, Page: pending } : demo),
  }
})

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })

test('直達作品時先等候，載入較慢才提供返回分類的文字提示', async () => {
  render(
    <MemoryRouter initialEntries={['/demos/property/hinata?unit=B7&room=bedroom']}>
      <App />
    </MemoryRouter>,
  )
  await wait(180)
  expect(screen.queryByRole('status')).toBeNull()
  await wait(480)
  expect(screen.getByRole('status').textContent).toContain('日向小宅')
  const link = screen.getByRole('link', { name: '← 返回展示中心' })
  expect(link.getAttribute('href')).toBe('/?type=property')
  fireEvent.click(link)
  expect(screen.queryByText(/正在載入/)).toBeNull()
  expect(screen.getByRole('heading', { name: '房地產', level: 1 })).toBeTruthy()
  expect(document.activeElement?.id).toBe('work-property-hinata')
})

test('從目錄開啟慢速作品時保留既有的畫面和查詢條件', async () => {
  render(
    <MemoryRouter initialEntries={['/?type=property&q=HINATA']}>
      <App />
    </MemoryRouter>,
  )
  const link = screen.getByRole('link', { name: /體驗 日向小宅/ })
  fireEvent.click(link)
  await wait(900)
  expect(link.isConnected).toBe(true)
  expect(screen.getByRole('searchbox')).toHaveProperty('value', 'HINATA')
  expect(screen.queryByText(/正在載入/)).toBeNull()
})
