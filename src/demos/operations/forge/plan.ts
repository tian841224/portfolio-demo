// The shift starts at 08:00. One tick represents 15 minutes, including set-up.
export const end = 48
export const now = 9
export const machines = ['V-01','V-02','L-01','L-02','A-01','A-02']
export const operations = ['立式銑削','精密車削','五軸加工']
export const line = (machine:number) => Math.floor(machine / 2)
export type Block = {machine:number,start:number,stop:number}
export const maintenance:Block[] = [
  { machine:0, start:29, stop:33 },
  { machine:2, start:22, stop:28 },
  { machine:3, start:9, stop:17 },
  { machine:5, start:29, stop:35 },
]

export type Part = 'plate' | 'block' | 'shaft' | 'ring' | 'carrier' | 'hub'
export type Order = {
  id: string
  machine: number
  start: number
  duration: number
  extra: number
  due: number
  name: string
  part: Part
  material: string
  quantity: number
  // The original order and its promised date survive a shift handoff.
  day?: number
  dueDay?: number
  cycleMinutes?: number
}

const stock = [
  ['定位底板','plate','AL 6061'], ['軸承座','block','S45C'],
  ['傳動主軸','shaft','SCM440'], ['定位環','ring','SUS304'],
  ['行星架','carrier','AL 7075'], ['輪轂法蘭','hub','AISI 4140'],
] as const

function order(serial:number, machine:number, start:number, duration:number, due:number, part:number, quantity:number):Order {
  const [name, shape, material] = stock[part]
  return {id:'F-'+serial, machine, start, duration, extra:0, due, name, part:shape, material, quantity}
}

export const original = [
  order(241,0,0,13,16,0,24), order(248,0,16,12,25,1,36), order(255,0,34,11,48,0,20),
  order(242,1,0,8,9,1,18), order(251,1,24,10,37,0,20), order(257,1,37,11,48,1,30),
  order(243,2,2,10,15,3,48), order(247,2,13,9,26,2,20), order(253,2,30,13,45,2,28),
  order(244,3,0,8,12,2,16), order(250,3,21,12,35,3,60), order(256,3,35,10,48,2,24),
  order(245,4,0,11,13,4,8), order(249,4,14,13,27,5,16), order(254,4,30,11,42,4,10),
  order(246,5,3,12,17,5,12), order(252,5,18,10,29,4,8), order(258,5,37,11,48,5,12),
]

export const pad = (n:number) => String(n).padStart(2,'0')
export const time = (n:number) => pad(8+Math.floor(n/4))+':'+pad(Math.round((n%4)*15))
export const finish = (o:Order) => o.start+o.duration+o.extra
export const calendar = (day:number, separator='/') =>
  new Date(Date.UTC(2027,3,12+day)).toISOString().slice(0,10).replaceAll('-',separator)
export const dueText = (o:Order) => ((o.day??0)>(o.dueDay??0)?calendar(o.dueDay??0).slice(5)+' ':'')+time(o.due)
export const late = (o:Order) => Math.max(0,(finish(o)-o.due)*15+((o.day??0)-(o.dueDay??0))*1440)
export const state = (o:Order) => finish(o)<=now ? '已完工' : o.start<now ? '加工中' : '待加工'
export const frozen = (o:Order) => o.start<now
export const changed = (a:Order,b:Order) => a.machine!==b.machine || a.start!==b.start || a.extra!==b.extra
export const on = (o:Order,tick:number) => o.start<=tick && tick<finish(o)
const intersects = (o:Order,from:number,to:number) => o.start<to && finish(o)>from

export function check(work:Order[], candidate:Order,blocks=maintenance,faults:Record<number,string>={},minimum=now,isLocked?:boolean) {
  const current = work.find(o=>o.id===candidate.id)
  if (!current || (isLocked??frozen(current))) return '已開始的工單無法移動'
  if (!machines[candidate.machine] || line(candidate.machine)!==line(current.machine)) return '機台不相容，請選'+operations[line(current.machine)]+'機台'
  if(faults[candidate.machine])return machines[candidate.machine]+' 已停機，請改派其他機台'
  if(![candidate.start,candidate.duration,candidate.extra].every(Number.isInteger)||candidate.duration<=0||candidate.extra<0)return '請以 15 分鐘為單位設定有效工時'
  if (candidate.start<minimum) return '只能排在 '+time(minimum)+' 以後'
  if (finish(candidate)>end) return '完工時間超過班次，請提前開工'
  const block = blocks.find(p=>p.machine===candidate.machine && intersects(candidate,p.start,p.stop))
  if (block) return '保養時段 '+time(block.start)+' – '+time(block.stop)+' 無法加工'
  const other = work.find(o=>o.id!==current.id && o.machine===candidate.machine && intersects(candidate,o.start,finish(o)))
  return other ? '與 '+other.id+' 的 '+time(other.start)+' – '+time(finish(other))+' 重疊' : ''
}

export const update = (work:Order[], draft:Order) => work.map(o=>o.id===draft.id ? draft : o)

// The fastest feasible slot, preferring the current machine on a tie.
export function earliest(work:Order[], draft:Order,blocks=maintenance,faults:Record<number,string>={},minimum=now,isLocked?:boolean):Order | undefined {
  const first = work.find(o=>o.id===draft.id)
  if (!first || (isLocked??frozen(first))) return
  const same = line(first.machine)*2
  const options = draft.machine===same+1 ? [same+1, same] : [same, same+1]
  for(let start=minimum; start<=end-draft.duration-draft.extra; start++){
    for(const machine of options){
      const next = {...draft,start,machine}
      if(!check(work,next,blocks,faults,minimum,isLocked)) return next
    }
  }
}

export function summarize(work:Order[],blocks=maintenance,baseline=original) {
  const shifts = work.filter(o=>{
    const prior=baseline.find(item=>item.id===o.id)
    return !prior||changed(o,prior)
  }).length
  const delayed = work.filter(o=>late(o)>0).sort((a,b)=>late(b)-late(a))
  const minutes = delayed.reduce((sum,o)=>sum+late(o),0)
  const total = machines.length*end-blocks.reduce((sum,p)=>sum+p.stop-p.start,0)
  const load = work.reduce((sum,o)=>sum+o.duration+o.extra,0)
  return {shifts, delayed, minutes, load:total>0?Math.round(load/total*100):0}
}

export function sheet(work:Order[],status:(o:Order)=>string=state) {
  const ordered = [...work].sort((a,b)=>a.machine-b.machine || a.start-b.start)
  const lines = ordered.map(o=>[machines[o.machine],o.id,o.name,o.material,o.quantity,time(o.start),time(finish(o)),dueText(o),late(o),o.extra*15,status(o)].join(','))
  return ['\ufeff機台,工單,品項,材質,件數,開工,完工,交期,逾期分鐘,延長分鐘,狀態', ...lines].join('\r\n')
}
