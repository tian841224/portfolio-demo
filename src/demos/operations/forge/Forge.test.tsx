import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import Forge, {sessionKey} from './Forge'
import {MemoryRouter} from 'react-router'
import { changed, check, earliest, finish, frozen, late, original, sheet, state, summarize, update } from './plan'

afterEach(()=>{cleanup();sessionStorage.removeItem(sessionKey)})
const renderPlanning=()=>render(<MemoryRouter initialEntries={['/?view=plan&order=F-248']}><Forge/></MemoryRouter>)
const preview=original[1]
const click=(name:string|RegExp)=>fireEvent.click(screen.getByRole('button',{name}))

test('同機台時間不相撞，鎖定已開工的排程',()=>{
  expect(summarize(original).minutes).toBe(45)
  expect(summarize(original).delayed).toEqual([preview])
  for(const o of original){
    if(frozen(o))expect(check(original,o)).toContain('已開始')
    else expect(check(original,o)).toBe('')
    expect(finish(o)).toBeLessThanOrEqual(48)
  }
  expect(state(original[0])).toBe('加工中')
  expect(state(original[3])).toBe('已完工')
  expect(check(original,{...preview,machine:2})).toContain('不相容')
  expect(check(original,{...preview,start:17})).toBe('')
  expect(check(original,{...preview,start:18})).toContain('保養時段')
  expect(check(original,{...preview,machine:1})).toContain('F-251')
  expect(check(original,{...preview,start:37})).toContain('超過班次')
})

test('跨機台空檔優先、加時及無空檔條件',()=>{
  const first=earliest(original,preview)!
  expect([first.machine,first.start,finish(first),late(first)]).toEqual([1,9,21,0])
  const revised=update(original,first)
  expect(summarize(revised)).toMatchObject({shifts:1,minutes:0})
  expect(changed(original[1],revised[1])).toBe(true)
  expect(earliest(original,{...preview,extra:8})).toBeUndefined()
  expect(sheet(revised).slice(0,1)).toBe('\uFEFF')
  expect(sheet(revised)).toContain('V-02,F-248,軸承座,S45C,36,10:15,13:15,14:15,0,0,待加工')
  expect(sheet(revised).split('\r\n')).toHaveLength(19)
})

test('編輯中預覽衝突且不能匯出，移往建議時段，顯示比較後可復原',()=>{
  renderPlanning()
  click('延長 15 分鐘')
  click('延長 15 分鐘')
  expect(screen.getByRole('alert').textContent).toMatch(/保養時段/)
  expect(screen.getByRole('button',{name:'套用排程'})).toHaveProperty('disabled',true)
  expect(screen.getByRole('button',{name:'匯出派工表'})).toHaveProperty('disabled',true)
  click('取消')
  click(/最早空檔/)
  click('套用排程')
  expect(screen.getByText('全數準時')).toBeTruthy()
  click('比較')
  expect(screen.getByText('原 F-248')).toBeTruthy()
  click('復原上一步')
  expect(screen.getByText('逾期 45 分鐘')).toBeTruthy()
  expect(screen.queryByText('原 F-248')).toBeNull()
})

test('方向鍵預覽改派，Escape 放棄，Enter 套用',()=>{
  renderPlanning()
  const job=screen.getByRole('button',{name:/F-248 軸承座/})
  const key=(key:string)=>fireEvent.keyDown(job,{key})
  key('ArrowDown')
  expect(screen.getByRole('alert').textContent).toMatch(/F-251/)
  key('Escape')
  expect(screen.queryByRole('alert')).toBeNull()
  key('ArrowLeft')
  key('Enter')
  expect(screen.getByText('逾期 30 分鐘')).toBeTruthy()
  fireEvent.keyDown(window,{key:'z',ctrlKey:true})
  expect(screen.getByText('逾期 45 分鐘')).toBeTruthy()
})

test('工作區直達、建立工單與復原確認，刷新留存，資料損壞仍可還原',()=>{
  const orders=()=>render(<MemoryRouter initialEntries={['/?view=orders&order=F-248']}><Forge/></MemoryRouter>)
  sessionStorage.setItem(sessionKey,JSON.stringify({work:[{id:'F-248'}],jobs:{'F-248':{sales:'X'}},clock:615,moves:[]}))
  const view=orders()
  expect(screen.getByRole('heading',{name:'訂單與工單'})).toBeTruthy()
  click('新增訂單')
  click('建立工單')
  expect(screen.getByLabelText('當前工單')).toHaveProperty('value','F-259')
  expect(screen.getByRole('button',{name:'安排機台'})).toBeTruthy()
  view.unmount()
  render(<MemoryRouter initialEntries={['/?view=shop&order=F-259']}><Forge/></MemoryRouter>)
  expect(screen.getByRole('heading',{name:'現場報工'})).toBeTruthy()
  expect(screen.getByLabelText('當前工單')).toHaveProperty('value','F-259')
  click('重設')
  click('取消')
  expect(screen.getByLabelText('當前工單')).toHaveProperty('value','F-259')
  click('重設')
  click('確認還原')
  expect(screen.getByLabelText('當前工單')).toHaveProperty('value','F-248')
  expect(sessionStorage.getItem(sessionKey)).not.toContain('F-259')
})

test('現場工作台可暫停及復工，報工至終檢異常、處置與複驗',()=>{
  render(<MemoryRouter initialEntries={['/?view=shop&order=F-241']}><Forge/></MemoryRouter>)
  click('暫停')
  fireEvent.change(screen.getByLabelText('暫停原因'),{target:{value:'更換刀具'}})
  click('確認暫停')
  expect(screen.queryByRole('button',{name:'確認報工'})).toBeNull()
  click('復工')
  click('確認報工')
  click('終檢放行')
  click('140.09 mm')
  expect(screen.getByRole('button',{name:'登錄隔離'})).toHaveProperty('disabled',true)
  fireEvent.change(screen.getByLabelText('隔離原因'),{target:{value:'尺寸超差'}})
  click('登錄隔離')
  fireEvent.change(screen.getByLabelText('處置紀錄'),{target:{value:'重測'}})
  click('送交複驗')
  click('139.99 mm')
  click('終檢放行')
  expect(screen.getByRole('button',{name:'成品入庫'})).toBeTruthy()
})
