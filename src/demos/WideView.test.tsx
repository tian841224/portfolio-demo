import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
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
HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}
HTMLDialogElement.prototype.close = function () {
  this.open = false
}
afterEach(cleanup)
function press(name: RegExp | string) {
  fireEvent.click(screen.getByRole('button', { name }))
}
function read(selector: string) {
  fireEvent.click(document.querySelector(selector)!)
  return within(screen.getByRole('dialog'))
}

test.each(collection)('$name 在桌機可閱讀專文並從聯絡資訊回到原先篩選', (brand) => {
  const Page = makePage(brand)
  render(
    <MemoryRouter initialEntries={[{ pathname: '/demos/brand/' + brand.slug, state: { portalSearch: '?q=test' } }]}>
      <Page />
    </MemoryRouter>,
  )
  expect(screen.getByRole('main', { name: brand.name }).classList.contains('wide-' + brand.slug)).toBe(true)
  expect(read('.open-journal').getByRole('heading', { level: 2 }).textContent).toBe(readings[brand.slug].essay[0])
  press('關閉')
  const info = read('.open-visit')
  expect(info.getByLabelText('聯絡資訊（示意）').textContent).toContain(stories[brand.slug].address)
  expect(info.getByRole('link', { name: '← 返回展示中心' }).getAttribute('href')).toBe('/?q=test')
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
  expect(read('.open-visit').getByLabelText('聯絡資訊（示意）').textContent).toContain('.example')
})

test('攝影燈箱可鍵盤換片，切換到窄螢幕會卸載燈箱', () => {
  const Page = makePage(collection.find((c) => c.slug === 'still')!)
  render(<Page />, { wrapper: MemoryRouter })
  press(/Frame 36/)
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  expect(screen.getByRole('dialog').textContent).toContain(stories.still.chapters[0][0])
  act(() => resize(390))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(document.querySelector('.ed-still')).toBeTruthy()
})
