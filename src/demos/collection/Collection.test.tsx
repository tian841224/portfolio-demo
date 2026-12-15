import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { collection, type Slug } from './catalog.ts'
import { stories } from './stories.ts'
import { makePage } from './Page.tsx'
import { App } from '../../App.tsx'

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

function open(slug: Slug) {
  const Page = makePage(collection.find(item => item.slug === slug)!)
  render(<Page />, { wrapper: MemoryRouter })
}

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

test.each(collection)('$name 主圖與細節照使用本地路徑，兩段介紹和聯絡資訊可直接閱讀', ({ slug }) => {
  vi.stubEnv('BASE_URL', '/sub/')
  open(slug)
  const story = stories[slug]
  const images = screen.getAllByRole('img')
  for (const img of images) {
    expect(img.getAttribute('alt')).toBeTruthy()
    expect(img.getAttribute('src')).toMatch(new RegExp('^/sub/collection/' + slug + '/(cover|detail)\\.webp$'))
  }
  expect(new Set(images.map(img => img.getAttribute('src'))).size).toBe(2)
  for (const [heading, text] of story.chapters) {
    expect(screen.getByRole('heading', { name: heading })).toBeTruthy()
    expect(screen.getByText(text)).toBeTruthy()
  }
  const contact = screen.getByLabelText('聯絡資訊（示意）')
  expect(contact.textContent).toContain(story.address)
  expect(contact.textContent).toContain('hello@' + slug + '.example')
  expect(document.querySelector('form,select,input,textarea,[aria-pressed]')).toBeNull()
  expect(document.body.textContent).not.toMatch(/預約|預訂|報名|試算|預購|選位|重新開始|預覽|計時器/)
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
