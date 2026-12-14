import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary.tsx'

function Broken(): never {
  throw new Error('chunk failed')
}

test('Demo 載入失敗時顯示說明與重新整理', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})

  render(
    <ErrorBoundary>
      <Broken />
    </ErrorBoundary>,
  )

  expect(screen.getByText('頁面載入失敗。')).toBeTruthy()
  expect(screen.getByRole('button', { name: '重新整理' })).toBeTruthy()
})
