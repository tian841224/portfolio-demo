import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Hire, { key } from './Hire'
const open = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Hire />
    </MemoryRouter>,
  )
const click = (text: string | RegExp) => fireEvent.click(screen.getByText(text, { selector: 'button' }))
const input = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
const confirm = (text: string) =>
  fireEvent.click(within(screen.getByRole('dialog')).getByText(text, { selector: 'button' }))
afterEach(() => {
  cleanup()
  sessionStorage.removeItem(key)
})

test('從面試週曆邀約、應徵者提出改期，已選時段釋出，回到該人重整仍可續約', () => {
  const app = open()
  fireEvent.click(screen.getByLabelText('12/07（一） 11:00 江雲'))
  expect(screen.getByRole('status').textContent).toContain('有其他會議')
  fireEvent.click(screen.getByLabelText('12/07（一） 09:30 可約'))
  click('核對邀請')
  confirm('送出邀請')
  click('切換應徵者回覆')
  expect(screen.queryByText(/主管完成初審/)).toBeNull()
  fireEvent.click(screen.getByText('我想改期'))
  input('希望改至', '1')
  click('提出改期')
  confirm('提出改期')
  click('切換招募方查看')
  app.unmount()
  open('/?view=week&id=D-18')
  expect(screen.getByLabelText('12/07（一） 09:30 可約')).toBeTruthy()
  expect(screen.getByText(/希望改至/)).toBeTruthy()
})

test('兩人各自評核、擬定聘書。外部回覆不會看到內部評語', () => {
  open('/?view=week&id=D-20')
  click('模擬面談完成')
  confirm('開始面試評核')
  input('面談觀察', '能說明打樣限制')
  click('記錄 江雲 的意見')
  expect(screen.queryByText('預覽聘書')).toBeNull()
  input('面談觀察', '有現場組裝經驗')
  click('記錄 羅青 的意見')
  input('每月本薪', '90000')
  expect(screen.getByText('預覽聘書')).toHaveProperty('disabled', true)
  input('每月本薪', '68000')
  click('預覽聘書')
  confirm('送出聘書')
  click('查看應徵者端')
  expect(screen.queryByText('能說明打樣限制')).toBeNull()
  expect(screen.getByText('NT$ 68,000')).toBeTruthy()
  click('接受聘書')
  confirm('接受聘用')
  expect(screen.getByText('已錄取')).toBeTruthy()
})

test('應徵者由職缺投遞並回查，招募方內部結案理由保持私有，雙方可重設', () => {
  open('/?view=apply&job=materials')
  click('用這份履歷應徵')
  confirm('送出應徵')
  click('切換招募方查看')
  input('內部原因', '職缺規劃調整')
  click('預覽婉拒通知')
  confirm('確認婉拒')
  click('查看應徵者端')
  expect(screen.getByText('招募流程已結束')).toBeTruthy()
  expect(screen.queryByText(/職缺規劃調整/)).toBeNull()
  fireEvent.click(screen.getByLabelText('重設'))
  confirm('確認重設')
  expect(sessionStorage.getItem(key)).toBe('[]')
  expect(screen.getByText('林緯真')).toBeTruthy()
})
