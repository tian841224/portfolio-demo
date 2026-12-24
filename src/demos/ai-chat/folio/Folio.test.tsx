import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import Folio from './Folio.tsx'
import { answer, comparisonCsv, deposit, prompts, quotes, tax, total } from './quotes.ts'

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

const press = (text: string) => fireEvent.click(screen.getByText(text))
const click = (name: string) => fireEvent.click(screen.getByLabelText(name))
const change = (name: string, value: string) => fireEvent.change(screen.getByLabelText(name), { target: { value } })

test('明細、稅額及訂金與匯出比較表一致', () => {
  expect(quotes.map(tax)).toEqual([5400, 6000])
  expect(quotes.map(total)).toEqual([113400, 126000])
  expect(quotes.map(deposit)).toEqual([45360, 63000])
  const csv = comparisonCsv()
  expect(csv.startsWith('\uFEFF')).toBe(true)
  expect(csv.split('\r\n')).toHaveLength(9)
  expect(csv).toContain('"含稅總價 / 第 1 頁","NT$ 113,400')
  expect(csv).toContain('NT$ 126,000')
  expect(csv).toContain('付款條件 / 第 2 頁')
  expect(csv).toContain('NT$ 45,360')
  expect(csv).toContain('NT$ 63,000')
})

test('每個常見問題都指向兩份報價的正確條文，找不到或超出範圍時不引用', () => {
  const keys = ['total', 'schedule', 'payment', 'warranty', 'revision', 'expiry', 'acceptance', 'scope']
  prompts.forEach((p, i) => expect(answer(p, 'all').refs).toEqual(quotes.map(quote => ({quote, key: keys[i]}))))
  expect(answer('平行製作的訂金和交期？', 'all').refs.map(c => c.quote.id)).toEqual(['B', 'B'])
  expect(answer('平行製作的訂金？', 'A').refs).toHaveLength(0)
  expect(answer('兩家含稅總額？', 'B').title).toContain('提問範圍')
  expect(answer('付款有折扣嗎？', 'all').refs).toHaveLength(0)
  expect(answer('哪家可以開發票？', 'all').refs).toHaveLength(0)
})

test('從問答跳至原文，放大並移除標記，切換頁面或文件，重設大小', () => {
  const { container } = render(<Folio />)
  const history = within(screen.getByLabelText('問答紀錄'))
  expect(history.getByText('迴聲設計少 NT$ 12,600。')).toBeTruthy()
  press('交期')
  expect(history.getByText('平行製作快 6 個工作天。')).toBeTruthy()
  fireEvent.click(history.getByLabelText('查看平行製作第 2 頁製作與交期'))
  expect(screen.getByLabelText('平行製作報價單第 2 頁').querySelector('.fl-marked')?.textContent).toContain('14 個工作天')
  click('放大文件')
  expect(screen.getByLabelText('重設文件大小').textContent).toBe('125%')
  press('已核對，移除標記')
  expect(container.querySelector('.fl-marked')).toBeNull()
  click('上一頁')
  expect(screen.getByLabelText('平行製作報價單第 1 頁')).toBeTruthy()
  change('閱讀文件來源', 'A')
  expect(screen.getByLabelText('迴聲設計報價單第 1 頁')).toBeTruthy()
  click('重設展示')
  expect(screen.getByLabelText('重設文件大小').textContent).toBe('100%')
})

test('單份提問、編輯重問及無資料回覆', () => {
  render(<Folio />)
  change('提問範圍', 'A')
  press('常見問題')
  press('可以修改幾次？')
  const history = within(screen.getByLabelText('問答紀錄'))
  expect(history.getByText('迴聲設計的修改與追加')).toBeTruthy()
  fireEvent.click(history.getAllByLabelText('編輯原問題')[1])
  expect(screen.getByLabelText('輸入文件問題')).toHaveProperty('value', '可以修改幾次？')
  change('輸入文件問題', '負責人電話？')
  click('送出問題')
  expect(history.getByText(/找不到可核對的答案/)).toBeTruthy()
  expect(screen.getByLabelText('送出問題')).toHaveProperty('disabled', true)
})

test('手機核對條款後返回比較，保留勾選項目並可歸零', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  render(<Folio />)
  press('比較全部條款')
  click('確認含稅金額及訂金')
  expect(screen.getByText(/簽約前核對.*1 \/ 4/)).toBeTruthy()
  click('查看平行製作第 2 頁保固範圍')
  expect(screen.getByLabelText('平行製作報價單第 2 頁').querySelector('.fl-marked')?.textContent).toContain('24 個月')
  press('返回比較報價')
  expect(screen.getByLabelText('確認含稅金額及訂金')).toHaveProperty('checked', true)
  click('重設展示')
  expect(screen.getByLabelText('確認含稅金額及訂金')).toHaveProperty('checked', false)
})
