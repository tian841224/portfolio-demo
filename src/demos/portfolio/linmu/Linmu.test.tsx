import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import Linmu from './Linmu'
import {
  blocker,
  changeClip,
  commit,
  estimate,
  initial,
  key,
  load,
  makeClip,
  replaceClips,
  summary,
} from './studio'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
const open = (page = '/') =>
  render(
    <MemoryRouter initialEntries={[page]}>
      <Linmu />
    </MemoryRouter>,
  )
const press = (text: string) => fireEvent.click(screen.getByText(text, { selector: 'button' }))
const tab = (text: string) => fireEvent.click(screen.getByText(text, { selector: 'nav button' }))
const hit = (name: string) => fireEvent.click(screen.getByLabelText(name))
const change = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } })

test('專題、印樣、鍵盤和手勢各自只在目前分類中切換，關閉大圖保留分類', () => {
  open()
  expect(screen.getByText('風的形狀')).toBeTruthy()
  hit('下一個系列')
  expect(screen.getByText('越過白浪')).toBeTruthy()
  tab('接觸印樣')
  press('時尚')
  expect(screen.queryByLabelText('放大觀看・換氣')).toBeNull()
  hit('放大觀看・立領')
  const viewer = screen.getByLabelText('大圖選片')
  press('拍攝筆記')
  expect(viewer.textContent).toContain('風的形狀')
  fireEvent.keyDown(viewer, { key: 'ArrowLeft' })
  const img = within(viewer).getByAltText(/跨步躍起/)
  fireEvent.touchStart(img, { touches: [{ clientX: 220, clientY: 30 }] })
  fireEvent.touchEnd(img, { changedTouches: [{ clientX: 90, clientY: 55 }] })
  expect(within(viewer).getByAltText(/抬起下巴/)).toBeTruthy()
  press('加入選片夾')
  hit('關閉作品')
  expect(screen.getByLabelText('移出選片夾・立領').getAttribute('aria-pressed')).toBe('true')
  expect(screen.queryByLabelText('放大觀看・換氣')).toBeNull()
  tab('系列')
  expect(screen.getByText('越過白浪')).toBeTruthy()
})

test('印樣可用鍵盤標記位置，定稿、選片組與清空復原均保存逐張註記', () => {
  open('/?view=proof')
  hit('註記・換氣')
  const spot = screen.getByLabelText('指定照片註記位置')
  fireEvent.keyDown(spot, { key: 'ArrowRight' })
  fireEvent.keyDown(spot, { key: 'ArrowUp' })
  change('版面用途', '社群')
  change('註記', '浪花留白')
  hit('定稿並附在委託上')
  press('存入選片夾')
  hit('加入選片夾・立領')
  tab('選片夾')
  press('存為選片組')
  hit('移除・換氣')
  press('存為選片組')
  change('套用選片組', '0')
  press('清空選片')
  expect(load().picks).toEqual([])
  press('復原選片')
  expect(load().picks[0]).toMatchObject({ usage: '社群', note: '浪花留白', pin: [51, 49], final: true })
  expect(load().groups[1]).toHaveLength(1)
  hit('註記・換氣')
  change('註記', '新版')
  press('儲存註記')
  expect(load().groups[0][0].note).toBe('浪花留白')
  expect(load().picks[0].note).toBe('新版')
})

test('未定稿和預算不足皆可回頭處理，核對只有定稿的照片，保留紀錄且可撤回', () => {
  open()
  hit('加入選片夾・立領')
  hit('加入選片夾・騰空')
  tab('拍攝委託')
  const blocked = () => screen.getByText('預覽委託內容').closest('button')!.disabled
  expect(blocked()).toBe(true)
  press('編輯選片')
  hit('定稿・騰空')
  tab('拍攝委託')
  change('拍攝用途', '雜誌專題')
  change('拍攝構想（選填）', '夏季海岸專題')
  change('預算上限（NT$）', '20000')
  expect(blocked()).toBe(true)
  change('精修交件數量', '4')
  expect(blocked()).toBe(false)
  press('預覽委託內容')
  expect(screen.queryByText(/立領/)).toBeNull()
  expect(screen.getByText(/騰空/)).toBeTruthy()
  press('確認模擬委託')
  expect(load().records).toHaveLength(1)
  expect(summary(load().records[0])).toContain('夏季海岸專題')
  cleanup()
  open('/?view=records&id=1')
  press('沿用此版本')
  press('套用為新版本')
  press('預覽委託內容')
  expect(screen.getByText('相同內容已經確認過。')).toBeTruthy()
  press('返回編輯')
  change('精修交件數量', '3')
  press('預覽委託內容')
  press('確認模擬委託')
  press('撤回委託')
  press('確認撤回')
  const [recent, prior] = load().records
  expect(recent).toMatchObject({ id: 2, parent: 1, cancelled: true })
  expect(prior).toMatchObject({ id: 1, cancelled: false, brief: { quantity: 4 } })
})

test('無照片可直接委託，儲存異常資料或失效委託連結提供再編輯入口', () => {
  sessionStorage.setItem(key, '{"picks":[null]}')
  open('/?view=records&id=4')
  expect(screen.getByText(/找不到這份委託/)).toBeTruthy()
  press('關於林沐')
  press('委託拍攝')
  press('預覽委託內容')
  press('確認模擬委託')
  expect(load().records[0].clips).toHaveLength(0)
})

test('半日與全日含精修數不同，檢查預算與超額張數、趕件和只有候選照片的處理', () => {
  const d = initial()
  expect(estimate(d.brief)).toMatchObject({ extra: 2, total: 21200, gap: 8800 })
  expect(estimate({ ...d.brief, fast: true, hours: 8, quantity: 6 })).toMatchObject({
    extra: 0,
    total: 35600,
    gap: -5600,
  })
  expect(estimate({ ...d.brief, hours: 8, quantity: 7, budget: '33600' })).toMatchObject({
    extra: 1,
    total: 33600,
    gap: 0,
  })
  expect(estimate({ ...d.brief, budget: '-5' }).gap).toBeNull()
  const next = changeClip(d, makeClip(1))
  expect(blocker(next)).toContain('尚未定稿')
  expect(commit(next)).toBe(next)
  const approved = commit({ ...next, brief: { ...next.brief, omit: true } })
  expect(approved.records[0].clips).toHaveLength(0)
  expect(commit(approved)).toBe(approved)
  expect(replaceClips(approved, []).previous).toEqual(next.picks)
})
