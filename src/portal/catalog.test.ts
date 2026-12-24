import { expect, test } from 'vitest'
import { categories, demos } from '../demos/registry.ts'
import { matches } from './catalog.ts'

test('每張作品卡的完整名稱與用途標題都能在所屬類別中搜尋', () => {
  for (const demo of demos) {
    const caption = demo.caption ?? categories[demo.category][0]
    const params = new URLSearchParams({ category: demo.category, q: demo.name + '　' + caption })
    expect(matches(demo, params), demo.id).toBe(true)
  }
})

test('全形空格與英文大小寫不影響搜尋，仍比對類別與篩選條件', () => {
  const dispatch = demos.find(demo => demo.id === 'dashboard-dispatch')!
  const stay = demos.find(demo => demo.id === 'booking-stay')!
  const params = new URLSearchParams({ q: '　DISPATCH　 物流派車與簽收　', category: 'dashboard' })
  expect(matches(dispatch, params)).toBe(true)
  params.set('q', '旅客訂房與改期')
  expect(matches(stay, params)).toBe(false)
  params.set('category', 'booking')
  expect(matches(stay, params)).toBe(true)
  params.set('style', '不存在的風格')
  expect(matches(stay, params)).toBe(false)
})
