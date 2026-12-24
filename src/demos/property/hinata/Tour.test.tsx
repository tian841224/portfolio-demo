import { MemoryRouter } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { bearing } from './bearing'
import { entrance } from './floorplan'
import Hinata from './Hinata'
import Plan from './Plan'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('平面圖跟著鏡頭位置與方位更新，切換房型不會重複鏡射', () => {
  const select = vi.fn()
  const east = entrance('east')
  const west = entrance('west', 3)
  const { container, rerender } = render(
    <Plan
      layout="east"
      rooms={['客廳', '餐廚', '主臥', '書房', '衛浴']}
      room={east.room}
      pose={east}
      onSelect={select}
    />,
  )
  const transform = () => container.querySelector('.hi-bearing g')?.getAttribute('transform')
  expect(transform()).toContain(`translate(${east.x} ${east.z})`)
  fireEvent.click(screen.getByRole('button', { name: '衛浴' }))
  expect(select).toHaveBeenCalledWith(4)
  rerender(
    <Plan
      layout="west"
      rooms={['客廳', '餐廚', '主臥', '次臥', '衛浴']}
      room={west.room}
      pose={west}
      onSelect={select}
    />,
  )
  expect(transform()).toBe(`translate(${west.x} ${west.z}) rotate(${(west.yaw * 180) / Math.PI})`)
  expect(screen.getByRole('button', { name: '次臥' }).getAttribute('aria-pressed')).toBe('true')
})

test('兩種戶型的視錐皆會被客廳隔牆裁切，但能穿過門口', () => {
  for (const layout of ['east', 'west'] as const) {
    const pose = {
      x: layout === 'east' ? 180 : 220,
      z: 80,
      yaw: layout === 'east' ? Math.PI / 2 : -Math.PI / 2,
      pitch: 0,
      room: 0,
    }
    const distance = (z: number) => Math.hypot(...bearing(layout, { ...pose, z })[21])
    expect(distance(80)).toBeCloseTo(30, 1)
    expect(distance(130)).toBeCloseTo(64)
  }
})

test('沒有 WebGL 的裝置可直接操作照片與原本的房間熱點', () => {
  vi.stubGlobal('WebGL2RenderingContext', undefined)
  render(
    <MemoryRouter>
      <Hinata />
    </MemoryRouter>,
  )
  expect(screen.getByRole('button', { name: '3D 漫遊' })).toHaveProperty('disabled', true)
  expect(screen.getByRole('button', { name: '空間照片' }).getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(screen.getByRole('button', { name: '主臥' }))
  expect(screen.getByAltText('朝木・主臥空間示意')).toBeTruthy()
})
