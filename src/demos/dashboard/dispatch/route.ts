import { depot, type Task } from './work'

type Point=readonly [number,number]
const nodes:Record<string,Point>={
  hub:depot,a:[458,241],b:[586,187],c:[678,148],d:[748,173],e:[600,315],
  f:[663,315],g:[728,370],h:[338,253],i:[268,253],j:[240,315],k:[404,386],
  l:[460,442],m:[303,386],n:[268,315],p:[303,315],q:[303,411],
  '1':[728,396],'2':[268,117],'3':[644,213],'4':[776,118],'5':[163,253],
  '6':[132,411],'7':[460,492],'8':[303,457],'9':[541,95],
}
// Each chain follows connected roads on CityMap, including two river crossings.
const links=['hub a b c d 4 9','b 3 e f g 1','hub e','hub h i 5','2 i n j 6 q m p n',
 '8 q','hub k m','k l 7','b 9','hub p']
const network=new Map<string,string[]>()
for(const chain of links){
  const points=chain.split(' ')
  points.forEach((id,i)=>{
    const adjacent=[points[i-1],points[i+1]].filter(Boolean)
    network.set(id,[...network.get(id)??[],...adjacent])
  })
}
const distance=(a:string,b:string)=>Math.hypot(nodes[a][0]-nodes[b][0],nodes[a][1]-nodes[b][1])
function leg(from:string,to:string) {
  const pending=new Set(network.keys())
  const dist:Record<string,number>={[from]:0}
  const prev:Record<string,string>={}
  while(pending.size){
    let best='',cost=Infinity
    for(const point of pending) if(dist[point]<cost){best=point;cost=dist[point]}
    if(!best)throw new Error('配送路網中斷')
    if(best===to)break
    pending.delete(best)
    for(const point of network.get(best)!){
      const candidate=cost+distance(best,point)
      if(candidate<(dist[point]??Infinity)){dist[point]=candidate;prev[point]=best}
    }
  }
  const points=[to]
  while(points[0]!==from) points.unshift(prev[points[0]])
  const km=Math.round(dist[to]/10)/10
  return {km,path:'M'+points.map(id=>nodes[id].join(' ')).join('L')}
}
const minutes=(time:string)=>Number(time.slice(0,2))*60+Number(time.slice(3))
const clock=(t:number)=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
export function schedule(tasks:Task[],driver?:number,extra?:Task) {
  const list=tasks.filter(t=>driver!==undefined&&t.driver===driver&&!t.receipt&&t.id!==extra?.id)
  if(extra)list.push(extra)
  list.sort((a,b)=>a.time.slice(-5).localeCompare(b.time.slice(-5))||a.id-b.id)
  let from='hub',time=14*60,km=0
  const stops=list.map(task=>{
    const trip=leg(from,String(task.id))
    const [open,close]=task.time.split('–').map(minutes)
    const arrival=Math.max(open,time+Math.ceil(trip.km*3))
    time=arrival+6
    km+=trip.km
    from=String(task.id)
    return {task,...trip,arrival:clock(arrival),late:arrival>close}
  })
  return {stops,km:km.toFixed(1)}
}
export type Run=ReturnType<typeof schedule>
