import { calendar, type Order, type Part, now } from './plan'

export const views = ['orders','plan','shop','quality','stock','machines','reports'] as const
export type View=typeof views[number]
export type Stage='待排程'|'已排程'|'待首件'|'加工中'|'暫停'|'待補製'|'待終檢'|'隔離中'|'待入庫'|'已入庫'|'已結案'|'已撤銷'
export type Checkpoint='首件'|'終檢'
export type Report={at:number,worker:string,good:number,scrap:number,reason:string}
export type Rejection={at:number,approver:string,qty:number,reason:string}
export type Inspection={rejection?:Rejection,at:number,phase:Checkpoint,inspector:string,value:number,pass:boolean,reason:string,resolution?:string}
export type Job={
  sales:string,customer:string,status:Stage,
  worker:string,carried?:boolean,started?:number,lastRun?:number,paused?:string,finished?:number,
  reports:Report[],checks:Inspection[],good:number,scrap:number,extra:number,
  stored:number,batch:string,
}
export type Maintenance={id:string,machine:number,start:number,stop:number,note:string,cancelled:boolean}
export type Lot={id:string,code:string,quantity:number}
export type Move={at:number,kind:'收料'|'領料'|'退料'|'入庫'|'出貨',orderId:string,code:string,lot:string,qty:number,actor:string}
export type Event={at:number,orderId:string,actor:string,action:string,detail:string}
export type ShiftRow={
  order:Order,status:Stage,worker:string,good:number,scrap:number,stored:number,
  reported:number,remaining:number,reason:string,
}
export type Shift={
  rows:ShiftRow[],maintenance:Maintenance[],faults:Record<number,string>,baseline:Order[],
}
export type Factory={
  handovers?:Shift[]

  work:Order[],jobs:Record<string,Job>,maintenance:Maintenance[],faults:Record<number,string>,
  lots:Lot[],moves:Move[],events:Event[],history:{order:Order,status:Stage}[],
  clock:number,
}
export type Sale={customer:string,part:Part,quantity:number,due:number}
export type Action=
  | {type:'sale',data:Sale,id?:string}
  | {type:'cancel'|'startMakeup'|'ship'|'handover',id:string}
  | {type:'resume',id:string,worker?:string}
  | {type:'start',id:string,worker:string}
  | {type:'pause'|'resolve',id:string,reason:string}
  | {type:'report',id:string,good:number,scrap:number,reason:string,at?:number}
  | {type:'reject',id:string,qty:number,reason:string,approver:string}
  | {type:'inspect',id:string,inspector:string,value:number,reason:string}
  | {type:'plan',order:Order}
  | {type:'undo'}
  | {type:'maintain',machine:number,start:number,stop:number,note:string}
  | {type:'cancelMaintenance',id:string}
  | {type:'breakdown'|'repair',machine:number,note:string}
  | {type:'receive',code:string,lot:string,qty:number}
  | {type:'issue'|'return',id:string,code:string,lot:string,qty:number}
  | {type:'store',id:string,lot:string,qty:number}

export type ForgeProps={
  state:Factory,order:Order,traceOrder?:boolean,go:(view:View,orderId?:string)=>void,apply:(action:Action)=>boolean,
}

export const products=[
  {part:'plate',name:'定位底板',material:'AL 6061',machine:0,nominal:140,tolerance:.08,feature:'全長',minutes:6},
  {part:'block',name:'軸承座',material:'S45C',machine:0,nominal:32,tolerance:.02,feature:'內徑',minutes:5},
  {part:'shaft',name:'傳動主軸',material:'SCM440',machine:2,nominal:28,tolerance:.03,feature:'軸徑',minutes:6},
  {part:'ring',name:'定位環',material:'SUS304',machine:2,nominal:56,tolerance:.04,feature:'內徑',minutes:3},
  {part:'carrier',name:'行星架',material:'AL 7075',machine:4,nominal:40,tolerance:.05,feature:'孔徑',minutes:12},
  {part:'hub',name:'輪轂法蘭',material:'AISI 4140',machine:4,nominal:38,tolerance:.05,feature:'孔徑',minutes:9},
] as const
export const materials=[
  ...products.map(p=>({code:p.material,name:p.name+'毛胚',unit:'件',per:1})),
  {code:'CF-02',name:'水溶性切削液',unit:'mL',per:10},
]
export const dayOf=(s:Factory)=>s.handovers?.length??0
export const dated=(s:Factory,at=s.clock)=>dayOf(s)*1440+at
export function planned(s:Factory) {
  return s.work.filter(o=>(o.day??0)===dayOf(s)&&!['待排程','已撤銷'].includes(s.jobs[o.id].status))
}
export const issued=(s:Factory,id:string,code:string,lot?:string)=>s.moves.reduce((sum,m)=>
  m.orderId===id&&m.code===code&&(!lot||m.lot===lot)?sum+(m.kind==='領料'?m.qty:m.kind==='退料'?-m.qty:0):sum,0)
export const available=(s:Factory,code:string)=>s.lots.reduce((sum,l)=>l.code===code?sum+l.quantity:sum,0)
export function bom(s:Factory,o:Order){
  const quantity=o.quantity+s.jobs[o.id].extra
  return materials.filter(m=>m.code===o.material||m.code==='CF-02').map(m=>{
    const required=m.per*quantity, used=issued(s,o.id,m.code),stock=available(s,m.code)
    return {...m,required,issued:used,stock,missing:Math.max(0,required-used-stock)}
  })
}
export function ready(s:Factory,o:Order){return bom(s,o).every(m=>m.issued===m.required)}
export function locked(s:Factory,o:Order){
  const j=s.jobs[o.id]
  return (j.started!==undefined&&j.status!=='待排程')||j.status==='已撤銷'
}
export const stamp=(minute:number,withDate=false)=>
  (minute>=1440||withDate?calendar(Math.floor(minute/1440)).slice(5)+' ':'')+
  String(Math.floor(minute%1440/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0')
export const shiftStart=480+15*now
