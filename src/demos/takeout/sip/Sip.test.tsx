import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { colleagues, cups, initial, members, outstanding, subtotal, toggleExtra, total, unit } from './tea'
import {
  advance,
  capacity,
  closeGroup,
  configure,
  deadlines,
  draftError,
  locked,
  menu,
  receipt,
  remove,
  reorder,
  serve,
  start,
  submit,
  upsert,
} from './orders'
import Sip, { key } from './Sip'

afterEach(() => {
  cleanup()
  sessionStorage.removeItem(key)
})
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => fireEvent.click(button(name))
const fill = (name: string, value: string) => fireEvent.change(screen.getByLabelText(name), { target: { value } })
function Url() {
  const location = useLocation()
  return (
    <output data-testid="url">
      {location.search} {location.state?.portalSearch}
    </output>
  )
}
function show(search = '') {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/', search, state: { portalSearch: '?category=takeout' } }]}>
      <Sip />
      <Url />
    </MemoryRouter>,
  )
}
const group = { name: '編輯部', deadline: 890, closed: false }

test('基茶、調味、大小、兩種配料與杯數分開計費，配料不重複且上限兩種', () => {
  expect(unit(initial)).toBe(65)
  const list = toggleExtra(initial.extras, 2)
  expect(list).toEqual([0, 2])
  expect(toggleExtra(list, 1)).toEqual([0, 2])
  expect(toggleExtra(list, 0)).toEqual([2])
  expect(subtotal({ ...initial, tea: 3, size: 1, extras: list, quantity: 4 })).toBe(380)
  expect(upsert(start, { ...initial, extras: [0, 0] })).toBe(start)
  expect(upsert(start, { ...initial, quantity: 10 })).toBe(start)
  expect(upsert(start, { ...menu[7], sugar: 0 }).draft.lines[0].sugar).toBe(2)
})

test('各店供應、時段餘額與截止時間相互約束，取消釋出原本名額', () => {
  const s = upsert(start, { ...initial, quantity: 9 })
  expect(configure(s, 0, 880, null)).toBe(s)
  expect(configure(s, 0, 890, null)).toBe(s)
  expect(configure(s, 0, 910, { ...group, deadline: 850 })).toBe(s)
  expect(upsert(s, menu[11])).toBe(s)
  expect(configure(upsert(s, menu[5]), 1, 910, null).draft.branch).toBe(0)
  const posted = submit(s)
  expect(capacity(posted, 0, 910)).toBe(3)
  expect(draftError(upsert(posted, { ...initial, quantity: 4 }))).toContain('僅剩 3 杯')
  expect(submit(upsert(posted, { ...initial, quantity: 4 })).orders).toHaveLength(1)
  expect(capacity(serve(posted, 'T031', { action: '取消' }), 0, 910)).toBe(12)
})

test('主揪能收單和延長截止，團員只能修改自己的飲料，逾時不可再新增', () => {
  const solo = upsert(start, initial)
  const host = configure(solo, 0, 910, group)
  expect(configure(host, 1, 910, group)).toBe(host)
  const guest = { ...host, draft: { ...host.draft, owner: '小晴' } }
  expect(submit(guest)).toBe(guest)
  expect(upsert(guest, menu[0], 1)).toBe(guest)
  expect(remove(guest, 1).draft.lines).toHaveLength(1)
  const added = upsert(guest, colleagues[0])
  expect(members(added.draft.lines)).toEqual(['我', '小晴'])
  expect(upsert(added, menu[6], 2).draft.lines[1].owner).toBe('小晴')
  const complete = { ...added, draft: { ...added.draft, owner: '我' } }
  const closed = advance(complete)
  expect(locked(closed)).toBe(true)
  expect(upsert(closed, menu[0])).toBe(closed)
  expect(closeGroup(closed, false)).toBe(closed)
  expect(deadlines(closed, 910)).toEqual([895])
  expect(locked(configure(closed, 0, 910, { ...group, deadline: 895 }))).toBe(false)
  expect(total(closed.draft.lines)).toBe(125)
  expect(outstanding(closed.draft.lines, [])).toBe(60)
})

test('送單保存杯貼與分帳，逐杯出茶才可叫號，已接單不能取消，重點不改舊單', () => {
  const s = configure(upsert(start, initial), 0, 910, group)
  const filled = upsert(s, { ...colleagues[0], quantity: 2 }, undefined, '小晴')
  expect(submit(filled)).toBe(filled)
  const posted = submit(closeGroup(filled, true))
  expect(cups(posted.draft.lines)).toBe(0)
  const labels = receipt(posted.orders[0])
  expect(new Set(labels.map((c) => c.key)).size).toBe(3)
  expect(labels[2].owner).toBe('小晴')
  let current = serve(posted, 'T031', { action: '接單' })
  expect(serve(current, 'T031', { action: '取消' }).orders[0].stage).toBe('製作中')
  expect(serve(current, 'T031', { action: '叫號' }).orders[0].stage).toBe('製作中')
  for (const label of labels) current = serve(current, 'T031', { action: '出杯', key: label.key })
  current = serve(current, 'T031', { action: '叫號' })
  expect(current.orders[0].stage).toBe('可取餐')
  current = serve(current, 'T031', { action: '取餐' })
  current = serve(current, 'T031', { action: '收款', owner: '小晴' })
  expect(current.orders[0].paid).toEqual(['小晴'])
  const again = upsert(reorder(current, current.orders[0]), menu[3], 1)
  expect(again.draft.lines[0].tea).toBe(3)
  expect(again.orders[0].lines[0].tea).toBe(0)
})

test('茶單能篩選、切換配方和更新杯身，達到加料或杯數上限時停用', () => {
  show()
  click('原葉茶')
  expect(button(/炭焙烏龍茶/)).toHaveProperty('disabled', true)
  click('鮮奶茶')
  click(/紅玉鮮奶茶.*黑糖珍珠/)
  const dlg = within(screen.getByRole('dialog'))
  const choose = (name: string | RegExp) => fireEvent.click(dlg.getByRole('button', { name }))
  choose(/茉香綠/)
  choose(/鮮檸/)
  choose('去冰')
  choose('無糖')
  choose(/椰果/)
  expect(dlg.getByRole('button', { name: /焙茶凍/ })).toHaveProperty('disabled', true)
  expect(dlg.getByRole('img').getAttribute('src')).toContain('/sip/22.webp')
  choose('配方圖')
  expect(dlg.getByRole('img').getAttribute('aria-label')).toContain('鮮檸茉香綠，中杯、無糖、去冰、黑糖珍珠、椰果')
  choose(/黑糖珍珠/)
  choose(/焙茶凍/)
  expect(dlg.getByRole('button', { name: '減少杯數' })).toHaveProperty('disabled', true)
  for (let i = 0; i < 8; i++) choose('增加杯數')
  expect(dlg.getByRole('button', { name: '增加杯數' })).toHaveProperty('disabled', true)
  choose(/加入提袋.*630/)
  click(/查看提袋/)
  click(/修改我的鮮檸茉香綠/)
  click('減少杯數')
  click(/儲存修改/)
  expect(screen.getByText('鮮檸茉香綠 × 8')).toBeTruthy()
  click(/刪除我的鮮檸茉香綠/)
  click('確認刪除')
  expect(button('核對訂單')).toHaveProperty('disabled', true)
})

test('團單從開團到取餐，主揪可補登及撤回收款，重新載入保留該分頁紀錄', () => {
  const root = show()
  click('開團一起點')
  fill('團名', '午茶小聚')
  click('建立團單')
  click('模擬小晴跟團')
  click('截止並核對分帳')
  click(/送出模擬訂單.*60/)
  expect(screen.getByText('等待門市接單')).toBeTruthy()
  click('切換門市製作')
  click('接單製作')
  expect(button(/叫號 T031/)).toHaveProperty('disabled', true)
  click(/01.*鮮檸四季春/)
  click(/叫號 T031/)
  click('查看取餐單')
  click('確認已取餐')
  click(/小晴.*待收款/)
  expect(screen.getByText('已結清')).toBeTruthy()
  root.unmount()
  show()
  click('取餐紀錄')
  click(/T031.*已取餐/)
  click(/小晴.*已收款/)
  expect(screen.getByText('同事未付').textContent).toContain('$60')
  click('再點一次')
  expect(screen.getByText('午茶小聚')).toBeTruthy()
})

test('頁面保留目錄來源和單號，無效單號或已空的核對頁回到安全頁面', () => {
  const s = submit(upsert(start, initial))
  sessionStorage.setItem(key, JSON.stringify(s))
  const record = show('?view=history&id=T031')
  expect(screen.getByText('等待門市接單')).toBeTruthy()
  click('切換門市製作')
  expect(screen.getByTestId('url').textContent).toBe('?view=desk&id=T031 ?category=takeout')
  record.unmount()
  const bad = show('?view=history&id=T999')
  expect(screen.getByTestId('url').textContent).toBe('?view=history ?category=takeout')
  bad.unmount()
  show('?view=review')
  expect(screen.getByTestId('url').textContent).toBe('?view=cart ?category=takeout')
  expect(screen.queryByText(/送出模擬訂單/)).toBeNull()
})
