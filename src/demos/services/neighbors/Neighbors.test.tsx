import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test, afterEach } from 'vitest'
import Neighbors from './Neighbors'
import { store } from './model'

const route = (query: string) =>
  render(
    <MemoryRouter initialEntries={['/demos/services/neighbors?' + query]}>
      <Neighbors />
    </MemoryRouter>,
  )
const dialog = () => within(screen.getByRole('dialog'))
const saved = () => JSON.parse(sessionStorage.getItem(store)!).actions

afterEach(() => {
  cleanup()
  sessionStorage.removeItem(store)
})

test('直接開啟別戶的件號或預約不會揭露對方的身分和內容', () => {
  const first = route('view=parcels&unit=1&sheet=parcel&id=715')
  expect(dialog().getByText('找不到這筆紀錄')).toBeDefined()
  expect(screen.queryByText(/吳以安/, { selector: '.ct-credential *' })).toBeNull()
  first.unmount()
  route('view=spaces&unit=1&sheet=booking&id=156')
  expect(dialog().getByText('找不到這筆紀錄')).toBeDefined()
})

test('住戶只授權一件，撤回後帶著舊憑證重整仍不能交付', () => {
  const first = route('view=home&unit=0&sheet=delegate&id=715')
  fireEvent.click(dialog().getByText('建立代領碼'))
  expect(dialog().getByText('周靖文 的代領碼')).toBeDefined()
  fireEvent.click(dialog().getByText('撤回代領'))
  fireEvent.click(dialog().getByText('確認撤回'))
  expect(saved()).toHaveLength(2)
  first.unmount()
  route('view=counter&sheet=collect&id=715')
  fireEvent.click(dialog().getByText(/舊代領碼/))
  fireEvent.click(dialog().getByText('核對領件碼'))
  expect(dialog().getByRole('alert').textContent).toContain('撤回')
  expect(dialog().queryByText('確認交付')).toBeNull()
  expect(saved()).toHaveLength(2)
})

test('同場地的停用先列出受影響的住戶，未決定前不能直接停用', () => {
  route('view=calendar&room=0&sheet=block&at=18')
  fireEvent.click(dialog().getByText('2 小時'))
  expect(dialog().getByText('影響 2 筆')).toBeDefined()
  expect(dialog().getByText('確認停用').closest('button')?.disabled).toBe(true)
  fireEvent.change(dialog().getByLabelText(/A-802/), { target: { value: '17' } })
  fireEvent.change(dialog().getByLabelText(/B-601/), { target: { value: '-1' } })
  fireEvent.click(dialog().getByText('確認停用'))
  expect(saved().at(-1)).toMatchObject({
    type: 'block',
    from: 18,
    to: 20,
    resolutions: [
      { id: 156, to: 17 },
      { id: 155, to: null },
    ],
  })
})

test('示範時鐘已到最後一天時，顯示排修範圍和可執行的重設入口', () => {
  sessionStorage.setItem(store, JSON.stringify({ version: 1, actions: [{ type: 'advance', to: 117 }] }))
  route('view=service&sheet=job&id=41')
  expect(dialog().getByText(/這個公設已沒有可用時段/)).toBeDefined()
  fireEvent.click(dialog().getByText('重設展示'))
  fireEvent.click(dialog().getByText('確認重設'))
  expect(saved()).toEqual([])
})
