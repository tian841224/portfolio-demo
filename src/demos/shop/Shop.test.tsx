import { isWomens, measurements as garmentSize, pieces as clothing, sizes } from './women.ts'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest'
import { photosFor } from './Gallery.tsx'
import { Store } from './Store.tsx'
import { products } from './products.ts'
import { stores, type Shop } from './catalog.tsx'
import { money } from './commerce.ts'
import { homeNotes, jewels, travelNotes } from './buyingNotes.ts'
import { deviceAdvice, guides } from './deviceGuide.ts'
import { streetNotes } from './streetNotes.ts'
import { edits, measurements, pieces, fittingNotes } from './wardrobe.ts'

// jsdom 尚未實作 dialog 的兩個方法。
const prototype = HTMLDialogElement.prototype
beforeAll(() => {
  prototype.showModal = function () {
    this.open = true
  }
  prototype.close = function () {
    this.open = false
  }
})
afterAll(() => {
  Reflect.deleteProperty(prototype, 'showModal')
  Reflect.deleteProperty(prototype, 'close')
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const open = (shop: Shop) => render(<Store shop={shop} />, { wrapper: MemoryRouter })
const modal = () => within(screen.getByRole('dialog'))
const click = (name: string | RegExp) => fireEvent.click(modal().getByRole('button', { name }))
const view = (shop: Shop) => fireEvent.click(screen.getByRole('button', { name: '查看 ' + products[shop][0].name }))
const finish = () => act(() => vi.advanceTimersByTime(600))

test.each(Object.keys(stores) as Shop[])('%s 可選規格、辨識缺貨並完成結帳', (shop) => {
  vi.useFakeTimers()
  open(shop)
  view(shop)
  const item = products[shop][0]
  const variant = item.variants[1]
  expect(modal().getByRole('button', { name: /售完/ }).hasAttribute('disabled')).toBe(true)
  click(variant.name)
  click('加入購物車 · ' + money(variant.price))
  expect(modal().getByText(variant.name)).toBeTruthy()
  click('前往結帳')
  click('核對訂單')
  const total = variant.price + (variant.price < 2000 ? 100 : 0)
  click('送出模擬訂單 · ' + money(total))
  expect(modal().getByText('處理中…').hasAttribute('disabled')).toBe(true)
  finish()
  expect(modal().getByText(/模擬付款完成/)).toBeTruthy()
  expect(modal().getByText('訂單已成立')).toBeTruthy()
  click('關閉')
  expect(screen.getByLabelText('購物車，0 件')).toBeTruthy()
})

test('過期券、折扣、門市取貨與拒付重試，付款後扣庫存，取消後可再選購', () => {
  vi.useFakeTimers()
  open('hiyori')
  view('hiyori')
  click('3–4 人')
  click(/^加入購物車/)
  click('增加數量')
  expect(modal().getByText('已達庫存上限')).toBeTruthy()
  const input = modal().getByLabelText('優惠碼')
  fireEvent.change(input, { target: { value: 'OLD10' } })
  click('套用')
  expect(modal().getByRole('alert').textContent).toContain('已過期')
  fireEvent.change(input, { target: { value: ' demo10 ' } })
  click('套用')
  click('前往結帳')
  fireEvent.click(modal().getByRole('radio', { name: /門市取貨/ }))
  fireEvent.change(modal().getByLabelText('取貨門市'), { target: { value: '2' } })
  fireEvent.click(modal().getByRole('radio', { name: /測試卡/ }))
  click('核對訂單')
  expect(modal().getByText('高雄港灣店')).toBeTruthy()
  click('送出模擬訂單 · NT$2,844')
  finish()
  expect(modal().getByRole('alert').textContent).toContain('模擬付款失敗')
  fireEvent.click(modal().getByRole('radio', { name: '取貨付款' }))
  click('核對訂單')
  click('送出模擬訂單 · NT$2,844')
  finish()
  expect(modal().getByText(/HIYORI-1001.*待取貨付款/)).toBeTruthy()
  click('關閉')
  view('hiyori')
  expect(modal().getByRole('button', { name: '3–4 人 售完' }).hasAttribute('disabled')).toBe(true)
  click('關閉')
  fireEvent.click(screen.getByLabelText('我的訂單'))
  click(/HIYORI-1001/)
  click('取消訂單')
  click('確認取消')
  expect(modal().getByText('訂單已取消')).toBeTruthy()
  click('關閉')
  view('hiyori')
  click('3–4 人')
  expect(modal().getByText('可再加入 2 件')).toBeTruthy()
})

test('旅行箱換色保留尺寸並更新加入購物車的品項', () => {
  open('rove')
  view('rove')
  click('內部')
  expect(modal().getByText(/3.9 kg/)).toBeTruthy()
  click('比較選用 26 吋')
  expect(modal().getByText(/18.8 kg/)).toBeTruthy()
  click('象牙白')
  expect(modal().getByAltText('Transit 01・象牙白・內部').getAttribute('src')).toContain('rove/extra-2.webp')
  expect(modal().getByText('一只箱子換三間旅館')).toBeTruthy()
  expect(modal().getByRole('button', { name: '26 吋' }).getAttribute('aria-pressed')).toBe('true')
  click('加入購物車 · NT$6,280')
  expect(modal().getByText('Transit 01・象牙白')).toBeTruthy()
  expect(modal().getByText('26 吋')).toBeTruthy()
})

test('方格可切換主打商品，清單選定的規格與價格同步至詳情和購物車', () => {
  open('grid')
  const feature = within(screen.getByRole('region', { name: '本期主打' }))
  fireEvent.click(feature.getByRole('button', { name: /個人音訊/ }))
  fireEvent.click(feature.getByRole('button', { name: /查看商品/ }))
  expect(modal().getByText('H8 無線耳罩耳機')).toBeTruthy()
  click('關閉')
  const keyboard = within(screen.getAllByRole('article')[0])
  fireEvent.change(keyboard.getByRole('combobox'), { target: { value: '1' } })
  expect(keyboard.getByText('NT$1,790')).toBeTruthy()
  view('grid')
  expect(modal().getByRole('button', { name: '段落茶軸' }).getAttribute('aria-pressed')).toBe('true')
  click('關閉')
  fireEvent.click(keyboard.getByRole('button', { name: '快速加入' }))
  expect(modal().getByText('段落茶軸')).toBeTruthy()
  expect(modal().getByText('訂單摘要')).toBeTruthy()
})

test('SHIFT 切換清單後可從尺寸直接下單，售完尺寸不能加購', () => {
  open('shift')
  fireEvent.click(screen.getByRole('button', { name: '清單陳列' }))
  expect(screen.getByLabelText('清單陳列').getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByLabelText('快速加入 賽道滾邊風衣 XL').hasAttribute('disabled')).toBe(true)
  fireEvent.click(screen.getByLabelText('快速加入 賽道滾邊風衣 M'))
  expect(modal().getByText('賽道滾邊風衣')).toBeTruthy()
  expect(modal().getByText('M')).toBeTruthy()
  click('前往結帳')
  expect(modal().getByText('DELIVERY')).toBeTruthy()
})

test('3C 比較表跟著清單的軸體與價格更新', () => {
  open('grid')
  const cards = screen.getAllByRole('article')
  for (const card of cards.slice(0, 2)) fireEvent.click(within(card).getByRole('checkbox', { name: '比較' }))
  fireEvent.click(screen.getByRole('button', { name: '比較規格' }))
  fireEvent.change(within(cards[0]).getByRole('combobox'), { target: { value: '1' } })
  const table = screen.getByRole('table')
  expect(table.textContent).toContain('75% 緊湊')
  expect(table.textContent).toContain('98% 含數字區')
  expect(table.textContent).toContain('段落茶軸')
  expect(table.textContent).toContain('NT$1,790')
})

test('立即結帳只購買指定品項，保留原購物車', () => {
  vi.useFakeTimers()
  open('grid')
  view('grid')
  click(/^加入購物車/)
  click('關閉')
  fireEvent.click(screen.getByLabelText('查看 M2 無線靜音滑鼠'))
  click('立即結帳')
  click('核對訂單')
  expect(modal().queryByText('K75 三模機械鍵盤')).toBeNull()
  click(/^送出模擬訂單/)
  finish()
  click('關閉')
  fireEvent.click(screen.getByLabelText('購物車，1 件'))
  expect(modal().getByText('K75 三模機械鍵盤')).toBeTruthy()
})

test('四人餐桌按份量配杯盤及手沖組，超過剩餘庫存時不能重複購買', () => {
  open('hiyori')
  fireEvent.click(screen.getByRole('button', { name: '4 人份' }))
  fireEvent.click(screen.getByRole('button', { name: /加入所選/ }))
  expect(modal().getByText('3–4 人')).toBeTruthy()
  expect(modal().getAllByText('4')).toHaveLength(2)
  click('關閉')
  expect(screen.getByRole('button', { name: /加入所選/ }).hasAttribute('disabled')).toBe(true)
})

test('包裝和小卡會保留至珠寶訂單', () => {
  vi.useFakeTimers()
  open('eclat')
  view('eclat')
  click(/^加入購物車/)
  fireEvent.change(modal().getByLabelText(/禮物包裝/), { target: { value: '緞帶禮盒' } })
  fireEvent.change(modal().getByLabelText(/祝福小卡/), { target: { value: '生日快樂' } })
  click('前往結帳')
  click('核對訂單')
  click(/^送出模擬訂單/)
  finish()
  expect(modal().getByText(/緞帶禮盒.*生日快樂/)).toBeTruthy()
})

test('服飾尺寸反白與指定門市同步至結帳', () => {
  open('shift')
  view('shift')
  click('M')
  expect(modal().getByText('67').closest('tr')?.getAttribute('aria-current')).toBe('true')
  fireEvent.change(modal().getByLabelText('取貨店家'), { target: { value: '1' } })
  click('加入並選用門市取貨')
  click('前往結帳')
  expect(modal().getByLabelText(/取貨門市/)).toHaveProperty('value', '1')
})

test('旅行天數、顏色和加購品同步加入', () => {
  open('rove')
  fireEvent.click(screen.getByRole('button', { name: /一週 4–7 天/ }))
  fireEvent.click(screen.getByLabelText('象牙白'))
  fireEvent.click(screen.getByRole('checkbox', { name: /行李分裝收納袋/ }))
  fireEvent.click(screen.getByRole('button', { name: /整組加入購物車/ }))
  for (const label of ['26 吋', 'Transit 01・象牙白', '行李分裝收納袋']) expect(modal().getByText(label)).toBeTruthy()
})

test('SHIFT 從系列看背面、放大布紋，再換搭配單品會重設相簿及尺寸', () => {
  open('shift')
  const campaign = within(screen.getByRole('region', { name: '系列穿搭' }))
  fireEvent.click(campaign.getByRole('button', { name: /入夜以後/ }))
  fireEvent.click(campaign.getByRole('button', { name: /短版騎士夾克/ }))
  click('背面')
  expect(modal().getByAltText('短版騎士夾克・背面').getAttribute('src')).toContain('shift/back-2.webp')
  click('材質')
  click('放大照片')
  expect(modal().getByAltText('短版騎士夾克・材質').getAttribute('src')).toContain('shift/detail-2.webp')
  click('M')
  click(/搭配單品.*石洗寬版丹寧/)
  expect(modal().getByAltText('石洗寬版丹寧・實穿')).toBeTruthy()
  expect(modal().getByRole('button', { name: '28 吋' }).getAttribute('aria-pressed')).toBe('true')
  expect(modal().getByText('石洗純棉丹寧')).toBeTruthy()
})

test('方格從情境進入商品，比較版本連動售價、規格、加入購物車的品項', () => {
  open('grid')
  const advisor = within(screen.getByRole('region', { name: '情境選購' }))
  fireEvent.click(advisor.getByRole('button', { name: '影音剪輯' }))
  fireEvent.click(advisor.getByRole('button', { name: /H8 Sound/ }))
  click('使用情境')
  expect(modal().getByAltText('H8 無線耳罩耳機・使用情境').getAttribute('src')).toContain('scene-3.webp')
  click('選擇版本 降噪版')
  expect(modal().getByText('36 小時')).toBeTruthy()
  expect(modal().getByText('260 g')).toBeTruthy()
  expect(modal().getByRole('button', { name: '降噪版' }).getAttribute('aria-pressed')).toBe('true')
  click('加入購物車 · NT$2,680')
  expect(modal().getByText('降噪版')).toBeTruthy()
})

test.each(Object.keys(stores) as Shop[])('%s 每件商品都提供對應規格的說明，切換時價格和說明同步', (shop) => {
  const catalogs = { hiyori: homeNotes, eclat: jewels, rove: travelNotes }
  for (const item of products[shop]) {
    const { id } = item
    if (isWomens(shop)) {
      const piece = clothing[shop][id - 1]
      expect(piece.name).toBe(item.name)
      const notes = item.variants.map((v, i) => v.name + JSON.stringify(garmentSize(piece, i % sizes[shop].length)))
      expect(new Set(notes).size).toBe(piece.colors.length * sizes[shop].length)
      expect(piece.cut.length + piece.fitting.length + piece.style.length + piece.care.length).toBeGreaterThan(135)
      continue
    }
    const tips =
      shop === 'shift' ? fittingNotes[id].sizes : shop === 'grid' ? guides[id].versions : catalogs[shop][id].choices
    expect(tips).toHaveLength(item.variants.length)
    expect(new Set(tips).size).toBe(tips.length)
    expect(tips.every((t) => t.trim().length > 0)).toBe(true)
    if (shop === 'grid') expect(deviceAdvice[id].answer).toBeTruthy()
    else if (shop === 'shift') expect(fittingNotes[id].test).toBeTruthy()
    else expect(catalogs[shop][id].sections.length).toBeGreaterThanOrEqual(3)
  }
  open(shop)
  view(shop)
  const tip = () => document.querySelector('.sh-match')!.textContent
  const before = tip()
  const choice = products[shop][0].variants[1]
  click(choice.name)
  expect(tip()).not.toBe(before)
  if (shop === 'hiyori') expect(modal().getByText('480 ml')).toBeTruthy()
  expect(modal().getByRole('button', { name: '加入購物車 · ' + money(choice.price) })).toBeTruthy()
})

test.each(Object.keys(stores) as Shop[])('%s 相簿能循環切換，每個品項有獨立圖文可直接捲動閱讀', (shop) => {
  for (const item of products[shop]) {
    const frames = photosFor(shop, item.id)
    expect(new Set(frames.map(([prefix]) => prefix)).size).toBeGreaterThanOrEqual(4)
    expect(frames.every(([, label]) => !!label)).toBe(true)
  }
  open(shop)
  view(shop)
  const frames = photosFor(shop, 1)
  const album = modal().getByRole('region', { name: '商品相簿' })
  const cover = within(album).getByRole('button', { name: '放大照片' })
  fireEvent.click(cover)
  fireEvent.keyDown(cover, { key: 'ArrowLeft' })
  expect(cover.getAttribute('aria-pressed')).toBe('false')
  expect(cover.querySelector('img')?.getAttribute('src')).toContain(frames.at(-1)![0] + '1.webp')
  fireEvent.keyDown(cover, { key: 'ArrowRight' })
  expect(cover.querySelector('img')?.getAttribute('src')).toContain(frames[0][0] + '1.webp')
  const story = modal().getByRole('article')
  if (isWomens(shop)) {
    expect(within(story).getByRole('heading', { name: '布料與剪裁' })).toBeTruthy()
    expect(within(story).getByRole('heading', { name: '洗滌與保養' })).toBeTruthy()
  }
  expect(story.querySelectorAll('img').length).toBeGreaterThanOrEqual(2)
  expect(story.textContent!.length).toBeGreaterThan(280)
  click('返回商品列表')
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('SHIFT 服飾分類、穿搭、尺寸以及照片逐件對應', () => {
  const items = products.shift
  expect(new Set(items.map((p) => p.group)).size).toBe(9)
  expect(edits.flatMap((edit) => edit.ids).sort((a, b) => a - b)).toEqual(items.map((item) => item.id))
  for (const item of items) {
    const [, , length, width] = measurements[item.id]
    expect(length).toHaveLength(item.variants.length)
    expect(width).toHaveLength(item.variants.length)
    expect(pieces[item.id].composition).toBeTruthy()
    expect(streetNotes[item.id].scene).toBeTruthy()
    expect(photosFor('shift', item.id)).toHaveLength(5)
  }
})

test('SHIFT 依品類、材質和現貨尺寸找衣服，切換商品正背面後帶入規格', () => {
  open('shift')
  fireEvent.click(screen.getByRole('button', { name: '選購洋裝' }))
  expect(screen.getAllByRole('article')).toHaveLength(2)
  fireEvent.change(screen.getByLabelText('布料材質'), { target: { value: '丹寧' } })
  fireEvent.change(screen.getByLabelText('現貨尺寸'), { target: { value: 'M' } })
  fireEvent.click(screen.getByRole('button', { name: '單品' }))
  const card = within(screen.getByRole('article'))
  expect(card.getByAltText('背面').getAttribute('src')).toContain('back-18.webp')
  fireEvent.click(card.getByRole('button', { name: '查看 靛藍綁帶襯衫洋裝' }))
  expect(modal().getByRole('button', { name: 'M' }).getAttribute('aria-pressed')).toBe('true')
  expect(modal().getByText('115').closest('tr')?.getAttribute('aria-current')).toBe('true')
  click('加入購物車 · NT$2,390')
  expect(modal().getByText('M')).toBeTruthy()
})

test('SHIFT 主視覺可選整套，售完尺寸停用，上下身分別選尺寸送往結帳', () => {
  open('shift')
  fireEvent.click(screen.getByRole('button', { name: '選購莓紅午後穿搭' }))
  const sizes = screen.getByLabelText('莓紅羅紋針織開襟衫 尺寸')
  const skirt = screen.getByLabelText('炭灰高腰百褶中長裙 尺寸')
  fireEvent.change(skirt, { target: { value: '2' } })
  fireEvent.click(screen.getByRole('button', { name: /整套加入購物車.*3,080/ }))
  expect(modal().getByText('XS')).toBeTruthy()
  expect(modal().getByText('M')).toBeTruthy()
  click('關閉')
  expect(within(sizes).getByRole('option', { name: /XS/ }).hasAttribute('disabled')).toBe(true)
  expect(screen.getByRole('button', { name: '請改選有庫存的尺寸' }).hasAttribute('disabled')).toBe(true)
  fireEvent.change(sizes, { target: { value: '1' } })
  fireEvent.click(screen.getByRole('button', { name: /整套加入購物車/ }))
  expect(modal().getByText('S')).toBeTruthy()
  click('前往結帳')
  click('核對訂單')
  expect(modal().getByRole('button', { name: /送出模擬訂單.*6,160/ })).toBeTruthy()
})

test('SHIFT 可以用常用別名和系列搜尋', () => {
  open('shift')
  for (const [term, count] of [
    ['帽T', 1],
    ['綠蔭散步', 2],
  ] as const) {
    fireEvent.click(screen.getByRole('button', { name: '搜尋商品' }))
    fireEvent.change(modal().getByRole('searchbox'), { target: { value: term } })
    click('送出搜尋')
    expect(screen.getAllByRole('article')).toHaveLength(count)
  }
})

test('晴日由現貨篩選帶入顏色和尺寸，換色保留 M，購物車與相簿都使用所選色', () => {
  open('mori')
  const filters = within(screen.getByRole('group', { name: '現貨尺寸' }))
  fireEvent.click(filters.getByRole('button', { name: '3XL' }))
  expect(screen.getByRole('button', { name: '雲朵混色落肩毛衣 霧紫' }).hasAttribute('disabled')).toBe(true)
  fireEvent.click(filters.getByRole('button', { name: 'M' }))
  fireEvent.click(screen.getByRole('button', { name: '雲朵混色落肩毛衣 奶霜白' }))
  view('mori')
  const photo = () => modal().getByRole('button', { name: '放大照片' }).querySelector('img')!.getAttribute('src')
  expect(photo()).toContain('/mori/alt-1.webp')
  click('細節')
  expect(photo()).toContain('/mori/alt-detail-1.webp')
  click('霧紫')
  expect(photo()).toContain('/mori/1.webp')
  expect(modal().getByRole('button', { name: '霧紫 / M' }).getAttribute('aria-pressed')).toBe('true')
  click('奶霜白')
  click(/^加入購物車/)
  expect(modal().getByText('奶霜白 / M')).toBeTruthy()
  expect(document.querySelector('dialog .sh-lines img')!.getAttribute('src')).toContain('/mori/alt-1.webp')
})

test('FRIDAY CLUB 可切換人氣榜與千元專區，直接從列表選尺寸加入', () => {
  open('friday')
  fireEvent.click(screen.getByRole('button', { name: '人氣排行' }))
  expect(screen.getAllByRole('article')[0].textContent).toContain('刷色滑板牛仔寬褲')
  fireEvent.click(screen.getByRole('button', { name: '千元以下' }))
  expect(screen.getAllByRole('article')).toHaveLength(5)
  fireEvent.click(screen.getByRole('button', { name: '加入 雙線 V 領球衣 L' }))
  expect(modal().getByText('雙線 V 領球衣')).toBeTruthy()
  expect(modal().getByText('L')).toBeTruthy()
})

test('序衣切換造型後上下身能分開選尺寸，整套加入並各自調整數量', () => {
  open('serie')
  fireEvent.click(screen.getByRole('button', { name: /午後剪影/ }))
  const select = (name: string, size: string) =>
    fireEvent.click(within(screen.getByRole('group', { name: name + ' 尺寸' })).getByRole('button', { name: size }))
  select('亞麻收腰西裝背心', 'S')
  select('雙褶亞麻西裝長褲', 'M')
  fireEvent.click(screen.getByRole('button', { name: /整套加入購物車.*5,460/ }))
  const rows = modal().getAllByRole('listitem')
  expect(rows).toHaveLength(2)
  expect(within(rows[0]).getByText('S')).toBeTruthy()
  expect(within(rows[1]).getByText('M')).toBeTruthy()
  fireEvent.click(within(rows[0]).getByRole('button', { name: '增加數量' }))
  expect(modal().getAllByText('NT$7,940').length).toBeGreaterThan(0)
})

test('同尺寸換色遇缺貨時不擅自換成其他尺寸', () => {
  open('mori')
  view('mori')
  click('奶霜白')
  click('奶霜白 / 3XL')
  click('霧紫')
  expect(modal().getByRole('button', { name: '霧紫 / 3XL 售完' }).getAttribute('aria-pressed')).toBe('true')
  expect(modal().getByRole('button', { name: '加入購物車' }).hasAttribute('disabled')).toBe(true)
  click('奶霜白')
  expect(modal().getByRole('button', { name: '奶霜白 / 3XL' }).getAttribute('aria-pressed')).toBe('true')
})
