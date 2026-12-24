import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import {
  initial,
  invoice,
  improve,
  analyse,
  printable,
  presets,
  loadStudio,
  storageKey,
  fresh,
  changes,
} from './planner'
import Modu from './Modu'
import { get, ids, modify, quote, start } from './cabinet'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
const open = (route = '/') =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <Modu />
    </MemoryRouter>,
  )
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

test('框架、每格五金與板材納入估價，尺寸縮減只計可見格位', () => {
  expect(quote(start).frame).toBe(4920)
  expect(quote(start).total).toBe(31260)
  const revised = modify(start, 'B2', { finish: 5, type: 3 })
  expect(quote(revised).total).toBe(33760)
  const low = { ...revised, rows: 1 }
  expect(ids(low)).toEqual(['A1', 'B1', 'C1'])
  expect(quote(low).total).toBe(quote({ ...start, rows: 1 }).total)
  expect(get({ ...low, rows: 2 }, 'B2')).toEqual({ finish: 5, type: 3 })
})

test('匯出估價單包含各格、價格和完整尺寸', () => {
  const doc = printable(initial)
  expect(doc).toContain('180 × 84 × 40 cm')
  expect(doc).toContain('B2　掀門・海灣藍')
  expect(doc).toContain('NT$ 34,500')
  expect(doc).toContain('霧銀框架與腳座')
})

test('無 WebGL 時可在正面圖選格位、替換面材與復原配置', () => {
  open()
  const button = (name: string | RegExp) => screen.getByRole('button', { name })
  const click = (name: string | RegExp) => fireEvent.click(button(name))
  click(/A2 開放格/)
  click('雙抽屜')
  click('陶赤')
  expect(button(/A2 雙抽屜 陶赤/).getAttribute('aria-pressed')).toBe('true')
  click('暫存比較')
  click('增加層')
  expect(button(/C3 開放格/)).toBeTruthy()
  click('復原')
  expect(screen.queryByRole('button', { name: /C3 開放格/ })).toBeNull()
  click('重設')
  expect(button(/B2 掀門 海灣藍/).getAttribute('aria-pressed')).toBe('true')
})

test('牆面允差、門板與抽屜碰撞給出可施工的替代方案，無解時禁止匯出', () => {
  const d = { ...initial, space: { wall: 175, ceiling: 88, depth: 124, aisle: 60 } }
  const fit = analyse(d)
  expect(fit.gaps.map((g) => g.margin)).toEqual([-9, -1, -11])
  expect(fit.conflicts).toEqual(['B2', 'A1', 'B1', 'C1'])
  const next = improve(d)!.next
  expect(analyse(next).ok).toBe(true)
  expect(next.c.columns).toBe(3)
  expect(next.c.rows).toBe(1)
  expect(next.c.depth).toBe(30)
  expect(get(next.c, 'B1').type).toBe(3)
  expect(changes(d, next).map((v) => v.id)).toContain('A1')
  const impossible = { ...initial, space: { ...initial.space, depth: 89 } }
  expect(improve(impossible)).toBeUndefined()
  expect(() => printable(impossible)).toThrow()
})
test('三層起固定組隨列數變化，安裝與配送分列', () => {
  const d = { ...initial, space: { ...initial.space, wall: 340 }, c: { ...presets[2].c, columns: 5 } }
  const { anchors, total, extras } = invoice(d)
  expect(anchors).toBe(3)
  expect(extras.map((x) => x.price)).toEqual([780, 2200, 5100])
  expect(invoice({ ...d, install: false }).total).toBe(total - 5100)
  expect(printable(d)).toContain('固定組 × 3')
})
test('量空間到檢查建議再估價，各畫面複用同一配置', () => {
  open()
  const depth = screen.getByLabelText('牆面到前方障礙')
  fireEvent.change(depth, { target: { value: '125' } })
  fireEvent.blur(depth)
  press('開始編輯')
  press('檢查尺寸')
  expect(screen.getByText('少 10 cm')).toBeTruthy()
  expect(screen.getByRole('img', { name: /俯視/ })).toBeTruthy()
  press('估價單')
  expect(screen.queryByText('匯出估價單')).toBeNull()
  press('檢查尺寸')
  press('套用建議')
  expect(screen.getByText('櫃體放得下')).toBeTruthy()
  press('查看估價')
  press('自行安裝')
  expect(screen.getByText('匯出估價單')).toBeTruthy()
  expect(loadStudio().design.install).toBe(false)
})
test('多次暫存、重整理、切換版本、套用及復原，保留獨立快照', () => {
  open()
  press('暫存比較')
  press(/書房高櫃/)
  press('暫存比較')
  cleanup()
  open('/?view=versions')
  expect(screen.getByText(/目前配置與 方案 02 同價/)).toBeTruthy()
  fireEvent.change(screen.getByLabelText('對照版本'), { target: { value: 1 } })
  expect(screen.getByText(/比 方案 01/)).toBeTruthy()
  press('套用此版本')
  expect(loadStudio().design).toEqual(initial)
  press('復原')
  expect(loadStudio().design.c).toEqual(presets[2].c)
  press('重做')
  expect(loadStudio().design.c).toEqual(start)
  press('版本 2')
  press('刪除版本')
  press('確認刪除')
  expect(loadStudio().copies.map((v) => v.id)).toEqual([1])
})
test('無效尺寸復原，損壞記錄不得帶入報價', () => {
  sessionStorage.setItem(
    storageKey,
    JSON.stringify({ ...fresh(), design: { ...initial, c: { ...start, columns: 17 } } }),
  )
  expect(loadStudio()).toEqual(fresh())
  open()
  const field = screen.getByLabelText('可用牆寬') as HTMLInputElement
  fireEvent.change(field, { target: { value: '0' } })
  fireEvent.blur(field)
  expect(field.value).toBe('220')
  expect(screen.getByRole('status').textContent).toContain('已恢復原值')
})
