import { available, bom, materials, stamp, type Factory, type Move, type Shift } from './model'
import { calendar, finish, machines, time, type Order } from './plan'

export const unit = (code:string) => materials.find(m=>m.code===code)?.unit ?? '件'
export const signed = (move:Move) => move.qty * (move.kind==='領料'||move.kind==='出貨' ? -1 : 1)
export const qty = (n:number) => n.toLocaleString('zh-TW')
export const toRate = (count:number,base:number) => base ? (100*count/base).toFixed(1)+'%' : '—'
export const machineName = (state:Factory,o:Order) =>
  state.jobs[o.id].status==='待排程' ? '未排機' : machines[o.machine]??'未排機'

export function lotError(state:Factory,lot:string){
  if (!/^[A-Z0-9][A-Z0-9-]{2,19}$/.test(lot)) return '批號限 3 至 20 碼，可輸入英數和連字號，首碼需為英數。'
  if (state.lots.some(l=>l.id===lot)||Object.values(state.jobs).some(j=>j.batch===lot)) return '此批號已使用，請更換批號。'
  return ''
}

export function nextLot(state:Factory,source:string) {
  const prefix=source.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10)||'LOT'
  let n=1,lot=''
  do { lot=prefix+'-'+String(n++).padStart(3,'0') } while(lotError(state,lot))
  return lot
}

export function materialBalance(s:Factory) {
  const open=s.work.filter(o=>s.jobs[o.id].status!=='已撤銷').flatMap(o=>bom(s,o))
  return materials.map(m=>{
    const pending=open.filter(p=>p.code===m.code).reduce((total,x)=>total+Math.max(0,x.required-x.issued),0)
    const stock=available(s,m.code)
    return {...m,pending,stock,deficit:Math.max(0,pending-stock)}
  })
}

export function actual(s:Factory,orders:Order[]) {
  const total=orders.reduce((t,o)=>{
    const j=s.jobs[o.id]
    t.planned+=o.quantity
    t.good+=j.good
    t.scrap+=j.scrap
    t.stored+=j.stored
    return t
  },{planned:0,good:0,scrap:0,stored:0})
  return {...total,completion:toRate(total.good,total.planned),yieldRate:toRate(total.good,total.scrap+total.good)}
}

export function sourceLots(s:Factory,id:string) {
  const amounts=new Map<string,{code:string,lot:string,issued:number,returned:number}>()
  for(const move of s.moves){
    if(move.orderId!==id||(move.kind!=='領料'&&move.kind!=='退料'))continue
    const row=amounts.get(move.lot)??{code:move.code,lot:move.lot,issued:0,returned:0}
    if(move.kind==='領料') row.issued+=move.qty
    else row.returned+=move.qty
    amounts.set(move.lot,row)
  }
  return Array.from(amounts.values()).map(row=>({...row,used:row.issued-row.returned}))
}

export function trace(s:Factory,term:string) {
  const exact=term.trim().toUpperCase()
  if(s.lots.some(l=>l.id===exact))return s.work.filter(o=>sourceLots(s,o.id).some(m=>m.lot===exact))
  if(exact&&Object.values(s.jobs).some(j=>j.batch===exact))return s.work.filter(o=>s.jobs[o.id].batch===exact)
  const words=term.trim().toLowerCase().split(/\s+/)
  return s.work.filter(o=>{
    const j=s.jobs[o.id]
    const keys=[
      o.id,o.name,j.batch,j.sales,j.worker,j.customer,j.status,machineName(s,o),
      ...sourceLots(s,o.id).flatMap(m=>[m.code,m.lot]),
      ...j.checks.map(check=>check.inspector),
      ...j.reports.map(r=>r.worker),
    ].join(' ').toLowerCase()
    return words.every(w=>keys.includes(w))
  })
}

type Field=string|number
function cell(value:Field){
  if(typeof value==='number')return String(value)
  const clean=/^\s*[=+@-]/.test(value)?"'"+value:value
  return '"'+clean.replaceAll('"','""')+'"'
}

export function sheet(rows:Field[][]){
  return '\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n')
}

export function productionSheet(s:Factory,orders:Order[]){
  return sheet([
    ['工單','訂單','客戶','品項','機台','狀態','需求','良品','報廢','入庫','良率','成品批號','人員','原料批號與淨領量'],
    ...orders.map(o=>{
      const j=s.jobs[o.id]
      return [o.id,j.sales,j.customer,o.name,machineName(s,o),j.status,o.quantity,j.good,j.scrap,j.stored,
        toRate(j.good,j.good+j.scrap),j.batch,j.worker,sourceLots(s,o.id).map(m=>m.lot+' '+m.used+unit(m.code)).join(' / ')]
    }),
  ])
}

export function movementSheet(moves:Move[]){
  const dated=moves.some(m=>m.at>=1440)
  return sheet([
    ['時間','異動','工單','品項','批號','庫存增減','單位','人員'],
    ...moves.map(m=>[stamp(m.at,dated),m.kind,m.orderId,m.code,m.lot,signed(m),unit(m.code),m.actor]),
  ])
}

export function download(name:string,csv:string) {
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}))
  const link=document.createElement('a')
  link.href=url;link.download='FORGE-'+name+'.csv';link.click()
  setTimeout(()=>URL.revokeObjectURL(url),3000)
}

export function timeline(s:Factory,id:string){
  const j=s.jobs[id]
  const entries=s.events.filter(e=>e.orderId===id)
  // Demonstration jobs predate the activity log. Bring their original shop records
  // into the same timeline without double counting later postings.
  const collected=entries.map(e=>({...e}))
  const has=(at:number,action:string)=>entries.some(e=>e.at===at&&e.action===action)
  for(const m of s.moves.filter(m=>m.orderId===id)){
    if(!has(m.at,m.kind))collected.push({orderId:id,at:m.at,action:m.kind,actor:m.actor,detail:m.lot+' × '+m.qty+' '+unit(m.code)})
  }
  for(const c of j.checks){
    const action=c.phase+(c.pass?'合格':'隔離')
    if(!has(c.at,action))collected.push({orderId:id,at:c.at,actor:c.inspector,action,detail:c.value+' mm '+c.reason})
  }
  for(const r of j.reports){
    const detail='良品 '+r.good+' 件・報廢 '+r.scrap+' 件'+(r.reason?' · '+r.reason:'')
    const match=collected.find(e=>e.at===r.at&&e.action==='已報工')
    if(match)match.detail=detail
    else collected.push({orderId:id,actor:r.worker,action:'已報工',at:r.at,detail})
  }
  return collected.sort((a,b)=>a.at-b.at)
}

export function handoverSheet(shift:Shift, day:number) {
  return sheet([
    ['班次日期','工單','機台','原排開工','原排完工','交班狀態','作業員','本日報工','累計良品','累計報廢','累計入庫','待製數','隔離或暫停','未排除故障','次班開工'],
    ...shift.rows.map(r=>{
      const o=r.order
      const assigned=r.status!=='待排程'&&r.status!=='已撤銷'&&(o.day??0)===day
      const next=shift.baseline.find(t=>t.id===o.id)
      return [calendar(day),o.id,assigned?machines[o.machine]:'',assigned?time(o.start):'',assigned?time(finish(o)):'',
        r.status,r.worker,r.reported,r.good,r.scrap,r.stored,r.remaining,r.reason,
        assigned?shift.faults[o.machine]??'':'',next?calendar(day+1)+' '+time(next.start):'']
    }),
  ])
}
