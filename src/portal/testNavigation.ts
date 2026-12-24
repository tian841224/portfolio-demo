import { fireEvent, screen, waitFor } from '@testing-library/react'
import { expect } from 'vitest'

// React 的路由切換會保留舊目錄，直到新作品載入。等待這個連結卸載，
// 避免每輪查詢新頁面時都重新計算整份目錄的可及名稱。
export async function openDemoLink(name: string) {
  const link = screen.getByRole('link', { name })
  fireEvent.click(link)
  await waitFor(() => expect(link.isConnected).toBe(false), { timeout: 3500 })
}
