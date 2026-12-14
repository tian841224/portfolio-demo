import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from './App.tsx'

// 模擬 Demo 的 chunk 還在下載
vi.mock('./demos/brand/SalonPage.tsx', () => new Promise(() => {}))

afterEach(cleanup)

test('Demo 下載完成前保留原畫面，不出現空白畫面', async () => {
  render(
    <MemoryRouter initialEntries={['/demos/brand']}>
      <App />
    </MemoryRouter>,
  )

  await act(async () => {
    fireEvent.click(screen.getByRole('link', { name: '體驗 美業形象網站' }))
  })

  expect(screen.getByRole('region', { name: '形象網站版型' })).toBeTruthy()
})
