import { check, finish, machines, maintenance, now, original, time, type Order } from './plan'
import {
  bom, issued, locked, materials, planned, products, ready, shiftStart,
  type Action, type Factory, type Job, type Move, type Sale, type View,
} from './model'

export const operators=['洪柏凱','顏心儀','傅偉銘','曾俊彥','施玉佩','簡嘉哲','吳浩宇','李曉筠']
export const inspectors=['鄭家妤','沈清源']
export const customers=['永振傳動','博銳五金','承曜精機','大衡自動化','尚景工具']
export const recipe=(o:Order)=>products.find(p=>p.part===o.part)!
export const remaining=(o:Order,j:Job)=>o.quantity+j.extra-j.good-j.scrap
// Each machine has its own last-run time. Posting a batch on a different line
// advances the shift clock but never consumes this operator's available time.
export const runFrom=(s:Factory,o:Order)=>s.jobs[o.id].lastRun??s.clock
const plannedStops=(s:Factory,o:Order)=>s.maintenance.filter(m=>!m.cancelled&&m.machine===o.machine)
  .map(m=>({from:480+m.start*15,until:480+m.stop*15})).sort((a,b)=>a.from-b.from)
export function nextStart(s:Factory,o:Order){
  let at=Math.max(s.clock,480+o.start*15)
  for(const m of plannedStops(s,o))if(m.from<=at&&m.until>at)at=m.until
  return at
}
export function machineMinutes(o:Order,qty:number){
  return Math.max(1,Math.ceil((o.duration+o.extra)*15*qty/o.quantity))
}
export function earliestReport(s:Factory,o:Order,qty:number,from=runFrom(s,o)){
  let at=from+machineMinutes(o,qty)
  for(const m of plannedStops(s,o)){
    if(m.from<at&&m.until>from)at+=m.until-Math.max(from,m.from)
  }
  return at
}
export const inspectionPass=(o:Order,value:number)=>Math.abs(value-recipe(o).nominal)<=recipe(o).tolerance+1e-8
export const canEdit=(s:Factory,o:Order)=>!locked(s,o)&&bom(s,o).every(m=>!m.issued)
export const held=(s:Factory,o:Order)=>['待首件','加工中','暫停'].includes(s.jobs[o.id].status)||
  (s.jobs[o.id].status==='隔離中'&&s.jobs[o.id].checks.at(-1)?.phase==='首件')
export const blockedBy=(s:Factory,o:Order,worker:string)=>{
  const other=s.work.find(t=>t.id!==o.id&&held(s,t)&&t.machine===o.machine)
  if(other)return machines[o.machine]+' 仍由 '+other.id+' 使用'
  const person=s.work.find(t=>t.id!==o.id&&held(s,t)&&s.jobs[t.id].worker===worker)
  if(person)return worker+' 正在處理 '+person.id
  if(s.faults[o.machine])return machines[o.machine]+' 停機中，請先排除故障'
  const at=nextStart(s,o)
  if(earliestReport(s,o,remaining(o,s.jobs[o.id]),at)>1200)return '本班工時不足，含保養將超過 20:00'
  return ''
}
export function nextStep(s:Factory,o:Order):{label:string,view:View}{
  const job=s.jobs[o.id]
  switch(job.status){
    case '待排程':return {label:'安排機台',view:'plan'}
    case '已排程':
      if(s.faults[o.machine])return {label:'查看停機',view:'machines'}
      if(!ready(s,o))return {label:bom(s,o).some(m=>m.missing)?'補足缺料':'領取物料',view:'stock'}
      return {label:'指派作業員',view:'shop'}
    case '待首件':return {label:'首件檢驗',view:'quality'}
    case '加工中':return {label:'現場報工',view:'shop'}
    case '暫停':return s.faults[o.machine]?{label:'查看停機',view:'machines'}:{label:'繼續加工',view:'shop'}
    case '待補製':return {label:'安排補製',view:'shop'}
    case '待終檢':return {label:'終檢放行',view:'quality'}
    case '隔離中':return {label:'處理異常',view:'quality'}
    case '待入庫':return {label:'成品入庫',view:'stock'}
    case '已入庫':return {label:'交付結案',view:'orders'}
    default:return {label:'追溯紀錄',view:'reports'}
  }
}

const jobFor=(sales:string,customer:string):Job=>({
  sales,customer,status:'待排程',worker:'',reports:[],checks:[],good:0,scrap:0,extra:0,stored:0,batch:'',
})

export function seed():Factory {
  const s:Factory={
    work:original.map(o=>({...o})),jobs:{},lots:[],moves:[],events:[],history:[],faults:{},clock:shiftStart,
    maintenance:maintenance.map((m,i)=>({...m,id:'PM-00'+(i+1),note:'定期保養',cancelled:false})),
  }
  materials.forEach((m,i)=>{
    const qty=[6,48,30,72,10,16,4800][i]
    s.lots.push({id:'RM-0412-'+String(i+1).padStart(2,'0'),code:m.code,quantity:qty})
  })
  s.work.forEach((o,i)=>{
    const j=jobFor('SO-10'+o.id.slice(2),customers[i%customers.length])
    s.jobs[o.id]=j
    const began=o.start<now
    const done=finish(o)<=now
    j.status=done?(o.id==='F-244'?'已結案':'已入庫'):began?'加工中':'已排程'
    const at=480+o.start*15
    s.events.push({at:470,orderId:o.id,actor:'生管',action:'工單排定',detail:machines[o.machine]+' '+time(o.start)+'–'+time(finish(o))})
    if(!began)return
    for(const item of bom(s,o)){
      const lot=s.lots.find(l=>l.code===item.code)!
      s.moves.push({at:at-4,kind:'領料',orderId:o.id,code:item.code,lot:lot.id,qty:item.required,actor:'倉管'})
    }
    j.worker=operators[o.machine]
    j.started=at
    j.good=done?o.quantity:Math.max(1,Math.floor((now-o.start)*o.quantity/o.duration))
    j.lastRun=done?480+finish(o)*15:610
    j.reports=[{at:j.lastRun,worker:j.worker,good:j.good,scrap:0,reason:''}]
    j.checks.push({at:at+2,phase:'首件',inspector:inspectors[0],value:recipe(o).nominal,pass:true,reason:''})
    s.events.push({at,orderId:o.id,actor:j.worker,action:'開工',detail:machines[o.machine]})
    if(done){
      j.finished=480+finish(o)*15
      j.stored=j.good
      j.batch='FG-0412-'+o.id.slice(2)
      j.checks.push({at:j.finished+3,phase:'終檢',inspector:inspectors[1],value:recipe(o).nominal,pass:true,reason:''})
      const move:Move={at:j.finished+5,orderId:o.id,actor:'倉管',kind:'入庫',lot:j.batch,code:o.name,qty:o.quantity}
      s.moves.push(move)
      if(j.status==='已結案')s.moves.push({...move,kind:'出貨',at:j.finished+10,actor:'業務'})
    }
  })
  s.lots.forEach(l=>{
    const qty=l.quantity+s.moves.reduce((n,m)=>m.lot===l.id?n+m.qty:n,0)
    s.moves.unshift({at:450,kind:'收料',orderId:'',lot:l.id,code:l.code,qty,actor:'倉管'})
  })
  return s
}

export function orderFrom(id:string,data:Sale):Order{
  const p=products.find(row=>row.part===data.part)!
  return {id,part:p.part,name:p.name,material:p.material,machine:p.machine,quantity:data.quantity,
    start:now,duration:Math.max(2,Math.ceil(p.minutes*data.quantity/15)),extra:0,due:data.due}
}

const whole=(n:number,max=99999)=>Number.isInteger(n)&&n>0&&n<=max
const validLot=(s:Factory,id:string)=>/^[A-Z0-9][A-Z0-9-]{2,19}$/.test(id)&&
  !s.lots.some(l=>l.id===id)&&!Object.values(s.jobs).some(j=>j.batch===id)
function ensure(value:unknown,message:string):asserts value{
  if(!value)throw new Error(message)
}
const numberId=(s:Factory)=>1+Math.max(...s.work.map(o=>Number(o.id.slice(2))))

// Mutate only a private snapshot. A rejected command cannot leave partial postings.
function commit(s:Factory,a:Action) {
  let id='id' in a&&a.id?.startsWith('F-')?a.id:''
  const log=(actor:string,action:string,detail:string,at=s.clock)=>{
    s.events.push({at,orderId:id,actor,action,detail})
    return {state:s,message:action+' · '+detail,id}
  }
  const movement=(kind:Move['kind'],code:string,lot:string,qty:number)=>{
    const actor=kind==='出貨'?'業務':'倉管'
    s.moves.push({at:s.clock,orderId:id,actor,kind,code,lot,qty})
    return log(actor,kind,lot+' × '+qty)
  }
  const minimum=Math.ceil((s.clock-480)/15)
  const activeMaint=s.maintenance.filter(m=>!m.cancelled)
  if(a.type==='sale'){
    const data=a.data
    ensure(customers.includes(data.customer)&&products.some(p=>p.part===data.part),'請選擇客戶與產品')
    ensure(whole(data.quantity,60),'訂單數量須為 1 到 60 件')
    ensure(whole(data.due,48)&&data.due>minimum,'交期須在目前排程時段之後')
    const existing=s.work.find(o=>o.id===a.id)
    if(a.id)ensure(existing&&canEdit(s,existing),'工單已開工、已領料或已撤銷，無法編輯')
    id=existing?.id??'F-'+numberId(s)
    const o=orderFrom(id,data)
    ensure(o.duration<=48-minimum,'工時超出本班，請降低數量')
    if(existing)s.work=s.work.map(row=>row===existing?o:row)
    else s.work.push(o)
    s.jobs[id]=jobFor('SO-10'+id.slice(2),data.customer)
    s.history=s.history.filter(h=>h.order.id!==id)
    return log('生管',existing?'已更新工單':'已建立工單',id+' '+o.name+' '+o.quantity+' 件')
  }
  if(a.type==='receive'){
    ensure(materials.some(m=>m.code===a.code),'料號不存在')
    ensure(validLot(s,a.lot),'批號已存在或格式不符')
    ensure(whole(a.qty),'收料數量須為 1 至 99999 的整數')
    s.lots.push({id:a.lot,code:a.code,quantity:a.qty})
    return movement('收料',a.code,a.lot,a.qty)
  }
  if(a.type==='maintain'||a.type==='breakdown'||a.type==='repair'){
    const machine=a.machine
    ensure(machines[machine]&&a.note.trim(),'請指定機台和原因')
    if(a.type==='maintain'){
      ensure(Number.isInteger(a.start)&&Number.isInteger(a.stop)&&a.start>=minimum&&a.start<a.stop&&a.stop<=48,'請檢查保養開始與結束時間')
      ensure(!planned(s).some(o=>o.machine===machine&&o.start<a.stop&&finish(o)>a.start),'保養與工單時段衝突')
      ensure(!activeMaint.some(m=>m.machine===machine&&m.start<a.stop&&m.stop>a.start),'保養時段重疊')
      s.maintenance.push({...a,id:'PM-'+String(s.maintenance.length+1).padStart(3,'0'),cancelled:false})
      return log('設備','新增保養',machines[machine]+' '+time(a.start)+'–'+time(a.stop)+' '+a.note.trim())
    }
    if(a.type==='breakdown'){
      ensure(!s.faults[machine],'機台已停機')
      s.faults[machine]=a.note.trim()
      const active=s.work.find(o=>o.machine===machine&&held(s,o))
      if(active){
        id=active.id
        const j=s.jobs[id]
        if(j.status==='加工中'){j.status='暫停';j.paused='停機 · '+a.note.trim()}
      }
    }else{
      ensure(s.faults[machine],'機台沒有待排除故障')
      id=s.work.find(o=>o.machine===machine&&held(s,o))?.id??''
      delete s.faults[machine]
    }
    return log('設備',a.type==='breakdown'?'機台停機':'故障排除',machines[machine]+' '+a.note.trim())
  }
  if(a.type==='cancelMaintenance'){
    const m=activeMaint.find(m=>m.id===a.id)
    ensure(m&&m.start>(s.clock-480)/15,'已開始或已取消的保養無法撤銷')
    m.cancelled=true
    return log('設備','取消保養',m.id+' '+machines[m.machine])
  }
  if(a.type==='plan'||a.type==='undo'){
    const last=s.history.at(-1)
    const next=a.type==='plan'?a.order:last?.order
    ensure(next,'沒有可復原的排程')
    id=next.id
    const old=s.work.find(o=>o.id===id)
    ensure(old&&!locked(s,old),'已開工或已撤銷，無法變更排程')
    const j=s.jobs[id]
    const unplan=a.type==='undo'&&last?.status==='待排程'
    if(!unplan){
      ensure(!s.faults[next.machine],'機台故障中，請先修復')
      ensure(Number.isInteger(next.start)&&Number.isInteger(next.machine)&&Number.isInteger(next.extra)&&next.extra>=0&&next.extra<=8,'排程時間無效')
      const problem=check([...planned(s).filter(o=>o.id!==id),old],{...old,machine:next.machine,start:next.start,extra:next.extra},activeMaint,s.faults,minimum,false)
      ensure(!problem,problem)
    }else ensure(canEdit(s,old),'已領料，請先退料')
    if(a.type==='plan')s.history.push({order:{...old},status:j.status})
    else s.history.pop()
    Object.assign(old,{machine:next.machine,start:next.start,extra:next.extra})
    j.status=unplan?'待排程':'已排程'
    return log('生管',a.type==='plan'?'已套用排程':'已復原排程',id+' '+(unplan?'待排程':machines[old.machine]+' '+time(old.start)))
  }
  const o=s.work.find(row=>row.id===id)
  ensure(o,'找不到指定工單')
  const j=s.jobs[id]
  if(a.type==='cancel'){
    ensure(canEdit(s,o),'已投產、已領料或已撤銷的工單不可撤銷')
    j.status='已撤銷'
    s.history=s.history.filter(h=>h.order.id!==id)
    return log('業務','已撤銷工單',id)
  }
  if(a.type==='issue'||a.type==='return'){
    ensure(j.status==='已排程','請先排程，投產後不可變更領料')
    const item=bom(s,o).find(m=>m.code===a.code)
    const lot=s.lots.find(l=>l.id===a.lot&&l.code===a.code)
    ensure(item&&lot,'請選擇與物料相符的批號')
    ensure(whole(a.qty),'數量須為正整數')
    if(a.type==='issue'){
      ensure(a.qty+item.issued<=item.required,'超過工單尚需領用量')
      ensure(lot.quantity>=a.qty,'該批庫存不足')
      lot.quantity-=a.qty
      return movement('領料',a.code,a.lot,a.qty)
    }
    ensure(!locked(s,o),'投產後不能退料')
    ensure(a.qty<=issued(s,id,a.code,a.lot),'退料量超過該批已領量')
    lot.quantity+=a.qty
    return movement('退料',a.code,a.lot,a.qty)
  }
  if(a.type==='startMakeup'){
    ensure(j.status==='待補製'&&j.good<o.quantity,'沒有待補製的缺件')
    j.extra+=o.quantity-j.good
    j.status='已排程'
    return log('生管','追加補製',id+' 缺 '+(o.quantity-j.good)+' 件，請補領物料')
  }
  if(a.type==='start'||a.type==='resume'){
    const start=a.type==='start'
    ensure(j.status===(start?'已排程':'暫停'),start?'工單尚未排程或已開工':'只能復工暫停中的工單')
    ensure(ready(s,o),'請先領足本單物料')
    const worker=start?a.worker:j.worker
    ensure(operators.includes(worker),'請選擇作業員')
    const reason=blockedBy(s,o,worker)
    ensure(!reason,reason)
    s.clock=nextStart(s,o)
    j.lastRun=s.clock
    j.worker=worker
    j.started??=s.clock
    j.paused=undefined
    j.status=start?'待首件':'加工中'
    s.history=s.history.filter(h=>h.order.id!==id)
    return log(worker,start?'已開工':'已復工',machines[o.machine]+' '+id)
  }
  if(a.type==='pause'){
    ensure(j.status==='加工中'&&a.reason.trim(),'加工中才能暫停，請填寫原因')
    j.status='暫停'
    j.paused=a.reason.trim()
    return log(j.worker,'已暫停',j.paused)
  }
  if(a.type==='report'){
    ensure(j.status==='加工中'&&!s.faults[o.machine],'須完成首件檢驗並在加工中才能報工')
    const qty=a.good+a.scrap
    ensure([a.good,a.scrap].every(n=>Number.isInteger(n)&&n>=0)&&qty>0&&qty<=remaining(o,j),'良品及報廢須為整數，合計不得為零或超過待報量')
    ensure(!a.scrap||a.reason.trim(),'請填報廢原因')
    const at=a.at??earliestReport(s,o,qty)
    ensure(Number.isInteger(at)&&at>=earliestReport(s,o,qty)&&at<=1200,'報工不可早於可完工時間或超過 20:00')
    ensure(!plannedStops(s,o).some(m=>m.from<at&&m.until>at),'機台保養中，請改在保養結束後報工')
    s.clock=Math.max(at,s.clock)
    j.lastRun=at
    j.good+=a.good;j.scrap+=a.scrap
    j.reports.push({at,worker:j.worker,good:a.good,scrap:a.scrap,reason:a.scrap?a.reason.trim():''})
    if(remaining(o,j)===0){
      if(j.good===o.quantity){j.status='待終檢';j.finished=at}
      else j.status='待補製'
    }
    return log(j.worker,'已報工','良品 '+a.good+' 件・報廢 '+a.scrap+' 件',at)
  }
  if(a.type==='inspect'){
    ensure(j.status==='待首件'||j.status==='待終檢','尚未送驗，或已完成檢驗')
    ensure(j.status!=='待首件'||!s.faults[o.machine],'機台故障，請先修復')
    ensure(inspectors.includes(a.inspector),'請指定檢驗人員')
    ensure(Number.isFinite(a.value)&&a.value>0&&a.value<=1000,'請輸入有效量測值')
    const pass=inspectionPass(o,a.value)
    ensure(pass||a.reason.trim(),'超出公差，請填寫隔離原因')
    const phase=j.status==='待首件'?'首件':'終檢'
    if(phase==='首件'&&pass)j.lastRun=s.clock
    j.checks.push({phase,at:s.clock,inspector:a.inspector,value:a.value,pass,reason:pass?'':a.reason.trim()})
    j.status=pass?(phase==='首件'?'加工中':'待入庫'):'隔離中'
    return log(a.inspector,phase+(pass?'合格':'隔離'),a.value+' mm '+(pass?'':a.reason.trim()))
  }
  if(a.type==='resolve'){
    const record=j.checks.at(-1)
    ensure(j.status==='隔離中'&&record&&!record.pass&&a.reason.trim(),'請先選擇隔離中的案件及處置方式')
    record.resolution=a.reason.trim()
    j.status=record.phase==='首件'?'待首件':'待終檢'
    return log('品管','已處置，待複驗',record.resolution)
  }
  if(a.type==='store'){
    ensure(j.status==='待入庫'&&!j.stored&&j.good===o.quantity,'須完成終檢且尚未入庫')
    ensure(a.qty===o.quantity,'成品須一次全量入庫')
    ensure(validLot(s,a.lot),'成品批號已存在或格式不符')
    j.stored=a.qty;j.batch=a.lot;j.status='已入庫'
    return movement('入庫',o.name,a.lot,a.qty)
  }
  ensure(a.type==='ship'&&j.status==='已入庫'&&j.stored===o.quantity,'工單尚未入庫或已交付')
  j.status='已結案'
  return movement('出貨',o.name,j.batch,j.stored)
}

export function execute(state:Factory,action:Action){
  return commit(structuredClone(state),action)
}

// A saved shift is accepted only as a complete set of linked ledgers. Missing
// collections or unmatched records fall back to the original shift on reopen.
export function validSnapshot(s:Factory){
  if(!s||![s.work,s.lots,s.moves,s.events,s.maintenance,s.history].every(Array.isArray)||
    !s.jobs||!s.faults||!Number.isInteger(s.clock)||s.clock<shiftStart||s.clock>1200)return false
  const ids=new Set(s.work.map(o=>o.id))
  if(!ids.has('F-248')||ids.size!==s.work.length||ids.size!==Object.keys(s.jobs).length)return false
  const text=(v:unknown)=>typeof v==='string'
  const num=(v:unknown)=>Number.isInteger(v)&&Number(v)>=0
  const statuses=['待排程','已排程','待首件','加工中','暫停','待補製','待終檢','隔離中','待入庫','已入庫','已結案','已撤銷']
  const validOrder=(o:Order)=>ids.has(o.id)&&/^F-\d+$/.test(o.id)&&machines[o.machine]&&
    products.some(p=>p.part===o.part&&p.material===o.material&&p.name===o.name)&&
    [o.start,o.duration,o.extra,o.due,o.quantity].every(num)&&o.quantity>0&&o.duration>0
  return s.work.every(o=>{
    const j=s.jobs[o.id]
    return validOrder(o)&&j&&statuses.includes(j.status)&&customers.includes(j.customer)&&
      [j.sales,j.worker,j.batch].every(text)&&[j.good,j.scrap,j.extra,j.stored].every(num)&&
      j.good<=o.quantity&&remaining(o,j)>=0&&(!j.started||(num(j.started)&&num(j.lastRun)))&&
      (!j.paused||text(j.paused))&&Array.isArray(j.reports)&&Array.isArray(j.checks)&&
      j.reports.every(r=>[r.at,r.good,r.scrap].every(num)&&text(r.worker)&&text(r.reason))&&
      j.checks.every(c=>num(c.at)&&text(c.phase)&&text(c.inspector)&&Number.isFinite(c.value)&&
        typeof c.pass==='boolean'&&text(c.reason)&&(!c.resolution||text(c.resolution)))
  })&&s.events.every(e=>(!e.orderId||ids.has(e.orderId))&&[e.action,e.detail,e.actor,e.orderId].every(text)&&num(e.at))&&
    s.maintenance.every(m=>machines[m.machine]&&text(m.id)&&text(m.note)&&num(m.start)&&num(m.stop)&&m.start<m.stop)&&
    Object.values(s.faults).every(text)&&s.history.every(h=>validOrder(h.order)&&statuses.includes(h.status))&&
    materials.every(m=>s.lots.some(l=>l.code===m.code))&&
    s.lots.every(l=>text(l.id)&&num(l.quantity)&&materials.some(m=>m.code===l.code))&&
    s.moves.every(m=>(!m.orderId||ids.has(m.orderId))&&num(m.at)&&num(m.qty)&&[m.kind,m.code,m.lot,m.orderId,m.actor].every(text))
}
