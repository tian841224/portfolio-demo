import { useState } from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import Machines from './Machines'
import Planning from './Planning'
import { customers, execute, seed } from './factory'
import { type ForgeProps, type View, planned } from './model'
import { check, earliest, sheet, time } from './plan'

afterEach(()=>{cleanup();vi.unstubAllGlobals()})
const button=(name: string|RegExp)=>screen.getByRole('button',{name})
const click=(name: string|RegExp)=>fireEvent.click(button(name))
const set=(name: string,value: string)=>fireEvent.change(screen.getByLabelText(name),{target:{value}})

function Workbench({view='machines',waiting=false}:{view?:View,waiting?:boolean}) {
  const [state,change]=useState(()=>waiting?execute(seed(),{
    type:'sale',data:{part:'plate',quantity:10,customer:customers[0],due:32}
  }).state:seed())
  const [id,select]=useState(waiting?'F-259':'F-248')
  const [active,show]=useState(view)
  const props:ForgeProps={
    state,order:state.work.find(o=>o.id===id)!,
    go:(next,orderId)=>{show(next);if(orderId)select(orderId)},
    apply:action=>{change(execute(state,action).state);return true},
  }
  if(active==='machines')return <Machines {...props}/>
  if(active==='plan')return <Planning {...props}/>
  return <p>{active} {id} {state.jobs[id].status}</p>
}

test('自動挑選最早保養空檔，處理重疊與取消，保留取消歷程',()=>{
  render(<Workbench/>)
  expect(screen.getByLabelText('開始時間')).toHaveProperty('value','13')
  set('保養項目','校準刀塔')
  set('開始時間','16')
  expect(screen.getByRole('status').textContent).toContain('F-248')
  expect(button('排入保養')).toHaveProperty('disabled',true)
  set('開始時間','29')
  expect(screen.getByRole('status').textContent).toContain('PM-001')
  click(/最早空檔/)
  click('排入保養')
  expect(screen.getByText('校準刀塔')).toBeTruthy()
  click('取消保養 PM-005')
  click('確認取消保養')
  expect(screen.getByText('已取消')).toBeTruthy()
  expect(screen.getByLabelText('開始時間')).toHaveProperty('value','13')
  click(/L-02/)
  expect(screen.queryByRole('button',{name:/取消保養/})).toBeNull()
})

test('通報故障即暫停，修復後由現場接手，機台與工單一致',()=>{
  render(<Workbench/>)
  click('通報停機')
  expect(button('確認通報停機')).toHaveProperty('disabled',true)
  set('故障原因','異常振動')
  click('確認通報停機')
  expect(button(/V-01/).textContent).toContain('故障停機')
  click('排除故障')
  set('修復紀錄','重新鎖固')
  click('確認排除故障')
  expect(button(/V-01/).textContent).toContain('暫停')
  click('現場報工')
  expect(screen.getByText('shop F-241 暫停')).toBeTruthy()
})

test('跨工單鍵盤試排可套用與復原，維持非起始選取的工單焦點',()=>{
  render(<Workbench view="plan"/>)
  const job=button(/F-251 定位底板/)
  fireEvent.keyDown(job,{key:'ArrowLeft'})
  expect(screen.getByLabelText('開工時間')).toHaveProperty('value','23')
  fireEvent.keyDown(job,{key:'Enter'})
  expect(job.getAttribute('aria-label')).toContain('13:45')
  click('復原上一步')
  expect(job.getAttribute('aria-label')).toContain('14:00')
  expect(within(screen.getByRole('region',{name:'工單 F-251'})).getByText('定位底板')).toBeTruthy()
})

test('保養、停機與撤單都反映在候選空檔和派工表',()=>{
  const original=seed()
  const order=original.work[1]
  const service=execute(original,{type:'maintain',machine:1,start:9,stop:12,note:'換油'}).state
  expect(earliest(planned(service),order,service.maintenance)).toMatchObject({machine:1,start:12})
  const failed=execute(service,{type:'breakdown',machine:1,note:'主軸異常'}).state
  const candidates=planned(failed)
  expect(check(candidates,{...order,machine:1},failed.maintenance,failed.faults)).toContain('停機')
  expect(earliest(candidates,order,failed.maintenance,failed.faults)).toMatchObject({machine:0,start:13})
  const cancelled=execute(failed,{type:'cancel',id:order.id}).state
  expect(sheet(planned(cancelled))).not.toContain(order.id)
  expect(time((632-480)/15)).toBe('10:32')
})

test('新單只出現在待排清單，排入空檔後可移回待排，實績維持不變',()=>{
  render(<Workbench view="plan" waiting/>)
  expect(screen.getByText('待排 1')).toBeTruthy()
  expect(screen.queryByRole('button',{name:/F-259 定位底板/})).toBeNull()
  click(/最早空檔/)
  click('套用排程')
  expect(button(/F-259 定位底板/).getAttribute('aria-label')).toContain('V-02')
  expect(screen.queryByText('待排 1')).toBeNull()
  click('復原上一步')
  expect(screen.getByText('待排 1')).toBeTruthy()
  expect(screen.queryByRole('button',{name:/F-259 定位底板/})).toBeNull()
  expect(button(/F-241 定位底板/).getAttribute('aria-label')).toContain('加工中')
})

test('離開甘特圖時停止監聽，已排入的版面回呼也不會讀取卸載後的時間軸',()=>{
  const disconnect=vi.fn()
  const queued:Array<()=>void>=[]
  vi.stubGlobal('ResizeObserver',class {
    disconnect=disconnect
    constructor(update:()=>void){queued.push(update)}
    observe(){}
  })
  const page=render(<Workbench view="plan"/>)
  click('放大時間軸')
  page.unmount()
  expect(queued.length).toBeGreaterThanOrEqual(2)
  expect(disconnect).toHaveBeenCalledTimes(queued.length)
  for(const update of queued)expect(update).not.toThrow()
})
