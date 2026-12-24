import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import Tideland from './Tideland'
import { bands, clock, specimens, tide } from './guide'

afterEach(cleanup)

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const click = (name: string | RegExp) => fireEvent.click(button(name))

describe('岩岸自然誌', () => {
  it('模型區分滿潮、乾潮和漲退方向，每層各有兩種生物可查', () => {
    expect(clock(6.25)).toBe('06:15')
    expect(tide(6)).toEqual({ level: 180, phase: '滿潮', exposed: 0 })
    expect(tide(10)).toEqual({ level: 60, phase: '退潮中', exposed: 2 })
    expect(tide(12)).toEqual({ level: 20, phase: '乾潮', exposed: 3 })
    expect(tide(14)).toEqual({ level: 60, phase: '漲潮中', exposed: 2 })
    expect(tide(18)).toEqual(tide(6))
    bands.forEach((_, i) => expect(specimens.filter(s => s.band === i)).toHaveLength(2))
  })

  it('拖曳時間追蹤露出的最低岩層，也可以查看水下的棲地', () => {
    render(<Tideland/>)
    const chart = screen.getByRole('slider')
    fireEvent.change(chart, { target: { value: '8.75' } })
    const shore = within(screen.getByRole('group', { name: '選擇潮間帶' }))
    expect(shore.getByText('高潮帶').getAttribute('aria-pressed')).toBe('true')
    expect(chart.getAttribute('aria-valuetext')).toContain('08:45')
    fireEvent.click(shore.getByText('低潮帶'))
    expect(screen.getByText('海水覆蓋')).toBeTruthy()
    click('12:00')
    expect(screen.getByText('岩面露出')).toBeTruthy()
    expect(button('石蓴')).toBeTruthy()
    click('18:00')
    expect(screen.getByText('海水覆蓋')).toBeTruthy()
  })

  it('可切換分帶、作答、切換圖鑑，記下觀察時間並確認後清除', () => {
    render(<Tideland/>)
    const filter = within(screen.getByRole('group', { name: '依潮間帶篩選' }))
    fireEvent.click(filter.getByText('中潮帶'))
    expect(screen.queryByRole('button', { name: '觀察石蓴' })).toBeNull()
    click('觀察白紋方蟹')
    click('放大檢視全圖')
    click('回到觀察筆記')
    click('三對')
    expect(screen.getByRole('status').textContent).toContain('再想想')
    click('四對')
    expect(screen.getByRole('status').textContent).toContain('答對了')
    click(/記錄觀察/)
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'ArrowRight' })
    expect(screen.getByRole('dialog', { name: '石蓴觀察筆記' })).toBeTruthy()
    expect(screen.queryByRole('status')).toBeNull()
    click('關閉')
    click('12:00')
    click(/觀察清單/)
    expect(screen.getByText(/10:00.*退潮中/)).toBeTruthy()
    click('石蓴已觀察')
    expect(screen.getByText(/12:00.*乾潮/)).toBeTruthy()
    click('清空清單')
    click('保留')
    expect(screen.getByText('2 / 6')).toBeTruthy()
    click('清空清單')
    click('確認清除')
    expect(screen.getByText('0 / 6')).toBeTruthy()
    expect(button('石蓴已觀察').getAttribute('aria-pressed')).toBe('false')
  })
})
