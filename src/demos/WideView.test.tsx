import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { collection } from './collection/catalog.ts'
import { readings } from './collection/reading.ts'
import { stories } from './collection/stories.ts'
import { makePage } from './collection/Page.tsx'
import Aoba from './identity/Aoba.tsx'
import Arc from './identity/Arc.tsx'
import Brasa from './identity/Brasa.tsx'
import Hanahi from './identity/Hanahi.tsx'
import Luma from './identity/Luma.tsx'
import Pace from './identity/Pace.tsx'
import StudioPage from './studio/StudioPage.tsx'

import { testViewport } from './testViewport.ts'

const resize = testViewport(1440)
afterEach(cleanup)
function press(name: RegExp | string) {
  fireEvent.click(screen.getByRole('button', { name }))
}
function follow(selector: string) {
  fireEvent.click(document.querySelector(selector)!)
  return document.activeElement
}

test.each(collection)('$name 專文、指南與聯絡資料都能直接閱讀，捷徑只移動焦點', (brand) => {
  const Page = makePage(brand)
  render(<Page />, { wrapper: MemoryRouter })
  const main = screen.getByRole('main', { name: brand.name })
  expect(main.textContent).toContain(readings[brand.slug].essay[0])
  for (const [title, copy] of stories[brand.slug].chapters) {
    expect(main.textContent).toContain(title)
    expect(main.textContent).toContain(copy)
  }
  for (const [, name, copy] of readings[brand.slug].entries) {
    expect(main.textContent).toContain(name)
    expect(main.textContent).toContain(copy)
  }
  expect(screen.getByLabelText('聯絡資訊（示意）').textContent).toContain(stories[brand.slug].address)
  expect(follow('.open-journal')?.id).toBe('story')
  if (document.querySelector('.open-index')) expect(follow('.open-index')?.id).toBe('guide')
  const [name, details] = readings[brand.slug].info
  const visit = screen.getByRole('region', { name })
  expect(follow('.open-visit')).toBe(visit)
  for (const [label, text] of Object.entries(details)) {
    expect(visit.textContent).toContain(label)
    expect(visit.textContent).toContain(typeof text === 'string' ? text : text.join(' ').trim())
  }
  expect(visit.querySelectorAll('dt')).toHaveLength(3)
  expect(visit.querySelector('#contact')?.textContent).toContain(stories[brand.slug].address)
  press(/回頁首/)
  expect(document.activeElement?.id).toBe('edition')
  expect(screen.queryByRole('dialog')).toBeNull()
})

test.each([
  [StudioPage, '下一件作品', '雨落在哪一片石板上'],
  [Aoba, '兒童牙科', '周以晴'],
  [Hanahi, '朝陽', 'Soleil'],
  [Arc, 'R8', '車門後方的切面'],
  [Pace, '12 KM', '長坡耐力跑'],
  [Luma, '暖木家庭套房', '獨立起居空間'],
  [Brasa, '田園晚餐', '青豆冷湯'],
] as const)('桌機 %s 可在原地切換主題並檢視地址', (Page, item, copy) => {
  render(<Page />, { wrapper: MemoryRouter })
  press(new RegExp(item))
  expect(screen.getByRole('main').textContent).toContain(copy)
  expect(screen.getByLabelText('聯絡資訊（示意）').textContent).toContain('.example')
  expect(follow('.open-visit')?.id).toBe('contact')
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('炭室目錄可從外側、捲動或鍵盤收起，故事不依賴目錄', () => {
  render(<Brasa />, { wrapper: MemoryRouter })
  const trigger = screen.getByRole('button', { name: '目錄' })
  const panel = document.getElementById('brasa-contents')!
  expect(panel.hidden).toBe(true)
  expect(document.getElementById('chapter')!.textContent).toContain('晚餐從午後三點生火')
  fireEvent.click(trigger)
  expect(panel.hidden).toBe(false)
  fireEvent.pointerDown(screen.getByRole('main'))
  expect(panel.hidden).toBe(true)
  fireEvent.click(trigger)
  fireEvent.scroll(window)
  expect(panel.hidden).toBe(true)
  fireEvent.click(trigger)
  fireEvent.keyDown(document, { key: 'Escape' })
  expect(document.activeElement).toBe(trigger)
  press('從午後生火　↓')
  expect(document.activeElement?.id).toBe('chapter')
})

test('攝影集在頁內用方向鍵換片，也能切換到窄螢幕', () => {
  const Page = makePage(collection.find((c) => c.slug === 'still')!)
  render(<Page />, { wrapper: MemoryRouter })
  press(/Frame 36/)
  expect(document.activeElement?.id).toBe('frame-4')
  fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })
  expect(document.activeElement?.id).toBe('frame-0')
  expect(document.activeElement?.textContent).toContain(stories.still.chapters[0][0])
  act(() => resize(390))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.querySelector('.ed-still')).toBeTruthy()
})

test.each([
  ['folio', '週三到週日', '13:00 至 20:00'],
  ['nagi', '每日兩輪晚席', '17:30 與 20:00'],
  ['blue', '演出日', '19:15'],
  ['reel', '晚場入場時間', '18:40'],
  ['snow', '首班', '08:30'],
] as const)('%s 的到訪時間在桌機和手機都可直接看到', (slug, context, time) => {
  const Page = makePage(collection.find((item) => item.slug === slug)!)
  render(<Page />, { wrapper: MemoryRouter })
  for (const width of [1440, 390, 1440]) {
    act(() => resize(width))
    const visit = screen.getByRole('region', { name: readings[slug].info[0] })
    const emphasis = visit.querySelector('strong')
    expect(emphasis?.textContent).toBe(time)
    expect(emphasis?.closest('dd')?.textContent).toContain(context)
    expect(visit.querySelectorAll('address')).toHaveLength(1)
    expect(visit.querySelector('dialog, details')).toBeNull()
  }
})
