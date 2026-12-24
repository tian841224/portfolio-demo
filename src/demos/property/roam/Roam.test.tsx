import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Roam from './Roam'
import { storageKey, type Catalog } from './rental'
import { destinations, homes, journey } from './routes'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
const start = (route = '/') =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <Roam />
    </MemoryRouter>,
  )
const read = (): Catalog => JSON.parse(sessionStorage.getItem(storageKey)!)
const button = (name: string | RegExp) => screen.getByRole('button', { name }) as HTMLButtonElement
const press = (name: string | RegExp) => fireEvent.click(button(name))
const select = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } })

test('路程包含候車與轉乘，通勤費上限為月票，步行可免票', () => {
  expect(journey(homes[0], 'hub')).toMatchObject({
    duration: 24,
    walk: 8,
    leave: '8:36',
    fare: 20,
    total: 17600,
  })
  expect(journey(homes[1], 'hub')).toMatchObject({ duration: 33, fare: 35, commuteCost: 1200, total: 14600 })
  expect(journey(homes[0], 'campus')).toMatchObject({ duration: 12, fare: 0, commuteCost: 0 })
  for (const home of homes)
    for (const dest of destinations) {
      const t = journey(home, dest)
      expect(t.rides.length).toBeLessThanOrEqual(2)
      expect(t.rides.every((r) => r.stops.length > 1)).toBe(true)
      if (t.rides.length === 2) expect(t.rides[0].end).toEqual(t.rides[1].start)
    }
})

test('地圖租金和詳情同步，變更目的地、月租與生活機能可還原空結果', () => {
  start()
  press(/^\$12,900，/)
  expect(button(/市圖旁的樹景套房\s*中城區/).getAttribute('aria-pressed')).toBe('true')
  press('詳情，市圖旁的樹景套房')
  expect(screen.getByText('NT$14,600')).toBeTruthy()
  press('返回地圖找房')
  select('通勤到', 'campus')
  select('通勤時間', '15')
  select('月租上限', '10000')
  expect(screen.getByText('1 間')).toBeTruthy()
  press('更多條件')
  press('有電梯')
  press('查看 0 間')
  expect(screen.getByText('沒有符合條件的房源')).toBeTruthy()
  press('查看全部房源')
  expect(screen.getByText('8 間')).toBeTruthy()
})

test('收藏後可比較成本，排序與地圖鍵盤導覽保留收藏', () => {
  start()
  const map = screen.getByRole('region', { name: /租屋地圖/ })
  expect(button('縮小地圖').disabled).toBe(true)
  fireEvent.keyDown(map, { key: '+' })
  expect(button('縮小地圖').disabled).toBe(false)
  press('地圖全覽')
  press('收藏植栽陽台的老公寓')
  expect(button('比較').disabled).toBe(true)
  press('收藏市圖旁的樹景套房')
  press('收藏 2')
  expect(screen.getAllByRole('article').length).toBe(2)
  select('房源排序', '總支出最低')
  expect(within(screen.getAllByRole('article')[0]).getByText('市圖旁的樹景套房')).toBeTruthy()
  press('比較')
  expect(screen.getByText(/每月支出相差 NT\$3,000/)).toBeTruthy()
  press('返回收藏')
  press('取消收藏市圖旁的樹景套房')
  expect(button('比較').disabled).toBe(true)
})

test('縮放範圍、試算與筆記保留。房源預約改期確認才變更，撤約後留下歷史', () => {
  const app = start()
  press('放大地圖')
  select('地圖標示', '月支出')
  const viewport = document.querySelector('.ro-city')?.getAttribute('viewBox')
  press('詳情，植栽陽台的老公寓')
  select('每月通勤', '8')
  select('每月用電', '180')
  select('抵達時間', '510')
  expect(screen.getByText('NT$18,290')).toBeTruthy()
  expect(screen.getByText(/8:06 出門/)).toBeTruthy()
  select('我的看屋筆記', '想量樓梯淨寬')
  press('返回地圖找房')
  expect(document.querySelector('.ro-city')?.getAttribute('viewBox')).toBe(viewport)
  expect(button(/^\$18,290，/)).toBeTruthy()
  press('詳情，植栽陽台的老公寓')
  press('預約看屋')
  expect(screen.getByText('想量樓梯淨寬')).toBeTruthy()
  fireEvent.click(screen.getAllByText('可預約')[0])
  press('核對行程')
  press('確認預約')
  expect(screen.getByRole('heading', { name: '預約完成' })).toBeTruthy()
  const original = read().meetings[0]
  press('改期')
  expect(screen.getByText('原預約').closest('button')?.disabled).toBe(true)
  fireEvent.click(screen.getAllByText('可預約')[0])
  press('核對行程')
  expect(read().meetings[0]).toEqual(original)
  press('確認改期')
  expect(read().meetings[0].previous).toHaveLength(1)
  app.unmount()
  start('/?view=visit&visit=1201')
  expect(screen.getByRole('heading', { name: '改期完成' })).toBeTruthy()
  press('取消預約')
  press('保留預約')
  press('取消預約')
  press('確認取消')
  expect(read().meetings[0].status).toBe('已取消')
  expect(screen.getByRole('heading', { name: '已取消預約' })).toBeTruthy()
})
test('已下架物件退出地圖，但仍在收藏與歷史看屋行程中，重刊不復活原約', () => {
  start('/?view=listing&home=4')
  press('收藏')
  press('預約看屋')
  fireEvent.click(screen.getAllByText('可預約')[0])
  press('核對行程')
  press('確認預約')
  press('查看房源')
  press('模擬房東下架')
  expect(screen.getByText(/將一併取消/)).toBeTruthy()
  press('確認下架')
  expect(screen.queryByText('預約看屋')).toBeNull()
  expect(read().meetings[0].status).toBe('房源下架')
  press('收藏 1')
  press('詳情，市圖旁的樹景套房')
  press('模擬房東重新刊登')
  press('確認重刊')
  expect(read().meetings[0].status).toBe('房源下架')
  expect(button('預約看屋')).toBeTruthy()
  press('示範設定')
  press('重設示範')
  press('確認重設')
  expect(read().saved).toEqual([])
})
