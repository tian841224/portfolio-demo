import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import Modu from './Modu'
import { get, ids, modify, quotation, quote, start } from './cabinet'

afterEach(cleanup)

test('框架、每格五金與板材納入估價，尺寸縮減只計可見格位', () => {
  expect(quote(start).frame).toBe(4920)
  expect(quote(start).total).toBe(31260)
  const revised = modify(start, 'B2', { finish: 5, type: 3 })
  expect(quote(revised).total).toBe(33760)
  const low = { ...revised, rows: 1 }
  expect(ids(low)).toEqual(['A1','B1','C1'])
  expect(quote(low).total).toBe(quote({ ...start, rows: 1 }).total)
  expect(get({ ...low, rows: 2 }, 'B2')).toEqual({ finish: 5, type: 3 })
})

test('匯出估價單包含各格、價格和完整尺寸', () => {
  const doc = quotation(start)
  expect(doc).toContain('180 × 84 × 40 cm')
  expect(doc).toContain('B2　掀門・海灣藍')
  expect(doc).toContain('NT$ 31,260')
  expect(doc).toContain('霧銀框架與腳座')
})

test('無 WebGL 時可在正面圖選格位、替換面材與復原配置', () => {
  render(<Modu />)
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
