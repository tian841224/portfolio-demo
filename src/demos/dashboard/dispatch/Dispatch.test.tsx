import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { MemoryRouter } from 'react-router'
import Dispatch, { storageKey } from './Dispatch'

afterEach(() => {
  cleanup()
  sessionStorage.removeItem(storageKey)
})
const open = (params = '') =>
  render(
    <MemoryRouter initialEntries={['/' + params]}>
      <Dispatch />
    </MemoryRouter>,
  )
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const ticket = () => within(screen.getByRole('region', { name: '任務詳情' }))
const choose = (name: RegExp) => fireEvent.click(screen.getByRole('radio', { name }))
const tab = (name: string) =>
  fireEvent.click(within(screen.getByRole('navigation')).getByRole('button', { name }))

test('不同車次試排、取消不派車，超載時無法選擇', () => {
  open()
  click('指派司機')
  expect(screen.getByRole('radio', { name: /方可晴/ })).toHaveProperty('disabled', true)
  expect(screen.getByRole('button', { name: '確認派車' })).toHaveProperty('disabled', true)
  choose(/陳奕辰/)
  expect(ticket().getAllByRole('listitem')).toHaveLength(3)
  choose(/郭志遠/)
  expect(ticket().getAllByRole('listitem')).toHaveLength(2)
  click('取消')
  expect(ticket().getByText('待派車')).toBeTruthy()
  click('指派司機')
  choose(/陳奕辰/)
  click('確認派車')
  expect(ticket().getByText('配送中')).toBeTruthy()
  expect(ticket().getAllByRole('listitem')).toHaveLength(3)
})

test('搜尋與清單、地圖與已送達參考路線連動，其餘在途繼續配送', () => {
  open()
  const search = screen.getByRole('searchbox')
  fireEvent.change(search, { target: { value: '方可晴' } })
  click('已送達')
  click('清除篩選')
  expect(search).toHaveProperty('value', '')
  click('9 森嶼工作室，已送達')
  expect(screen.getByText('已送達參考路線')).toBeTruthy()
  expect(screen.queryByText('陳奕辰 的車次')).toBeNull()
  expect(
    screen.getByRole('region', { name: '配送地圖' }).querySelectorAll('path[stroke="#45628c"]'),
  ).toHaveLength(2)
  click('3 田野烘焙研究室，配送中')
  expect(screen.getByText('陳奕辰 的車次')).toBeTruthy()
  expect(ticket().getAllByRole('listitem')).toHaveLength(2)
  click('放大地圖')
  expect(screen.getByRole('button', { name: '縮小地圖' })).toHaveProperty('disabled', false)
  click('顯示全區')
  expect(screen.getByRole('button', { name: '縮小地圖' })).toHaveProperty('disabled', true)
})

test('司機以站序逐站回報，異常釋出容量，重派後保留事件', () => {
  open('?view=driver&driver=1')
  click('出發前往 大橋書店')
  click('確認抵達')
  click('回報異常')
  choose(/無人應門/)
  click('確認回報')
  expect(screen.getByRole('heading', { name: '午後製所' })).toBeTruthy()
  tab('配送調度')
  click('5 大橋書店，待派車')
  expect(ticket().getByText('無人應門 · 待重送')).toBeTruthy()
  click('指派司機')
  expect(screen.getByRole('radio', { name: /方可晴/ })).toHaveProperty('disabled', false)
  choose(/郭志遠/)
  click('確認派車')
  click('調度紀錄')
  const history = within(screen.getByRole('dialog'))
  expect(history.getByText('已指派給郭志遠')).toBeTruthy()
  expect(history.getByText(/回報無人應門/)).toBeTruthy()
})

test('開單指派與司機回報可跨重新整理，簽收完成後由憑單查詢，還原需確認', () => {
  const first = open()
  click('新增託運單')
  click('開單並前往調度')
  expect(ticket().getByText('DL-62810')).toBeTruthy()
  click('指派司機')
  choose(/郭志遠/)
  click('確認派車')
  tab('司機任務')
  click('出發前往 原野花藝')
  first.unmount()
  open('?view=driver&driver=2')
  click('確認抵達')
  click('確認送達')
  choose(/本人簽收/)
  click('完成配送')
  expect(screen.getByRole('progressbar')).toHaveProperty('value', 3)
  tab('交付紀錄')
  expect(screen.getByRole('button', { name: '下載簽收憑單' })).toBeTruthy()
  click('重設')
  click('取消')
  expect(screen.getByRole('progressbar')).toHaveProperty('value', 3)
  click('重設')
  click('確認還原')
  expect(screen.getByRole('progressbar')).toHaveProperty('value', 2)
}, 15000)
