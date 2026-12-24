import {useEffect, useRef, useState, type ReactNode} from 'react'
import {ArrowRight, BusFront, Check, ChevronDown, Clock3, Footprints, GitCompareArrows, Heart, MapPin, SlidersHorizontal, TrainFront, X} from 'lucide-react'
import MapView from './MapView'
import {amenities, cash, defaults, destinations, fits, homes, journey, stops, type Filter, type Home, type Stop, type Trip} from './routes'
import './roam.css'

const month=(n:number)=>'$'+cash(n)
const when=(trip:Trip)=>trip.rides.length>1?'轉乘 1 次':trip.rides.length?(trip.rides[0].rail?'捷運直達':'公車直達'):'步行'
function Photo({home}:{home:Home}) {
  return <div role="img" aria-label={home.name+'室內示意'} className={'ro-photo'+(home.id>=4?' ro-east':'')}
    style={{backgroundPosition:(home.id%2?'99.6%':'0.4%')+' '+(home.id%4>=2?'99.6%':'0.4%')}}/>
}
function Dialog({title,close,children,wide=false}:{title:string,close:()=>void,children:ReactNode,wide?:boolean}) {
  const el=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const node=el.current!
    if(node.showModal)node.showModal()
    else node.setAttribute('open','')
    return ()=>node.close?.()
  },[])
  return <dialog ref={el} aria-label={title} className={'ro-dialog'+(wide?' ro-wide':'')}
    onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div><header><h2>{title}</h2><button aria-label="關閉" onClick={close}><X size={22}/></button></header>
      {children}
    </div>
  </dialog>
}
function FilterPanel({filter,close,apply,count}:{
  filter:Filter, close:()=>void, apply:(f:Filter)=>void, count:(f:Filter)=>number
}){
  const [draft,setDraft]=useState(filter)
  return <Dialog title="更多條件" close={close}>
    <div className="ro-filter">
      <h3>房屋與生活機能</h3>
      <div>{amenities.map(item=>{
        const selected=draft.needs.includes(item)
        return <button key={item} aria-pressed={selected} onClick={()=>setDraft({...draft,
          needs:selected?draft.needs.filter(n=>n!==item):[...draft.needs,item]})}>
          {selected&&<Check size={15}/>}{item}</button>
      })}</div>
      <label><input type="checkbox" checked={draft.direct}
        onChange={e=>setDraft({...draft,direct:e.target.checked})}/>只看免轉乘路線</label>
      <p>月租上限不含管理費。通勤以平日早上 9 點抵達估算，已計入步行、候車及轉乘時間。</p>
      <footer><button onClick={()=>setDraft(defaults)}>重設全部條件</button>
        <button className="ro-dark" onClick={()=>apply(draft)}>查看 {count(draft)} 間</button>
      </footer>
    </div>
  </Dialog>
}
function Details({trip,dest,saved,toggle,close}:{trip:Trip,dest:Stop,saved:boolean,toggle:()=>void,close:()=>void}){
  const {home}=trip
  return <Dialog title={home.name} close={close} wide>
    <div className="ro-detail">
      <div>
        <Photo home={home}/>
        <div className="ro-cost"><strong>{month(home.rent)}</strong> / 月
          <button aria-pressed={saved} onClick={toggle}><Heart fill={saved?'currentColor':'none'} size={19}/>{saved?'已收藏':'收藏'}</button>
        </div>
        <p>{home.area}・{home.address}</p>
        <p>{home.rooms}　{home.size} 坪　{home.floor} 樓</p>
        <p className="ro-needs">{home.amenities.join('　')}</p>
        <p>{home.note}</p>
      </div>
      <div className="ro-route">
        <h3>前往{stops[dest][2]} <strong>{trip.duration} 分</strong></h3>
        <p>早上 {trip.leave} 出門，9:00 抵達</p>
        <ol>
          <li><Footprints size={18}/>走到{stops[home.stop][2]}站 <span>{trip.walk} 分</span></li>
          {trip.rides.map(r=><li key={r.start}>
            {r.rail?<TrainFront size={18}/>:<BusFront size={18}/>}<div>{r.rail?'捷運海灣線':'公車 206'}
              <small>{stops[r.start][2]} → {stops[r.end][2]}<br/>含候車 {r.wait} 分 · 搭乘 {r.stops.length-1} 站</small></div>
            <span>{r.duration+r.wait} 分</span>
          </li>)}
          <li><Footprints size={18}/>步行到目的地<span>{trip.exit} 分</span></li>
        </ol>
        <dl>
          <div><dt>月租</dt><dd>{month(home.rent)}</dd></div>
          <div><dt>管理費</dt><dd>{month(home.fees)}</dd></div>
          <div><dt>交通費</dt><dd>{month(trip.commuteCost)}</dd></div>
          <div><dt>每月支出</dt><dd>NT{month(trip.total)}</dd></div>
        </dl>
        <p>每趟 {month(trip.fare)}，以 20 個工作日來回試算，超過 $1,200 改採月票。未含水電費。</p>
      </div>
    </div>
  </Dialog>
}
function Compare({saved,dest,choose,close}:{
  saved:Trip[],dest:Stop,choose:(id:number)=>void,close:()=>void
}){
  const [ids,setIds]=useState([saved[0].home.id,saved[1].home.id])
  const pair=ids.map(id=>saved.find(s=>s.home.id===id)!)
  const [a,b]=pair
  const diff=(n:number,m:number)=>n===m?'相同':cash(Math.abs(n-m))
  return <Dialog title="比較收藏" close={close} wide>
    <div className="ro-compare">
      <p>前往{stops[dest][2]}，兩間通勤時間{a.duration===b.duration?'相同':'相差 '+diff(a.duration,b.duration)+' 分鐘'}，每月支出{a.total===b.total?'相同':'相差 NT$'+diff(a.total,b.total)}。</p>
      <table><thead><tr><th>房源</th>{pair.map(({home},i)=><th key={i}>
        <Photo home={home}/>
        <label>{home.name}<ChevronDown size={14}/><select aria-label={'比較房源 '+(i+1)} value={home.id} onChange={e=>setIds(ids.map((id,j)=>i===j?Number(e.target.value):id))}>
          {saved.map(({home:h})=><option key={h.id} disabled={h.id===ids[1-i]} value={h.id}>{h.name}</option>)}
        </select></label>
      </th>)}</tr></thead>
      <tbody>
        {[
          ['格局',...pair.map(({home:h})=>h.rooms+'・'+h.size+' 坪')],
          ['單程',...pair.map(t=>t.duration+' 分・'+when(t))],
          ['出門',a.leave,b.leave],
          ['月租',...pair.map(t=>month(t.home.rent))],
          ['管理費',...pair.map(t=>month(t.home.fees))],
          ['交通費',...pair.map(t=>month(t.commuteCost))],
          ['每月支出',...pair.map(t=>'NT'+month(t.total))],
          ['機能',...pair.map(t=>t.home.amenities.join('、'))],
        ].map(([label,one,two])=><tr key={label}><th>{label}</th><td>{one}</td><td>{two}</td></tr>)}
        <tr><th>詳情</th>{ids.map(id=><td key={id}><button className="ro-dark" onClick={()=>choose(id)}>查看房源</button></td>)}</tr>
      </tbody></table>
    </div>
  </Dialog>
}

export default function Roam(){
  const [dest,setDest]=useState<Stop>('hub')
  const [filter,setFilter]=useState<Filter>(defaults)
  const [active,setActive]=useState(0)
  const [saved,setSaved]=useState<number[]>([])
  const [onlySaved,setOnlySaved]=useState(false)
  const [sort,setSort]=useState('精選排序')
  const [panel,setPanel]=useState<'detail'|'compare'|'filters'|null>(null)
  const [reset,setReset]=useState(0)
  const list=useRef<HTMLDivElement>(null)
  const trips=homes.map(h=>journey(h,dest))
  const starred=trips.filter(t=>saved.includes(t.home.id))
  const available=onlySaved?starred:trips
  const matches=(f:Filter)=>available.filter(t=>fits(t,f))
  const results=matches(filter)
  if(sort==='通勤最短')results.sort((a,b)=>a.duration-b.duration)
  if(sort==='租金最低')results.sort((a,b)=>a.home.rent-b.home.rent)
  if(sort==='總支出最低')results.sort((a,b)=>a.total-b.total)
  const current=results.find(t=>t.home.id===active)??results[0]
  const details=trips.find(t=>t.home.id===active)!
  function startOver(){
    if(list.current)list.current.scrollTop=0
    setReset(v=>v+1)
  }
  function apply(f:Filter){
    setFilter(f)
    startOver()
    setPanel(null)
  }
  function choose(id:number){
    setActive(id)
    const container=list.current
    const row=container?.querySelector<HTMLElement>('[data-home="'+id+'"]')
    if(container&&row){
      const crop=row.getBoundingClientRect(),bounds=container.getBoundingClientRect()
      if(crop.top<bounds.top||crop.bottom>bounds.bottom)container.scrollTop+=crop.top-bounds.top
    }
  }
  function toggle(id:number){
    setSaved(ids=>ids.includes(id)?ids.filter(v=>v!==id):[...ids,id])
  }
  const close=()=>setPanel(null)
  const num=filter.needs.length+Number(filter.direct)
  return <div className="roam">
    <header className="ro-nav">
      <div className="ro-logo">
        <svg viewBox="0 0 46 42" width="44" aria-hidden="true">
          <path d="M3 10L16 4L29 10L42 4V32L29 38L16 32L3 38Z" fill="#ffdd24" stroke="currentColor" strokeWidth={3} strokeLinejoin="round"/>
          <path d="M16 4V32M29 10V38M3 28L16 21L29 28L42 16" fill="none" stroke="currentColor" strokeWidth={2.8}/>
          <circle cx="29" cy="27" r="5" fill="#fff" stroke="currentColor" strokeWidth={3}/>
        </svg>
        <h1>近居 <b>roam</b></h1>
        <small>展示版</small>
      </div>
      <div className="ro-options">
        <label><MapPin size={18}/><span>通勤到</span>{stops[dest][2]}<ChevronDown size={15}/>
          <select aria-label="通勤到" value={dest} onChange={e=>{setDest(e.target.value as Stop);startOver()}}>
            {destinations.map(s=><option key={s} value={s}>{stops[s][2]}</option>)}
          </select>
        </label>
        <label><Clock3 size={17}/>{filter.minutes?filter.minutes+' 分內':'通勤時間'}<ChevronDown size={15}/>
          <select aria-label="通勤時間" value={filter.minutes} onChange={e=>apply({...filter,minutes:Number(e.target.value)})}>
            {[0,10,15,20,25,30,40].map(t=><option key={t} value={t}>{t?t+' 分鐘內':'不限時間'}</option>)}
          </select>
        </label>
        <label>{filter.rent?month(filter.rent)+' 內':'月租上限'}<ChevronDown size={15}/>
          <select aria-label="月租上限" value={filter.rent} onChange={e=>apply({...filter,rent:Number(e.target.value)})}>
            {[0,10000,13000,16000,18000,21000].map(r=><option key={r} value={r}>{r?month(r)+' 以下':'不限月租'}</option>)}
          </select>
        </label>
        <button aria-label={'更多條件'+(num?' '+num:'')} aria-pressed={num>0} onClick={()=>setPanel('filters')}>
          <SlidersHorizontal size={18}/><span>更多條件</span>{num>0&&num}
        </button>
      </div>
      <div className="ro-tools">
        <button aria-pressed={onlySaved} onClick={()=>{setOnlySaved(!onlySaved);startOver()}}><Heart size={18} fill={onlySaved?'currentColor':'none'}/>收藏 {saved.length}</button>
        <button disabled={saved.length<2} title="收藏兩間即可比較" onClick={()=>setPanel('compare')}><GitCompareArrows size={17}/>比較</button>
      </div>
    </header>
    <main>
      <MapView trips={results} current={current} destination={dest} reset={reset} onChoose={choose}/>
      <section className="ro-results">
        <header><h2 aria-live="polite">{onlySaved?'收藏':'青嶼市'} <span>{results.length} 間</span></h2>
          <label>{sort}<ChevronDown size={14}/>
            <select aria-label="房源排序" value={sort} onChange={e=>{setSort(e.target.value);startOver()}}>
              {['精選排序','通勤最短','租金最低','總支出最低'].map(t=><option key={t}>{t}</option>)}
            </select>
          </label>
        </header>
        <div className="ro-list" ref={list}>
          {results.length===0&&<div className="ro-empty">
            <h3>{onlySaved&&!saved.length?'還沒有收藏的房源':'沒有符合條件的房源'}</h3>
            <p>{onlySaved&&!saved.length?'在房源上按愛心，收藏兩間以上就能比較。':'試著延長通勤時間或放寬租金限制。'}</p>
            <button className="ro-dark" onClick={()=>{setOnlySaved(false);apply(defaults)}}>查看全部房源</button>
          </div>}
          {results.map(t=>{
            const h=t.home, picked=h.id===current?.home.id, liked=saved.includes(h.id)
            return <article key={h.id} data-home={h.id} className={picked?'ro-picked':''}>
              <button className="ro-choose" aria-pressed={picked} onClick={()=>{setActive(h.id);setReset(n=>n+1)}}>
                <Photo home={h}/>
                <span className="ro-copy">
                  <strong>{h.name}</strong>
                  <span>{h.area}・{h.rooms}・{h.size} 坪</span>
                  <b><Clock3 size={15}/>{t.duration} 分 <span>{when(t)}</span></b>
                  <em>{month(h.rent)} <small>/ 月</small></em>
                </span>
              </button>
              <button aria-label={(liked?'取消收藏':'收藏')+h.name} aria-pressed={liked} className="ro-heart" onClick={()=>toggle(h.id)}>
                <Heart size={19} fill={liked?'currentColor':'none'}/>
              </button>
              <button className="ro-more" aria-label={'詳情，'+h.name} onClick={()=>{setActive(h.id);setPanel('detail')}}>詳情<ArrowRight size={15}/></button>
            </article>
          })}
        </div>
      </section>
    </main>
    {panel==='filters'&&<FilterPanel filter={filter} apply={apply} close={close} count={f=>matches(f).length}/>}
    {panel==='detail'&&<Details trip={details} dest={dest} close={close} saved={saved.includes(active)} toggle={()=>toggle(active)}/>}
    {panel==='compare'&&<Compare saved={starred} dest={dest} close={close} choose={id=>{setActive(id);setPanel('detail')}}/>}
  </div>
}
