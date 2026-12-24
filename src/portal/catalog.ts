import { categories, demos, websiteTypes, type Demo } from '../demos/registry.ts'

export const facets = [
  ['industry', '產業'], ['style', '風格'], ['color', '配色'], ['layout', '版面'], ['features', '展示內容'],
] as const

export const directory = websiteTypes.map(type => ({
  ...type,
  entries: demos.filter(demo => type.categories.includes(demo.category)),
  available: type.categories.filter(key => demos.some(demo => demo.category === key)),
}))

export function currentType(params: URLSearchParams) {
  // 舊點餐書籤仍可找到已併入 POS 的兩套作品。
  if (params.get('type') === 'ordering' || params.get('category') === 'ordering')
    return directory.find(type => type.id === 'pos')!
  return directory.find(type => type.categories.some(key => key === params.get('category')))
    ?? directory.find(type => type.id === params.get('type'))
    ?? directory[0]
}
export const filtersFor = (entries: Demo[]) => facets.map(([key, label]) => ({
  key, label, values: [...new Set(entries.flatMap(demo => demo[key]))],
}))

export function matches(demo: Demo, params: URLSearchParams) {
  const category = params.get('category')
  if (category && category !== 'ordering' && category !== demo.category) return false
  for (const [key] of facets) {
    const value = params.get(key)
    if (value && ![demo[key]].flat().includes(value)) return false
  }
  const parent = websiteTypes.find(type => type.categories.includes(demo.category))
  const keywords = [demo.name, demo.caption, parent?.label, categories[demo.category][0] + '網站', ...facets.map(([key]) => demo[key])]
    .flat().join(' ').normalize('NFKC').toLowerCase()
  return (params.get('q') ?? '').normalize('NFKC').trim().toLowerCase().split(/\s+/).every(word => keywords.includes(word))
}

// 只在本類零筆時使用。連結保留原文，跨類型不帶原來的細分類及進階篩選。
export function keywordRoutes(query: string) {
  if (!query.trim()) return []
  const params = new URLSearchParams({ q: query })
  return directory.flatMap(({ id, label, entries }) => {
    const count = entries.filter(demo => matches(demo, params)).length
    const to = '/?' + new URLSearchParams({ type: id, q: query })
    return count ? [{ id, label, to, count }] : []
  })
}
