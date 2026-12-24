import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import Roster from './Roster'
import { storageKey } from './model'

afterEach(() => {
  cleanup()
  sessionStorage.removeItem(storageKey)
})
function renderRoute(query: string) {
  return render(
    <MemoryRouter initialEntries={['/demos/dashboard/roster?' + query]}>
      <Roster />
    </MemoryRouter>,
  )
}
test('代班邀請由員工回覆，重新載入後可用店長身分核准並查看處理結果', async () => {
  const first = renderRoute('view=requests&person=0&panel=request&id=102')
  const dialog = screen.getByRole('dialog')
  fireEvent.click(within(dialog).getByRole('button', { name: '答應代班' }))
  expect(JSON.parse(sessionStorage.getItem(storageKey)!).actions).toEqual([{ type: 'accept', id: 102, person: 0 }])
  first.unmount()
  renderRoute('view=inbox&panel=request&id=102')
  fireEvent.click(screen.getByRole('button', { name: '核准代班' }))
  expect(await screen.findByText('已核准')).toBeDefined()
  expect(JSON.parse(sessionStorage.getItem(storageKey)!).actions.at(-1)).toMatchObject({ type: 'approve', id: 102 })
})

test('無關人員無法透過網址開啟同事的補登單，失效連結可回個人頁', () => {
  renderRoute('view=requests&person=0&panel=request&id=101')
  const dialog = screen.getByRole('dialog')
  expect(dialog.textContent).not.toContain('沈楷文')
  fireEvent.click(within(dialog).getByText('返回我的申請'))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByText('等你回覆')).toBeDefined()
})

test('原始連結可開店長補人面板，職務或同時段衝突不能指派', () => {
  renderRoute('view=week&panel=plan&id=35')
  const panel = within(screen.getByRole('dialog'))
  expect(panel.getByText('吳以棠').closest('button')?.disabled).toBe(true)
  expect(panel.getByText('沈楷文').closest('button')?.disabled).toBe(true)
  fireEvent.click(panel.getByText('林士凱'))
  expect(screen.getByText('42 段皆有人值班')).toBeDefined()
  fireEvent.click(screen.getByText(/預覽發布/))
  fireEvent.click(screen.getByText('確認發布'))
  expect(JSON.parse(sessionStorage.getItem(storageKey)!).actions.at(-1)).toEqual({ type: 'publish', week: 0 })
})
