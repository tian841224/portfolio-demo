// @vitest-environment node
import { expect, test } from 'vitest'
import { customers, earliestReport, needsHandover, execute, inspectors, operators, recipe, seed, validSnapshot } from './factory'
import { available, bom, issued, planned, type Action, type Factory, type Sale } from './model'
import { earliest, finish } from './plan'
import { handoverSheet, movementSheet, timeline } from './stockLogic'

function shift(){
  let s=seed()
  const run=(a:Action)=>{
    const result=execute(s,a)
    s=result.state
    expect(validSnapshot(s)).toBe(true)
    return result.id
  }
  const rejected=(a:Action,text:RegExp)=>{
    const before=structuredClone(s)
    expect(()=>run(a)).toThrow(text)
    expect(s).toEqual(before)
  }
  const order=(id:string)=>s.work.find(o=>o.id===id)!
  const plan=(id:string)=>{
    const o=order(id)
    const slot=earliest([...planned(s).filter(t=>t.id!==id),o],o,s.maintenance,s.faults)
    expect(slot).toBeTruthy()
    run({type:'plan',order:slot!})
  }
  const issue=(id:string)=>{
    for(const item of bom(s,order(id))){
      let need=item.required-item.issued
      for(const lot of s.lots.filter(l=>l.code===item.code&&l.quantity>0)){
        if(!need)break
        const qty=Math.min(lot.quantity,need)
        run({type:'issue',id,code:item.code,lot:lot.id,qty})
        need-=qty
      }
      expect(need).toBe(0)
    }
  }
  const start=(id:string)=>run({type:'start',id,worker:operators[1]})
  const pass=(id:string)=>run({type:'inspect',id,inspector:inspectors[0],value:recipe(order(id)).nominal,reason:''})
  return {run,rejected,order,plan,issue,start,pass,get s(){return s}}
}

test('F-248 改派、分批報工、異常隔離與複驗、缺料補製再出貨，保留各帳與人員',()=>{
  const f=shift()
  const {plan,run,rejected,issue,start,pass}=f
  const id='F-248'
  plan(id)
  expect(f.order(id)).toMatchObject({machine:1,start:9})
  rejected({type:'start',id,worker:operators[1]},/領足/)
  issue(id)
  rejected({type:'start',id,worker:operators[0]},/F-241/)
  start(id)
  const report:Action={type:'report',id,good:12,scrap:0,reason:''}
  rejected(report,/首件/)
  pass(id)
  run({type:'pause',id,reason:'更換刀具'})
  rejected(report,/加工中/)
  run({type:'resume',id})
  rejected({...report,at:615},/報工時間|早於/)
  run(report)
  rejected({...report,good:25},/待報量/)
  rejected({...report,scrap:1},/報廢原因/)
  run({...report,good:23,scrap:1,reason:'傷痕'})
  expect(f.s.jobs[id].status).toBe('待補製')
  run({type:'startMakeup',id})
  rejected({type:'startMakeup',id},/沒有待補製/)
  issue(id)
  expect(issued(f.s,id,'S45C')).toBe(37)
  expect(issued(f.s,id,'CF-02')).toBe(370)
  start(id);pass(id)
  run({...report,good:1})
  expect(f.s.jobs[id]).toMatchObject({status:'待終檢',good:36,scrap:1,extra:1})
  const inspect:Action={type:'inspect',inspector:inspectors[1],id,value:32.021,reason:''}
  rejected(inspect,/隔離原因/)
  run({...inspect,reason:'偏差超標'})
  const store:Action={type:'store',id,lot:'FG-248',qty:36}
  rejected(store,/終檢/)
  run({type:'resolve',id,reason:'重新研磨'})
  run({...inspect,value:31.98})
  rejected({...store,lot:'RM-0412-01'},/已存在/)
  rejected({...store,qty:35},/全量/)
  run(store)
  rejected(store,/尚未入庫/)
  run({type:'ship',id})
  rejected({type:'ship',id},/已交付/)
  const j=f.s.jobs[id]
  expect(j.status).toBe('已結案')
  expect(j.checks[2].resolution).toBe('重新研磨')
  expect(j.reports.map(r=>r.worker)).toEqual(Array(3).fill(operators[1]))
  expect(f.s.moves.filter(m=>m.orderId===id).map(m=>m.kind)).toEqual(['領料','領料','領料','領料','入庫','出貨'])
})

test('新訂單展工單、改單、排程、收料、多批領退與交付，未投產可撤單',()=>{
  const f=shift()
  const {run,rejected,issue,start,pass,plan}=f
  const data:Sale={customer:customers[1],part:'plate',quantity:12,due:38}
  for(const quantity of [0,61,1.5,NaN])rejected({type:'sale',data:{...data,quantity}},/數量/)
  const id=run({type:'sale',data})
  expect(bom(f.s,f.order(id))[0].missing).toBe(6)
  run({type:'sale',id,data:{...data,quantity:10}})
  expect(f.order(id).quantity).toBe(10)
  const take:Action={type:'issue',id,code:'AL 6061',lot:'RM-0412-01',qty:5}
  rejected(take,/排程/)
  const receive:Action={type:'receive',code:'AL 6061',lot:'NEW-12',qty:4}
  for(const lot of ['','-NEW','ab','new-001','RM-0412-01'])rejected({...receive,lot},/批號/)
  run(receive)
  rejected(receive,/已存在/)
  plan(id)
  rejected({...take,lot:'RM-0412-02'},/相符/)
  rejected({...take,qty:7},/庫存不足/)
  run(take)
  rejected({type:'sale',id,data},/已領料/)
  rejected({type:'cancel',id},/已領料/)
  rejected({...take,type:'return',qty:6},/超過/)
  run({...take,type:'return',qty:2})
  issue(id)
  expect(available(f.s,'AL 6061')).toBe(0)
  rejected(take,/尚需領用/)
  start(id);pass(id)
  rejected({...take,type:'return',qty:1},/投產後/)
  run({type:'report',id,good:10,scrap:0,reason:''})
  pass(id)
  run({type:'store',id,lot:'FG-259',qty:10})
  run({type:'ship',id})
  expect(f.s.jobs[id].status).toBe('已結案')
  const cancelId=run({type:'sale',data})
  run({type:'cancel',id:cancelId})
  rejected({type:'sale',data,id:cancelId},/已撤銷/)
  expect(planned(f.s).find(o=>o.id===cancelId)).toBeUndefined()
})

test('各機台獨立報工，保養區間暫停計工，故障與排除事件對應同一工單',()=>{
  const f=shift()
  const {run,rejected,order}=f
  const report:Action={type:'report',id:'F-241',good:8,scrap:0,reason:''}
  rejected({...report,id:'F-246',good:6,at:925},/保養中/)
  run({...report,id:'F-245',good:2,at:925})
  expect(f.s.clock).toBe(925)
  expect(earliestReport(f.s,order('F-241'),8)).toBe(675)
  run(report)
  expect(f.s.clock).toBe(925)
  expect(f.s.jobs['F-241'].finished).toBe(675)
  const id='F-243'
  run({type:'breakdown',machine:2,note:'主軸異常'})
  run({type:'repair',machine:2,note:'調整後試切'})
  expect(f.s.events.slice(-2).map(e=>e.orderId)).toEqual([id,id])
  run({type:'resume',id})
  expect(f.s.jobs[id].lastRun).toBe(925)
  rejected({...report,id,at:926},/早於/)
  const delayed:Factory=seed()
  delayed.jobs['F-243'].lastRun=790
  expect(earliestReport(delayed,delayed.work[6],8)).toBe(905)
  delayed.clock=820
  const paused=execute(delayed,{type:'pause',id,reason:'保養'}).state
  expect(execute(paused,{type:'resume',id}).state.clock).toBe(900)
})

test('F-257 任意分批報工合計皆為 165 分鐘，包含機台保養時段不重算',()=>{
  const id='F-257'
  for(const split of [[1,29],[17,13],Array(30).fill(1),[30]]){
    const f=shift()
    f.issue(id)
    f.start(id)
    f.pass(id)
    expect(f.s.clock).toBe(17*60+15)
    for(const good of split)f.run({type:'report',id,good,scrap:0,reason:''})
    expect(f.s.jobs[id]).toMatchObject({status:'待終檢',good:30,finished:1200})
    expect(f.s.clock).toBe(1200)
  }
  const d=shift()
  const first='F-241'
  d.run({type:'maintain',machine:0,start:13,stop:15,note:'換油'})
  expect(earliestReport(d.s,d.order(first),8)).toBe(675)
  d.run({type:'report',id:first,good:1,scrap:0,reason:'',at:650})
  expect(earliestReport(d.s,d.order(first),7)).toBe(736)
})

test('F-257 班末報廢可交班、補料與再製後出貨，前一日交班表不因隔日動作變動',()=>{
  const f=shift()
  const id='F-257'
  f.issue(id)
  f.start(id)
  f.pass(id)
  f.rejected({type:'handover',id},/本班完成/)
  f.run({type:'report',id,good:29,scrap:1,reason:'撞傷'})
  expect(needsHandover(f.s,f.order(id))).toBe(true)
  f.run({type:'handover',id})
  expect(f.s.clock).toBe(480)
  expect(f.s.jobs[id].status).toBe('待補製')
  expect(f.order(id)).toMatchObject({duration:1,day:1,start:0,cycleMinutes:165})
  const log=handoverSheet(f.s.handovers![0],0)
  expect(log).toContain('"2027/04/12","F-257","V-02","17:15","20:00","待補製","顏心儀",30,29,1,0,1')
  f.rejected({type:'handover',id},/本班完成/)
  f.run({type:'startMakeup',id})
  f.issue(id)
  f.start(id)
  f.pass(id)
  f.run({type:'report',id,good:1,scrap:0,reason:''})
  expect(f.s.clock).toBe(486)
  f.pass(id)
  f.run({type:'store',id,lot:'DONE-257',qty:30})
  f.run({type:'ship',id})
  expect(issued(f.s,id,'S45C')).toBe(31)
  expect(issued(f.s,id,'CF-02')).toBe(310)
  expect(f.s.jobs[id]).toMatchObject({status:'已結案',good:30,scrap:1,stored:30})
  expect(f.s.jobs[id].reports.map(x=>x.at)).toEqual([1200,1440+486])
  expect(handoverSheet(f.s.handovers![0],0)).toBe(log)
  expect(movementSheet(f.s.moves)).toContain('"04/13 08:06","出貨","F-257"')
  expect(timeline(f.s,id).at(-1)?.at).toBe(1440+486)
})

test('跨班保留未排除故障、原班保養、暫停原因和品質隔離，復工需核對機台及人員',()=>{
  const f=shift()
  const id='F-257'
  f.run({type:'breakdown',machine:0,note:'油壓異常'})
  f.run({type:'pause',id:'F-245',reason:'更換刀具'})
  f.run({type:'report',id:'F-243',good:15,scrap:0,reason:''})
  f.run({type:'inspect',id:'F-243',inspector:inspectors[1],value:56.1,reason:'內徑超差'})
  f.issue(id)
  f.start(id)
  f.pass(id)
  f.run({type:'report',id,good:12,scrap:0,reason:'',at:1195})
  f.run({type:'handover',id})
  expect(f.s.jobs[id]).toMatchObject({good:12,carried:true,status:'暫停'})
  expect(f.s.jobs['F-245'].paused).toBe('更換刀具')
  expect(f.s.jobs['F-243'].status).toBe('隔離中')
  expect(planned(f.s).map(o=>o.id)).not.toContain('F-243')
  expect(f.s.handovers![0].maintenance).toHaveLength(4)
  expect(f.s.handovers![0].faults).toEqual({0:'油壓異常'})
  expect(f.s.maintenance).toEqual([])
  f.rejected({type:'resume',id:'F-241'},/停機/)
  f.rejected({type:'resume',id,worker:operators[0]},/F-241/)
  f.rejected({type:'maintain',machine:0,start:44,stop:46,note:'換油'},/停機/)
  f.run({type:'repair',machine:0,note:'修復'})
  expect(f.s.handovers![0].faults).toEqual({0:'油壓異常'})
  f.run({type:'resume',id:'F-241'})
  f.run({type:'resume',id,worker:operators[6]})
  f.run({type:'report',id,good:18,scrap:0,reason:''})
  expect(f.s.jobs[id].reports.map(r=>r.worker)).toEqual([operators[1],operators[6]])
  f.run({type:'maintain',machine:0,start:44,stop:46,note:'換油'})
  expect(f.s.maintenance[0].id).toBe('PM-005')
  f.run({type:'resolve',id:'F-243',reason:'校正'})
  f.pass('F-243')
  expect(f.s.jobs['F-243'].status).toBe('待入庫')
  const work=planned(f.s)
  for(const job of work){
    expect(finish(job)).toBeLessThanOrEqual(48)
    expect(work.some(t=>t!==job&&t.machine===job.machine&&finish(t)>job.start&&t.start<finish(job))).toBe(false)
  }
  const damaged=structuredClone(f.s)
  damaged.handovers![0].baseline[0].part='invalid' as never
  expect(validSnapshot(damaged)).toBe(false)
})

test('終檢判廢轉列原良品，保留報工，補製及再次終檢才可出貨',()=>{
  const f=shift()
  const id='F-257'
  f.issue(id)
  f.start(id)
  const fail:Action={type:'inspect',id,inspector:inspectors[0],value:32.04,reason:'內徑超差'}
  const reject:Action={type:'reject',id,qty:2,approver:inspectors[1],reason:'超出加工餘量'}
  f.run(fail)
  f.rejected(reject,/終檢/)
  f.run({type:'resolve',id,reason:'調整治具'})
  f.pass(id)
  f.run({type:'report',id,good:30,scrap:0,reason:''})
  const records=structuredClone(f.s.jobs[id].reports)
  f.run(fail)
  f.run({type:'handover',id})
  for(const qty of [31,.5,-2,0,NaN])f.rejected({...reject,qty},/件數/)
  f.rejected({...reject,reason:' '},/原因/)
  f.rejected({...reject,approver:' '},/核准/)
  f.run(reject)
  f.rejected(reject,/終檢/)
  expect(f.s.jobs[id]).toMatchObject({status:'待補製',good:28,scrap:2,reports:records})
  expect(f.s.jobs[id].checks.at(-1)?.rejection).toMatchObject({at:1920,approver:inspectors[1],qty:2})
  f.run({type:'startMakeup',id})
  f.issue(id);f.start(id);f.pass(id)
  f.run({type:'report',id,good:2,scrap:0,reason:''})
  const store:Action={type:'store',id,lot:'QUAL-257',qty:30}
  f.rejected(store,/終檢/)
  f.pass(id);f.run(store);f.run({type:'ship',id})
  expect(f.s.jobs[id]).toMatchObject({status:'已結案',good:30,scrap:2,stored:30})
  expect(issued(f.s,id,'S45C')).toBe(32)
  expect(f.s.jobs[id].reports[0]).toEqual(records[0])
})

test('舊班送驗、次日判廢遇機台全停，保留原工單，修復後只排補件工時',()=>{
  const f=shift()
  const id='F-257'
  f.issue(id);f.start(id);f.pass(id)
  f.run({type:'report',id,good:30,scrap:0,reason:''})
  f.run({type:'handover',id})
  f.run({type:'inspect',id,inspector:inspectors[1],value:32.03,reason:'超差'})
  f.run({type:'reject',id,approver:inspectors[0],qty:1,reason:'變形'})
  for(const machine of [0,1])f.run({type:'breakdown',machine,note:'待修'})
  f.run({type:'startMakeup',id})
  expect(f.s.jobs[id].status).toBe('待排程')
  f.rejected({type:'cancel',id},/投產/)
  f.run({type:'repair',machine:1,note:'更換馬達'})
  const next=f.order(id)
  const slot=earliest([...planned(f.s),next],next,[],f.s.faults,0,false)!
  expect(slot).toMatchObject({machine:1,duration:1})
  f.run({type:'plan',order:slot})
  f.issue(id);f.start(id);f.pass(id)
  f.run({type:'report',id,good:1,scrap:0,reason:''})
  f.pass(id)
  expect(f.s.jobs[id]).toMatchObject({good:30,scrap:1,status:'待入庫'})
})
