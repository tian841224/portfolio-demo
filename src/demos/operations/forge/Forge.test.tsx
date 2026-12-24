import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import Forge, {sessionKey} from './Forge'
import {MemoryRouter} from 'react-router'
import { execute, inspectors, operators, seed } from './factory'
import { type Action } from './model'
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
  const paper=within(document.querySelector<HTMLElement>('.fg-edit')!)
  const tools=within(document.querySelector<HTMLElement>('.fg-tools')!)
  const control=(name:string|RegExp)=>paper.getByText(name,{selector:'button'})
  const extend=paper.getByLabelText('延長 15 分鐘',{selector:'button'})
  fireEvent.click(extend)
  fireEvent.click(extend)
  expect(paper.getByText(/保養時段/,{selector:'[role=alert]'}).textContent).toMatch(/保養時段/)
  const apply=()=>control('套用排程')
  expect(apply()).toHaveProperty('disabled',true)
  expect(screen.getByLabelText('匯出派工表',{selector:'button'})).toHaveProperty('disabled',true)
  fireEvent.click(control('取消'))
  fireEvent.click(control(/最早空檔/))
  fireEvent.click(apply())
  expect(screen.getByText('全數準時',{selector:'.fg-good'})).toBeTruthy()
  fireEvent.click(tools.getByText('比較',{selector:'button'}))
  expect(screen.getByText('原 F-248')).toBeTruthy()
  fireEvent.click(tools.getByLabelText('復原上一步',{selector:'button'}))
  expect(paper.getByText('逾期 45 分鐘')).toBeTruthy()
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

test('末班只在工時不足時顯示交接，取消、確認和重新載入保留待補製量',()=>{
  const id='F-257'
  const actions:Action[]=[
    {type:'issue',id,code:'S45C',lot:'RM-0412-02',qty:30},
    {type:'issue',id,code:'CF-02',lot:'RM-0412-07',qty:300},
    {type:'start',id,worker:operators[1]},
    {type:'inspect',id,inspector:inspectors[0],value:32,reason:''},
  ]
  const active=actions.reduce((s,a)=>execute(s,a).state,seed())
  sessionStorage.setItem(sessionKey,JSON.stringify(active))
  const open=()=>render(<MemoryRouter initialEntries={['/?view=shop&order=F-257']}><Forge/></MemoryRouter>)
  const screen1=open()
  const tap=(name:string)=>fireEvent.click(screen.getByText(name,{selector:'button'}))
  expect(screen.queryByText('交班續作')).toBeNull()
  fireEvent.change(screen.getByLabelText('良品'),{target:{value:'1'}})
  expect(screen.getByLabelText('報工時間')).toHaveProperty('value','17:21')
  tap('確認報工')
  expect(screen.getByLabelText('報工時間')).toHaveProperty('value','20:00')
  fireEvent.click(screen.getByLabelText('增加報廢'))
  fireEvent.change(screen.getByLabelText('報廢原因'),{target:{value:'表面凹痕'}})
  tap('確認報工')
  tap('交班續作')
  tap('留在本班')
  expect(screen.queryByRole('dialog')).toBeNull()
  tap('交班續作')
  tap('確認交班')
  expect(screen.queryByText('交班續作')).toBeNull()
  screen1.unmount()
  open()
  expect(screen.getByText('缺 1 件')).toBeTruthy()
  expect(screen.getByText(/^04\/12 20:00/)).toBeTruthy()
  tap('追加補製')
  expect(screen.getByRole('button',{name:'領取物料'})).toBeTruthy()
})

test('終檢隔離可改判報廢，保留複驗草稿和原始實測，核准後記錄待補量',()=>{
  const id='F-241'
  const reported=execute(seed(),{type:'report',id,good:8,scrap:0,reason:''}).state
  const failing=execute(reported,{type:'inspect',id,inspector:inspectors[0],value:140.1,reason:'超差'}).state
  sessionStorage.setItem(sessionKey,JSON.stringify(failing))
  render(<MemoryRouter initialEntries={['/?view=quality&order=F-241']}><Forge/></MemoryRouter>)
  const live=within(document.querySelector<HTMLElement>('.fs-live')!)
  const update=(field:string,value:string)=>fireEvent.change(live.getByLabelText(field),{target:{value}})
  const press=(name:string)=>fireEvent.click(live.getByRole('button',{name}))
  update('處置紀錄','待重新量測')
  press('判廢補製')
  update('判廢原因','毛胚破損')
  update('判廢件數','25')
  update('核准人',inspectors[1])
  const submit='確認判廢並轉補製'
  expect(live.getByRole('button',{name:submit})).toHaveProperty('disabled',true)
  update('判廢件數','2')
  press('處置後複驗')
  expect(live.getByLabelText('處置紀錄')).toHaveProperty('value','待重新量測')
  press('判廢補製')
  press(submit)
  expect(live.getByText(/判廢 2 件，補製 2 件/)).toBeTruthy()
  expect(live.getByText(/140.1 mm/)).toBeTruthy()
  press('安排補製')
  expect(screen.getByText('缺 2 件')).toBeTruthy()
})
