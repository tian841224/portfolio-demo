import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import Dispatch from './Dispatch'

// jsdom has the dialog element but omits its native modal methods.
const dialog = HTMLDialogElement.prototype
const original = { showModal: dialog.showModal, close: dialog.close }
beforeAll(() => {
  dialog.showModal = function () { this.open = true }
  dialog.close = function () { this.open = false }
})
afterAll(() => { Object.assign(dialog, original) })
afterEach(cleanup)

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button',{name}))
const ticket = () => within(screen.getByRole('region',{name:'任務詳情'}))
const choose = (name: RegExp) => fireEvent.click(screen.getByRole('radio',{name}))

test('滿載車輛不可指派，派車與簽收會更新任務與進度，重設清除操作',()=>{
  render(<Dispatch/>)
  click('指派司機')
  expect(screen.getByRole('radio',{name:/方可晴/})).toHaveProperty('disabled',true)
  expect(screen.getByRole('button',{name:'確認派車'})).toHaveProperty('disabled',true)
  choose(/陳奕辰/)
  click('確認派車')
  expect(ticket().getByText('配送中')).toBeTruthy()
  expect(ticket().getByText('陳奕辰')).toBeTruthy()
  click('確認送達')
  choose(/本人簽收/)
  click('完成配送')
  expect(ticket().getByText('已送達')).toBeTruthy()
  expect(screen.getByRole('progressbar')).toHaveProperty('value',3)
  expect(ticket().queryByRole('button')).toBeNull()
  click('重設')
  expect(ticket().getByText('待派車')).toBeTruthy()
  expect(screen.getByRole('progressbar')).toHaveProperty('value',2)
})

test('搜尋、篩選與地圖連動，回報異常會釋出司機名額，取消不改寫任務',()=>{
  render(<Dispatch/>)
  const search=screen.getByRole('searchbox')
  fireEvent.change(search,{target:{value:'方可晴'}})
  click('已送達')
  click('清除篩選')
  expect(search).toHaveProperty('value','')
  click('5 大橋書店，配送中')
  click('回報異常')
  choose(/無人應門/)
  click('確認回報')
  expect(ticket().getByText('無人應門 · 待重送')).toBeTruthy()
  click('指派司機')
  expect(screen.getByRole('radio',{name:/方可晴/})).toHaveProperty('disabled',false)
  choose(/方可晴/)
  click('取消')
  expect(ticket().getByText('待派車')).toBeTruthy()
})

test('選擇車次即時試排，取消不派車，異常可從待辦清單重派並留存紀錄',()=>{
  render(<Dispatch/>)
  click('指派司機')
  choose(/陳奕辰/)
  expect(within(ticket().getByRole('list',{name:'車次站序'})).getAllByRole('listitem')).toHaveLength(3)
  choose(/郭志遠/)
  expect(within(ticket().getByRole('list',{name:'車次站序'})).getAllByRole('listitem')).toHaveLength(2)
  click('取消')
  expect(ticket().getByText('待派車')).toBeTruthy()
  click('指派司機')
  choose(/郭志遠/)
  click('確認派車')
  click('回報異常')
  choose(/地址有誤/)
  click('確認回報')
  click('異常')
  expect(ticket().getByText('地址有誤 · 待重送')).toBeTruthy()
  click('指派司機')
  choose(/陳奕辰/)
  click('確認派車')
  expect(ticket().getByText('配送中')).toBeTruthy()
  expect(ticket().getByText('已指派給郭志遠')).toBeTruthy()
  expect(ticket().getByText(/回報地址有誤/)).toBeTruthy()
  click('放大地圖')
  expect(screen.getByRole('button',{name:'縮小地圖'})).toHaveProperty('disabled',false)
  click('顯示全區')
  expect(screen.getByRole('button',{name:'縮小地圖'})).toHaveProperty('disabled',true)
})

test('簽收後只回看已送達單的參考路線，司機其餘在途車次繼續顯示',()=>{
  render(<Dispatch/>)
  click('9 森嶼工作室，已送達')
  expect(screen.getByText('已送達參考路線')).toBeTruthy()
  expect(screen.queryByText('陳奕辰 的車次')).toBeNull()
  expect(screen.getByRole('region',{name:'配送地圖'}).querySelectorAll('path[stroke="#45628c"]')).toHaveLength(2)
  click('3 田野烘焙研究室，配送中')
  expect(screen.getByText('陳奕辰 的車次')).toBeTruthy()
  expect(within(ticket().getByRole('list',{name:'車次站序'})).getAllByRole('listitem')).toHaveLength(2)
})
