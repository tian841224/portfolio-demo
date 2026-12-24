import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { initial, load, newDraft, removeEntry, results, stage, storeEntry, submerged } from './observations'
import { afterEach, describe, expect, it } from 'vitest'
import Tideland from './Tideland'
import { bands, clock, specimens, tide } from './guide'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
const open = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Tideland />
    </MemoryRouter>,
  )
const press = (label: string | RegExp) => fireEvent.click(screen.getByText(label, { selector: 'button' }))
const notes = () => fireEvent.click(screen.getByText('觀察簿', { selector: 'nav button' }))
describe('岩岸自然誌', () => {
  it('模型區分滿潮、乾潮和漲退方向，每層各有兩種生物可查', () => {
    expect(clock(6.25)).toBe('06:15')
    expect(tide(6)).toEqual({ level: 180, phase: '滿潮', exposed: 0 })
    expect(tide(10)).toEqual({ level: 60, phase: '退潮中', exposed: 2 })
    expect(tide(12)).toEqual({ level: 20, phase: '乾潮', exposed: 3 })
    expect(tide(14)).toEqual({ level: 60, phase: '漲潮中', exposed: 2 })
    expect(tide(18)).toEqual(tide(6))
    bands.forEach((_, i) => expect(specimens.filter((s) => s.band === i)).toHaveLength(2))
  })

  it('拖曳時間追蹤露出的最低岩層，也可以查看水下的棲地', () => {
    open()
    const chart = screen.getByLabelText('模擬潮汐時間')
    fireEvent.change(chart, { target: { value: '8.75' } })
    const shore = within(screen.getByLabelText('選擇潮間帶'))
    expect(shore.getByText('高潮帶').closest('button')!.getAttribute('aria-pressed')).toBe('true')
    expect(chart.getAttribute('aria-valuetext')).toContain('08:45')
    fireEvent.click(shore.getByText('低潮帶'))
    expect(screen.getByText('海水覆蓋')).toBeTruthy()
    press('12:00')
    expect(screen.getByText('岩面露出')).toBeTruthy()
    expect(screen.getByText('石蓴')).toBeTruthy()
    press('18:00')
    expect(screen.getByText('海水覆蓋')).toBeTruthy()
  })

  it('依分帶找圖鑑、放大、作答、收藏及翻頁', () => {
    open()
    press('翻閱圖鑑')
    press('中潮帶')
    expect(screen.queryByText('石蓴')).toBeNull()
    fireEvent.click(screen.getByText('白紋方蟹'))
    fireEvent.click(screen.getByLabelText('放大檢視全圖'))
    fireEvent.click(screen.getByLabelText('回到觀察筆記'))
    press('三對')
    expect(screen.getByRole('status').textContent).toContain('再想想')
    press('四對')
    expect(screen.getByRole('status').textContent).toContain('答對了')
    press('收藏文章')
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByText('石蓴', { selector: 'h1' })).toBeTruthy()
    expect(screen.queryByRole('status')).toBeNull()
    press('閱讀收藏')
    expect(screen.getByText('白紋方蟹')).toBeTruthy()
    expect(screen.queryByText('石蓴')).toBeNull()
    expect(load().entries.length).toBe(0)
  })
  it('從岩岸草稿比對到修訂名稱，返回該時刻保留當時的實際站位', () => {
    open()
    press('12:00')
    press('記下這個站位')
    press('存入觀察簿')
    expect(screen.getByText(/還沒留下辨識/)).toBeTruthy()
    press('斗笠狀殼有放射紋')
    press('對照笠螺')
    press('帶回草稿作為暫定名稱')
    fireEvent.change(screen.getByLabelText('觀察描述'), { target: { value: '濕石上有放射紋' } })
    fireEvent.change(screen.getByLabelText('暫定名稱'), { target: { value: '4' } })
    press('存入觀察簿')
    expect(load().entries[0].species).toBe(4)
    expect(screen.getByText('待核對')).toBeTruthy()
    press('修訂紀錄')
    press('對照笠螺')
    press('帶回草稿作為暫定名稱')
    press('儲存修訂')
    const latest = load().entries[0]
    expect(latest).toMatchObject({ place: 2, hour: 12, species: 3, detail: '濕石上有放射紋' })
    expect(latest.past[0].species).toBe(4)
    press('回到該時刻')
    expect(screen.getByLabelText('模擬潮汐時間').getAttribute('aria-valuetext')).toContain('12:00')
    expect(screen.getByText('近海潮池')).toBeTruthy()
  })
  it('未命名也可存，多筆同種不覆蓋，清空和刪除都保留閱讀收藏', () => {
    const j = initial()
    let next = { ...j, bookmarks: [5] }
    for (const species of [-1, 2, 2]) {
      next = storeEntry({ ...next, draft: { ...newDraft(next, species), detail: '石上附著的殼' } })
    }
    expect(next.entries).toHaveLength(3)
    expect(stage(next.entries[2])).toBe('待辨識')
    expect(submerged({ place: 2, hour: 6 })).toBe(true)
    expect(removeEntry(next, 2).entries.map((e) => e.id)).toEqual([3, 1])
    expect(removeEntry(next, 'all')).toMatchObject({ bookmarks: [5], entries: [] })
    expect(results({ ...j, query: 'ulva' }).map((x) => x.index)).toEqual([1])
  })
  it('重整接續草稿、拒絕意外覆寫，刪除需確認，過期連結回觀察簿', () => {
    open()
    press('記下這個站位')
    press('厚圓螺殼有疣突')
    cleanup()
    open('/?view=form')
    notes()
    press('新增觀察')
    press('繼續草稿')
    press('存入觀察簿')
    press('刪除這筆')
    press('保留')
    expect(load().entries).toHaveLength(1)
    press('刪除這筆')
    press('確認刪除')
    expect(load().entries).toHaveLength(0)
    cleanup()
    open('/?view=note&id=1')
    expect(screen.getByText('觀察簿', { selector: 'h1' })).toBeTruthy()
  })
})
