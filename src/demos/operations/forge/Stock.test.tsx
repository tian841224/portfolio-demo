import { useState } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { execute, inspectors, seed } from './factory'
import { available, bom, issued, ready, type Action, type Factory, type View } from './model'
import { actual, lotError, materialBalance, movementSheet, nextLot, productionSheet, sheet, sourceLots, timeline, trace } from './stockLogic'
import Reports from './Reports'
import Stock from './Stock'

afterEach(cleanup)
const change=(node:HTMLElement,value:string)=>fireEvent.change(node,{target:{value}})
const press=(name:RegExp|string)=>fireEvent.click(screen.getByRole('button',{name}))
const id='F-248'
const lot='RM-0412-02'
const code='S45C'
const post=(state:Factory,action:Action)=>execute(state,action).state

function renderView(start:Factory,jobId=id,initial:View='stock'){
  let latest=start
  function Harness(){
    const [state,setState]=useState(start)
    const [selected,setSelected]=useState(jobId)
    const [view,show]=useState(initial)
    const order=state.work.find(o=>o.id===selected)!
    const props={
      order,state,go:(next:View,job=selected)=>{setSelected(job);show(next)},
      apply:(action:Action)=>{latest=post(state,action);setState(latest);return true},
    }
    return view==='reports'?<Reports {...props}/>:view==='stock'?<Stock {...props}/>:<div>{view} {selected}</div>
  }
  render(<Harness/>)
  return ()=>latest
}

test('領料按批扣帳，領滿自動切至下一料件，退料不可超過同批淨領量',()=>{
  const current=renderView(seed())
  const ticket=within(document.querySelector<HTMLElement>('.fgs-ticket')!)
  const bomRows=within(document.querySelector<HTMLElement>('.fgs-stock')!)
  const amount=()=>ticket.getByRole('spinbutton')
  const action=(name:string)=>ticket.getByRole('button',{name})
  change(amount(),'36.5')
  expect(action('確認領料')).toHaveProperty('disabled',true)
  fireEvent.click(action('填入上限'))
  fireEvent.click(action('確認領料'))
  expect(issued(current(),id,code,lot)).toBe(36)
  expect(available(current(),code)).toBe(12)
  expect(amount()).toHaveProperty('value','360')
  fireEvent.click(action('確認領料'))
  expect(ready(current(),current().work.find(o=>o.id===id)!)).toBe(true)
  fireEvent.click(action('退料'))
  fireEvent.click(bomRows.getByRole('button',{name:/^S45C/}))
  change(amount(),'37')
  expect(action('確認退料')).toHaveProperty('disabled',true)
  change(amount(),'7')
  fireEvent.click(action('確認退料'))
  expect(sourceLots(current(),id)[0]).toMatchObject({lot,issued:36,returned:7,used:29})
  expect(available(current(),code)).toBe(19)
  fireEvent.click(action('領料'))
  expect(amount()).toHaveProperty('value','7')
  fireEvent.click(action('確認領料'))
  fireEvent.click(bomRows.getByRole('button',{name:'指派作業員'}))
  expect(screen.getByText('shop F-248')).toBeTruthy()
})

test('全廠短缺量只扣一次共用庫存，收料檢查重複批號，返回工單以新批號領用',()=>{
  const current=renderView(seed(),'F-255')
  expect(materialBalance(current()).find(m=>m.code==='AL 6061')).toMatchObject({stock:6,pending:40,deficit:34})
  press(/前往補貨/)
  expect(screen.getByRole('spinbutton')).toHaveProperty('value','34')
  const field=screen.getByLabelText('新原料批號')
  for(const value of ['-01','訪客','FF',lot,'FG-0412-244']){
    change(field,value)
    expect(screen.getByRole('button',{name:'確認收料'})).toHaveProperty('disabled',true)
  }
  change(field,'inbound-015')
  press('確認收料')
  expect(available(current(),'AL 6061')).toBe(40)
  press(/返回 F-255 領料/)
  expect(screen.getByRole('combobox')).toHaveProperty('value','INBOUND-015')
  press('確認領料')
  expect(issued(current(),'F-255','AL 6061','INBOUND-015')).toBe(20)
  expect(materialBalance(current()).find(m=>m.code==='AL 6061')).toMatchObject({pending:20,stock:20,deficit:0})
})

test('未完成終檢不能入庫，隔離處置與複驗結果、成品出貨可回溯到原料批號',()=>{
  const id='F-241'
  const base=seed()
  const o=base.work.find(o=>o.id===id)!
  let s=post(base,{type:'report',id,good:o.quantity-base.jobs[id].good,scrap:0,reason:''})
  const inspect={type:'inspect',id,inspector:inspectors[0],value:141,reason:'全長超差'} as const
  s=post(s,inspect)
  expect(()=>post(s,{type:'store',id,lot:'FINISHED-A',qty:o.quantity})).toThrow()
  s=post(s,{type:'resolve',id,reason:'全數重測'})
  s=post(s,{...inspect,value:140,reason:''})
  const current=renderView(s,id)
  change(screen.getByLabelText('成品批號'),'FINISHED-A')
  press('確認入庫 24 件')
  expect(current().jobs[id].status).toBe('已入庫')
  expect(()=>post(current(),{type:'store',id,lot:'FINISHED-B',qty:o.quantity})).toThrow()
  const shipped=post(current(),{type:'ship',id})
  expect(available(shipped,code)).toBe(available(base,code))
  expect(actual(shipped,[o])).toMatchObject({stored:24,completion:'100.0%'})
  expect(timeline(shipped,id).at(-1)?.action).toBe('出貨')
  press('查看生產與檢驗紀錄')
  expect(screen.getByText('全數重測')).toBeTruthy()
  expect(screen.getByText(/141 mm 全長超差/)).toBeTruthy()
  press(/RM-0412-01/)
  expect(screen.getByText(/淨領用 1 張工單/)).toBeTruthy()
  expect(trace(current(),'finished-a')).toEqual([o])
})

test('工單、機台、報表篩選串接，精準批號查詢不混入同字首的其他批次',()=>{
  let s=post(seed(),{type:'receive',code,lot:lot+'A',qty:10})
  s=post(s,{type:'issue',id,code,lot:lot+'A',qty:5})
  expect(trace(s,lot).map(o=>o.id)).toEqual(['F-242'])
  expect(trace(s,lot+'A').map(o=>o.id)).toEqual([id])
  renderView(s,id,'reports')
  press(/^V-02/)
  expect(screen.getByText('匯出 3 張')).toBeTruthy()
  press(/^F-242/)
  expect(screen.getByRole('button',{name:'批號追溯'}).getAttribute('aria-pressed')).toBe('true')
  change(screen.getByRole('searchbox'),'FG-0412-244')
  expect(screen.getByText('出貨')).toBeTruthy()
  const events=within(screen.getByRole('list')).getAllByRole('listitem')
  const times=events.map(n=>n.querySelector('time')!.textContent)
  expect(times).toEqual([...times].sort())
})

test('庫存異動與實績 CSV 含中文、簽名、單位，並保留批次退料',()=>{
  const s=post(post(seed(),{type:'issue',id,code,lot,qty:2}),{type:'return',id,code,lot,qty:2})
  const csv=movementSheet(s.moves)
  expect(csv.startsWith('\uFEFF')).toBe(true)
  expect(csv).toContain('"領料","F-248","S45C","RM-0412-02",-2,"件","倉管"')
  expect(csv).toContain('"退料","F-248","S45C","RM-0412-02",2,"件","倉管"')
  expect(sheet([['=2+2','材料"A"']])).toContain(`"'=2+2","材料""A"""`)
  expect(productionSheet(s,trace(s,id))).toContain(lot+' 0件')
  expect(bom(s,s.work.find(o=>o.id===id)!)[0].issued).toBe(0)
  expect(lotError(s,nextLot(s,'AL 6061'))).toBe('')
  expect(actual(s,[]).yieldRate).toBe('—')
})
