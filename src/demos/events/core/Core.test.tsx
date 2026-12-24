import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { agenda, calendar, choose, conflicts, days, rooms } from './agenda'
import Core from './Core'

afterEach(cleanup)
const click=(label:string)=>fireEvent.click(screen.getByLabelText(label))
const press=(label:string)=>fireEvent.click(screen.getByText(label,{selector:'button'}))

test('兩天三廳各四場，排程可映射至 15 分鐘格並且同廳無衝突',()=>{
  expect(new Set(agenda.map(t=>t.id)).size).toBe(24)
  days.forEach((_,day)=>rooms.forEach((_,room)=>{
    const list=agenda.filter(t=>t.day===day&&t.room===room)
    expect(list).toHaveLength(4)
    for(const t of list){
      expect(t.start%15+t.end%15).toBe(0)
      expect(t.end>t.start&&t.start>=570&&t.end<=945).toBe(true)
      expect(conflicts(list,t)).toEqual([])
    }
  }))
})

test('相接場次與其他日期可以共存，取代多場後依日期和時間排序',()=>{
  const [a,b,c,d]=agenda
  expect(conflicts([a],d)).toEqual([])
  const chosen=[b,d,agenda[12]]
  expect(conflicts(chosen,c)).toEqual([b,d])
  expect(choose(chosen,c)).toEqual([c,agenda[12]])
  expect(chosen).toEqual([b,d,agenda[12]])
})

test('iCalendar 採 UTC 時刻、CRLF、75 位元組折行、文字跳脫與可選提醒',()=>{
  const title='核聚;台北,分場\\選擇\n下一行'
  const first={...agenda[0],title}
  const file=calendar([first,agenda.at(-1)!],true,new Date('2027-10-01T02:03:04Z'))
  expect(file.endsWith('END:VCALENDAR\r\n')).toBe(true)
  for(const line of file.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  const flat=file.replaceAll('\r\n ','')
  expect(flat).toContain('SUMMARY:核聚\\;台北\\,分場\\\\選擇\\n下一行')
  expect(flat).toContain('DTSTAMP:20271001T020304Z')
  expect(flat).toContain('DTSTART:20271016T013000Z\r\nDTEND:20271016T023000Z')
  expect(flat).toContain('DTSTART:20271017T064500Z\r\nDTEND:20271017T074500Z')
  expect(flat.match(/BEGIN:VALARM\r\nACTION:DISPLAY\r\nTRIGGER:-PT15M/g)).toHaveLength(2)
  expect(flat).toContain('DESCRIPTION:'+first.title.replaceAll('\\','\\\\').replaceAll(';','\\;').replaceAll(',','\\,').replaceAll('\n','\\n'))
  expect(flat).toContain(first.description)
  expect(calendar([first],false)).not.toContain('VALARM')
})

test('在兩天中尋找講者與議題，檢閱詳細資料並回到完整議程',()=>{
  render(<Core/>)
  fireEvent.change(screen.getByLabelText('搜尋講者或議題'),{target:{value:'周澄'}})
  expect(screen.getAllByRole('article')).toHaveLength(3)
  fireEvent.change(screen.getByLabelText('主題'),{target:{value:'前端開發'}})
  expect(screen.getAllByRole('article')).toHaveLength(1)
  fireEvent.click(screen.getByRole('button',{name:/14:45.*15:45.*A 主舞台.*瀏覽器裡的一公尺光影.*周澄.*前端開發/}))
  expect(screen.getByText(agenda.at(-1)!.description)).toBeTruthy()
  fireEvent.click(within(screen.getByRole('dialog')).getByText('創意工程師'))
  expect(screen.getAllByRole('article')).toHaveLength(3)
  fireEvent.change(screen.getByLabelText('搜尋講者或議題'),{target:{value:'沒有這場'}})
  expect(screen.getByText('找不到符合的場次')).toBeTruthy()
  press('清除篩選')
  expect(screen.getAllByRole('article')).toHaveLength(12)
})

test('對照衝突可保留原議程或確認取代，支援從明細移除與清空重設',()=>{
  render(<Core/>)
  const [,b,c,d]=agenda
  click('匯出行事曆')
  expect(screen.getByText(/請先在議程中加入/)).toBeTruthy()
  click('關閉')
  click('加入'+b.title)
  click('加入'+d.title)
  fireEvent.click(screen.getByRole('button',{name:/09:30.*11:00.*C 實驗室.*用程式畫一張會呼吸的海圖.*周澄.*資料視覺化/}))
  press('加入我的議程')
  expect(screen.getByText('將取代以下 2 場')).toBeTruthy()
  press('保留原議程')
  expect(screen.getByLabelText('移除'+b.title)).toBeTruthy()
  click('加入'+c.title)
  press('確認取代')
  fireEvent.click(screen.getByText('我的議程'))
  expect(screen.getAllByRole('article')).toHaveLength(1)
  fireEvent.click(screen.getByRole('button',{name:/09:30.*11:00.*C 實驗室.*用程式畫一張會呼吸的海圖.*周澄.*資料視覺化/}))
  press('從我的議程移除')
  expect(screen.getByText('還沒加入議程')).toBeTruthy()
  press('瀏覽完整議程')
  click('加入'+d.title)
  click('重設展示')
  expect(screen.getByLabelText('加入'+d.title)).toBeTruthy()
})
