import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import Folio from './Folio.tsx'
import { answer, deposit, prompts, quotes, tax, total } from './quotes.ts'

import { MemoryRouter } from 'react-router'
import { initialDesk, markId, markUpdate, progress, report, restore, storageKey } from './workspace'
import { printed } from './quotes'
const mount = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Folio />
    </MemoryRouter>,
  )
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  sessionStorage.clear()
})

const press = (text: string) => fireEvent.click(screen.getByText(text))
const click = (name: string) => fireEvent.click(screen.getByLabelText(name))
const change = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } })

test('明細、稅額及訂金與匯出比較表一致', () => {
  expect(quotes.map(tax)).toEqual([5400, 6000])
  expect(quotes.map(total)).toEqual([113400, 126000])
  expect(quotes.map(deposit)).toEqual([45360, 63000])
  const csv = report('signs', initialDesk().signs)
  expect(csv.startsWith('\uFEFF')).toBe(true)
  expect(csv.split('\r\n')).toHaveLength(13)
  for (const row of csv.split('\r\n')) expect(row.split('\",\"')).toHaveLength(5)
  expect(csv).toContain('"含稅總價 / 第 1 頁","NT$ 113,400')
  expect(csv).toContain('NT$ 126,000')
  expect(csv).toContain('付款條件 / 第 2 頁')
  expect(csv).toContain('NT$ 45,360')
  expect(csv).toContain('NT$ 63,000')
})

test('每個常見問題都指向兩份報價的正確條文，找不到或超出範圍時不引用', () => {
  const keys = ['total', 'schedule', 'payment', 'warranty', 'revision', 'expiry', 'acceptance', 'scope']
  prompts.forEach((p, i) =>
    expect(answer(p, 'all').refs).toEqual(quotes.map((quote) => ({ quote, key: keys[i] }))),
  )
  expect(answer('平行製作的訂金和交期？', 'all').refs.map((c) => c.quote.id)).toEqual(['B', 'B'])
  expect(answer('平行製作的訂金？', 'A').refs).toHaveLength(0)
  expect(answer('兩家含稅總額？', 'B').title).toContain('提問範圍')
  expect(answer('付款有折扣嗎？', 'all').refs).toHaveLength(0)
  expect(answer('哪家可以開發票？', 'all').refs).toHaveLength(0)
})

const nav = (name: string) => fireEvent.click(within(screen.getByRole('navigation')).getByText(name))
const history = () => within(screen.getByLabelText('問答紀錄'))
test('從問答跳至原文，放大及核對條文，切換頁面、文件並確認重設', () => {
  mount()
  expect(history().getByText('迴聲設計少 NT$ 12,600。')).toBeTruthy()
  press('交期')
  expect(history().getByText('平行製作快 6 個工作天。')).toBeTruthy()
  fireEvent.click(history().getByLabelText(/查看平行製作製作與交期/))
  expect(
    screen.getByLabelText('平行製作報價單第 2 頁').querySelector('.fl-marked')?.textContent,
  ).toContain('14 個工作天')
  click('放大文件')
  expect(screen.getByLabelText(/重設文件大小/).textContent).toBe('125%')
  press('確認核對')
  expect(history().getByText('已核對')).toBeTruthy()
  click('上一頁')
  expect(screen.getByLabelText('平行製作報價單第 1 頁')).toBeTruthy()
  change('閱讀文件來源', 'A')
  expect(screen.getByLabelText('迴聲設計報價單第 1 頁')).toBeTruthy()
  click('重設展示')
  press('確認重設')
  expect(screen.getByLabelText(/重設文件大小/).textContent).toBe('100%')
})
test('單份提問，舊答案有來源提醒，編輯重問，以及無資料回覆', () => {
  mount()
  change('提問範圍', 'A')
  expect(history().getByText(/來源已變更/)).toBeTruthy()
  press('依目前文件重問')
  expect(history().getByText(/目前只查閱迴聲設計/)).toBeTruthy()
  press('常見問題')
  press('可以修改幾次？')
  expect(history().getByText('迴聲設計的修改與追加')).toBeTruthy()
  fireEvent.click(history().getAllByLabelText('編輯原問題').at(-1)!)
  expect(screen.getByLabelText('輸入文件問題')).toHaveProperty('value', '可以修改幾次？')
  change('輸入文件問題', '負責人電話？')
  click('送出問題')
  expect(history().getByText(/找不到可核對的答案/)).toBeTruthy()
  expect(screen.getByLabelText('送出問題')).toHaveProperty('disabled', true)
})
test('手機核對條款後返回比較，重整保留勾選、存疑狀態與專案隔離', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  mount()
  press('比較全部條款')
  click('確認含稅金額及訂金')
  expect(screen.getByText(/簽約前核對.*1 \/ 4/)).toBeTruthy()
  const section = within(screen.getByLabelText('比較報價'))
  fireEvent.click(section.getByLabelText(/平行製作保固範圍/))
  expect(
    screen.getByLabelText('平行製作報價單第 2 頁').querySelector('.fl-marked')?.textContent,
  ).toContain('24 個月')
  change('標記存疑', '詢價待回覆')
  press('返回比較報價')
  press('存疑 1')
  expect(section.getByText('存疑・詢價待回覆')).toBeTruthy()
  change('切換專案', 'print')
  expect(screen.getByLabelText('確認含稅金額及訂金')).toHaveProperty('checked', false)
  expect(screen.getByText('存疑 0')).toBeTruthy()
  cleanup()
  mount('/?view=compare&project=signs')
  expect(screen.getByLabelText('確認含稅金額及訂金')).toHaveProperty('checked', true)
  expect(screen.getByText('存疑 1')).toBeTruthy()
  click('重設展示')
  press('確認重設')
  expect(screen.getByLabelText('確認含稅金額及訂金')).toHaveProperty('checked', false)
})
test('第二案依據印刷品報價重算數字，跨案、超出文件範圍與未選廠商不猜價', () => {
  expect(printed.map(total)).toEqual([177870, 157500])
  expect(answer(prompts[0], 'all', 'print').title).toBe('木版印刷少 NT$ 20,370。')
  expect(answer(prompts[1], 'all', 'print').title).toBe('墨嶼印務快 6 個工作天。')
  expect(answer('木版印刷的交期和保固？', 'all', 'print').refs.map((r) => r.quote.name)).toEqual([
    '木版印刷',
    '木版印刷',
  ])
  expect(answer('墨嶼總價', 'all').refs).toHaveLength(0)
  expect(answer('迴聲總價', 'all', 'print').refs).toHaveLength(0)
  expect(answer('木版印刷單價', 'A', 'print').refs).toHaveLength(0)
  expect(answer('有折扣嗎', 'all', 'print').refs).toHaveLength(0)
})
test('匯出檔案僅寫入選用的文件、當前狀態與頁碼，資料不合法時可回復', () => {
  const work = initialDesk().print
  const cite = { quote: printed[0], key: 'total' as const }
  const flagged = { ...work, ...markUpdate(work, cite, '詢價待回覆') }
  expect(report('print', flagged)).toContain('詢價待回覆')
  expect(progress(flagged, cite.quote).flagged).toBe(1)
  const done = { ...flagged, ...markUpdate(flagged, cite, '已核對') }
  expect(done.marks[markId(cite.quote, cite.key)]).toBe('已核對')
  const csv = report('print', { ...done, scope: 'A' })
  expect(csv).toContain('墨嶼印務')
  expect(csv).not.toContain('木版印刷')
  expect(csv).toContain('付款條件 / 第 2 頁')
  for (const broken of [
    'x',
    '[]',
    JSON.stringify({ ...initialDesk(), signs: { ...work, marks: { bad: 'x' } } }),
  ]) {
    sessionStorage.setItem(storageKey, broken)
    expect(restore().desk).toEqual(initialDesk())
    expect(restore().error).toMatch(/無法讀取/)
  }
})
test('文件庫查詢報價編號、變更採用文件後問答僅列該來源，可回比較表納入兩份', () => {
  mount('/?project=print&view=library')
  change('搜尋文件', 'MI-270424')
  fireEvent.click(screen.getByLabelText('採用墨嶼印務'))
  press('就所選文件提問')
  press('訂金')
  expect(history().getByText('木版印刷的付款條件')).toBeTruthy()
  nav('比較報價')
  press('納入兩份報價')
  expect(screen.getByText(/簽約前核對/)).toBeTruthy()
})
test('未稅價差、尾款與稅額依原始數字計算，缺少折扣或第三家供應商時不產生推測', () => {
  expect(answer('兩家的未稅差額？', 'all').title).toContain('12,000')
  expect(answer('營業稅差多少？', 'all').title).toContain('600')
  expect(answer('哪家尾款比較便宜？', 'all').title).toBe('平行製作的尾款少 NT$ 5,040。')
  expect(answer('哪家運費打幾折？', 'all').refs).toHaveLength(0)
  expect(answer('第三家總價？', 'all').refs).toHaveLength(0)
})
test('口語同義句與英文代號判讀，僅說比較時不判作價格，付款期限與交付時程分開', () => {
  for (const question of ['誰可以比較早交？', '多少天出貨', '多久交件'])
    expect(answer(question, 'all').refs.map((c) => c.key)).toEqual(['schedule', 'schedule'])
  expect(answer('兩間公司哪一個價錢低？', 'all').title).toContain('12,600')
  expect(answer('小計多少？', 'all').title).toContain('12,000')
  expect(answer('會幫忙送到現場嗎', 'all').refs[0].key).toBe('scope')
  expect(answer('印刷交付日', 'all', 'print').refs[0].key).toBe('schedule')
  expect(answer('怎麼付錢', 'all').title).toContain('尾款')
  expect(answer('付款期限', 'all').title).toContain('驗收後 7 日')
  expect(answer('比較', 'all').refs).toEqual([])
  for (const name of ['BP-270428', 'block press', 'bp-270428']) {
    expect(answer(name + ' 的付款條件', 'all', 'print').refs.map((c) => c.quote.code)).toEqual([
      'BP-270428',
    ])
    expect(answer(name + ' 的付款條件', 'all', 'signs').refs).toEqual([])
  }
})
test('付款語句保留準確期限和出處', () => {
  for (const q of ['款項要怎麼付？', '怎麼付', '何時付', '多久內要付清']) {
    const result = answer(q, 'all')
    expect(result.title).toContain('簽約後 3 日內')
    expect(result.refs.map(c => c.key)).toEqual(['payment', 'payment'])
  }
})
