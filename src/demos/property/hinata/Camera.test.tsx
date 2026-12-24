import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigationType } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import type { ComponentProps } from 'react'
import type RoomWalk from './RoomWalk'
import Hinata from './Hinata'

vi.mock('./RoomWalk', () => ({
  default: ({ initialPose, onMove, onUnavailable }: ComponentProps<typeof RoomWalk>) => (
    <>
      <button onClick={() => onMove({ ...initialPose!, x: 167, z: 165, room: 1 })}>步入餐廚</button>
      <button onClick={onUnavailable}>失去繪圖環境</button>
    </>
  ),
}))

function Status() {
  const location = useLocation()
  return (
    <output data-testid="route">
      {useNavigationType()}
      {location.search}
    </output>
  )
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('載入中選房、跨房更新網址，同房來回保留座標，失去 WebGL 降級至當前照片', async () => {
  vi.stubGlobal('WebGL2RenderingContext', class {})
  const { container } = render(
    <MemoryRouter>
      <Hinata />
      <Status />
    </MemoryRouter>,
  )
  const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
  const route = () => screen.getByTestId('route').textContent
  const marker = () => container.querySelector('.hi-bearing g')?.getAttribute('transform')
  press('3D 漫遊')
  press('走廊')
  expect(route()).toContain('room=hall')
  fireEvent.click(await screen.findByRole('button', { name: '步入餐廚' }, { timeout: 4000 }))
  expect(route()).toMatch(/^REPLACE.*room=dining/)
  expect(marker()).toContain('translate(167 165)')
  press('空間照片')
  expect(screen.getByAltText('朝木・餐廚空間示意')).toBeTruthy()
  press('3D 漫遊')
  expect(marker()).toContain('translate(167 165)')
  press('衛浴')
  press('失去繪圖環境')
  expect(route()).not.toContain('mode=walk')
  expect(screen.getByAltText('朝木・衛浴空間示意')).toBeTruthy()
})
