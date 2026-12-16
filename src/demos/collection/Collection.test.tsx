import { testViewport } from '../testViewport.ts'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { collection, type Slug } from './catalog.ts'
import { readings } from './reading.ts'
import { stories } from './stories.ts'
import { makePage } from './Page.tsx'
import { App } from '../../App.tsx'

testViewport(390)

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

function open(slug: Slug) {
  const Page = makePage(collection.find(item => item.slug === slug)!)
  render(<Page />, { wrapper: MemoryRouter })
}

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

test.each(collection)('$name 主圖與細節照使用本地路徑，專文、指南、實用資訊與聯絡資料可直接閱讀', ({ slug, guideTitle }) => {
  vi.stubEnv('BASE_URL', '/sub/')
  open(slug)
  const story = stories[slug]
  const images = screen.getAllByRole('img')
  for (const img of images) {
    expect(img.getAttribute('alt')).toBeTruthy()
    expect(img.getAttribute('src')).toMatch(new RegExp('^/sub/collection/' + slug + '/(cover|detail|[123])\\.webp$'))
  }
  const paths = images.map(img => img.getAttribute('src'))
  for (const scene of ['cover', 'detail']) expect(paths).toContain('/sub/collection/' + slug + '/' + scene + '.webp')
  for (const [heading, text] of story.chapters) {
    expect(screen.getByRole('heading', { name: heading })).toBeTruthy()
    expect(screen.getByText(text)).toBeTruthy()
  }
  const { essay, entries, info: [title, facts] } = readings[slug]
  const main = screen.getByRole('main')
  for (const text of essay) expect(main.textContent).toContain(text)
  const guide = screen.getByRole('region', { name: guideTitle })
  expect(guide.querySelectorAll('h3')).toHaveLength(3)
  for (const [label, name, copy] of entries) {
    for (const text of [label, name, copy]) expect(guide.textContent).toContain(text)
  }
  const info = screen.getByRole('region', { name: title })
  expect(info.querySelectorAll('dt')).toHaveLength(3)
  for (const text of Object.values(facts)) {
    expect(info.textContent).toContain(typeof text === 'string' ? text : text.join(' ').trim())
  }
  const contact = screen.getByLabelText('聯絡資訊（示意）')
  expect(contact.textContent).toContain(story.address)
  expect(contact.textContent).toContain('hello@' + slug + '.example')
  expect(document.querySelector('form,select,input,textarea,[aria-pressed]')).toBeNull()
  expect(document.body.textContent).not.toMatch(/預約|預訂|報名|試算|預購|選位|重新開始|預覽|計時器/)
})

test('從展示中心以新主題搜尋，導覽可直接跳到對應段落', async () => {
  render(<MemoryRouter initialEntries={['/?q=本月豆單']}><App /></MemoryRouter>)
  fireEvent.click(screen.getByRole('link', { name: '體驗 溪間咖啡 Rill' }))
  const guide = await screen.findByRole('region', { name: '本月豆單' })
  guide.scrollIntoView = vi.fn()
  click('本月豆單')
  expect(guide.scrollIntoView).toHaveBeenCalledOnce()
  expect(guide.textContent).toContain('早班配方')
})

test('搜尋與分類保留，回到剛才瀏覽的作品', async () => {
  render(<MemoryRouter initialEntries={['/?category=culture&q=爵士']}><App /></MemoryRouter>)
  fireEvent.click(screen.getByRole('link', { name: '體驗 藍調現場 Blue Hour' }))
  fireEvent.click(await screen.findByRole('link', { name: '← 返回展示中心' }))
  expect(screen.getByRole('searchbox')).toHaveProperty('value', '爵士')
  expect(screen.getByRole('button', { name: '藝文形象' }).getAttribute('aria-pressed')).toBe('true')
  expect(document.activeElement).toBe(screen.getByRole('link', { name: '體驗 藍調現場 Blue Hour' }))
})

test.each(['helios', 'form', 'reel'] as const)('%s 的橫幅畫廊可切換情境照', slug => {
  open(slug)
  const art = () => screen.getByRole('banner').querySelector('img')!.alt
  expect(art()).toBe(stories[slug].cover)
  click('切換情境照')
  expect(art()).toBe(stories[slug].detail)
  click('切換情境照')
  expect(art()).toBe(stories[slug].cover)
})

test.each(['levain', 'relay', 'muse', 'blue', 'ridge', 'snow'] as const)('%s 首頁索引可直達三個對應項目', slug => {
  open(slug)
  const banner = screen.getByRole('banner')
  for (const [, name] of readings[slug].entries) {
    const target = screen.getByRole('heading', { name }).closest('article')!
    target.scrollIntoView = vi.fn()
    fireEvent.click(within(banner).getByRole('button', { name: new RegExp(name) }))
    expect(target.scrollIntoView).toHaveBeenCalledOnce()
  }
})

test('光座戲院的兩個放映時段分別導向對應的劇情介紹', () => {
  open('reel')
  for (const [index, time] of ['14:00', '19:00'].entries()) {
    const [title] = stories.reel.chapters[index]
    const article = screen.getByRole('heading', { name: title }).closest('article')!
    article.scrollIntoView = vi.fn()
    fireEvent.click(screen.getByRole('button', { name: new RegExp(time + '.*' + title) }))
    expect(article.scrollIntoView).toHaveBeenCalledOnce()
  }
})

test.each([
  ['rill', '3 杯', '咖啡粉 45 g'],
  ['velo', '62 km', '+920 m'],
  ['helios', '15 時', '65 kW'],
  ['form', '顯示尺寸', '76 cm'],
  ['scent', '尾調', '雪松與白麝香'],
  ['folio', '往南的月台', '彈珠汽水'],
  ['clay', '掌心小杯', '口徑 7 cm'],
  ['dawn', '抬頭看球頂', '回到地面'],
  ['still', 'Frame 18', '回到封面'],
] as const)('%s 的主題操作會更新正在看的內容', (slug, trigger, result) => {
  open(slug)
  const before = document.body.textContent!
  fireEvent.click(screen.getByRole('button', { name: new RegExp(trigger) }))
  expect(document.body.textContent).not.toBe(before)
  expect(document.body.textContent).toContain(result)
})

test.each([
  ['soma', '週六', '雙人練習'],
  ['desk', '玻璃會議室', '玻璃會議室'],
  ['hours', '錶冠', '錶殼與錶冠特寫'],
  ['sail', '17:30', '往燈塔的方向'],
] as const)('%s 切換情境後同步更新圖片與說明', (slug, trigger, label) => {
  open(slug)
  const banner = within(screen.getByRole('banner'))
  expect(banner.queryByRole('img', { name: label })).toBeNull()
  fireEvent.click(banner.getByRole('button', { name: new RegExp(trigger) }))
  expect(banner.getByRole('img', { name: label }).getAttribute('src')).toContain('/collection/' + slug + '/')
})
