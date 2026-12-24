import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Crosshair, MapPin, Menu, RotateCcw, Search, Truck, X } from 'lucide-react'
import CityMap from './CityMap'
import { countActive, drivers, filters, sample, statusOf, waybill, type Task } from './work'
import { schedule, type Run } from './route'
import './dispatch.css'

const notes=['紙箱保持直立，交由一樓店員簽收。','由明德路側門卸貨。','後門收貨，請避開門市入口。','送至三樓，勿折壓紙筒。','送抵後請洽櫃檯。','玻璃製品，請當面清點。','請交給吧台值班人員。','管理室可代收。','請本人簽收。']
type Action='指派司機'|'確認送達'|'回報異常'
type Filter=typeof filters[number]
type Result=Pick<Task,'driver'|'exception'|'receipt'>

function Report({task,delivery,close,save}:{
  task:Task,delivery:boolean,close:()=>void,save:(result:Result,message:string)=>void,
}) {
  const dialog=useRef<HTMLDialogElement>(null)
  const [choice,setChoice]=useState('')
  useEffect(()=>{
    const node=dialog.current!
    node.showModal()
    return ()=>node.close()
  },[])
  const choices=delivery?['本人簽收','管理室代收','指定地點放置']:['無人應門','地址有誤','收件人改期']
  return <dialog ref={dialog} className="dx-dialog" aria-labelledby="dx-title" onCancel={close}
    onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div>
      <header>
        <h2 id="dx-title">{delivery?'確認送達':'回報異常'}</h2>
        <button aria-label="關閉" onClick={close}><X size={19}/></button>
      </header>
      <p>{waybill(task)}　{task.customer}・{task.cargo}</p>
      <fieldset>
        <legend>{delivery?'簽收方式':'異常原因，回報後會退回待派車'}</legend>
        {choices.map(label=><label key={label}><input type="radio" name="result" checked={choice===label}
          onChange={()=>setChoice(label)}/>{label}</label>)}
      </fieldset>
      <footer>
        <button className="dx-secondary" onClick={close}>取消</button>
        <button disabled={!choice} className="dx-main" onClick={()=>delivery?
          save({receipt:choice},'已完成配送 · '+choice):
          save({driver:undefined,exception:choice},'回報'+choice+'，退回待派車')
        }>{delivery?'完成配送':'確認回報'}</button>
      </footer>
    </div>
  </dialog>
}

function matching(tasks:Task[],query:string,filter:Filter) {
  return tasks.filter(task=>{
    const driver=task.driver===undefined?null:drivers[task.driver]
    const text=[waybill(task),task.customer,task.address,task.cargo,driver?.vehicle,driver?.name,task.exception].join(' ')
    return (filter==='全部'||statusOf(task)===filter||(filter==='異常'&&task.exception))
      &&text.toLowerCase().includes(query.trim().toLowerCase())
  })
}

function State({task}:{task:Task}){
  return <span className={'dx-state dx-'+statusOf(task)}>{statusOf(task)}</span>
}

function RunList({run,current}:{run:Run,current:Task}){
  return <ol className="dx-run" aria-label="車次站序">
    {run.stops.map(({task,arrival,late})=><li key={task.id} aria-current={task.id===current.id}>
      <time>{arrival}</time>{task.customer}{late&&<span>可能逾時</span>}
    </li>)}
  </ol>
}

export default function Dispatch() {
  const [tasks,setTasks]=useState(sample)
  const [selected,setSelected]=useState(1)
  const [action,setAction]=useState<Action>()
  const [choice,setChoice]=useState<number>()
  const [notice,setNotice]=useState('')
  const [revision,setRevision]=useState(0)
  const [query,setQuery]=useState('')
  const [filter,setFilter]=useState<Filter>('全部')
  const [fleet,setFleet]=useState(false)
  const stage=useRef<HTMLDivElement>(null)
  const sidebar=useRef<HTMLElement>(null)
  const rows=useRef<HTMLDivElement>(null)
  const current=tasks.find(t=>t.id===selected)!
  const driver=current.driver===undefined?null:drivers[current.driver]
  const assign=action==='指派司機'
  const preview=current.receipt?undefined:assign?choice:current.driver
  const run=schedule(tasks,preview,current)
  const predicted=run.stops.find(s=>s.task===current)!
  const visible=matching(tasks,query,filter)
  const delivered=tasks.filter(t=>t.receipt).length
  const events=current.events??(driver?['已指派給'+driver.name,...(current.receipt?['配送完成 · '+current.receipt]:[])]:['河港轉運站已收貨'])

  useEffect(()=>{
    if (!notice) return
    const id=window.setTimeout(()=>setNotice(''),3600)
    return ()=>window.clearTimeout(id)
  },[notice])
  useEffect(()=>{
    const list=rows.current
    const target=list?.querySelector<HTMLElement>('[aria-current="true"]')
    if(list&&target) {
      if(target.offsetTop<list.scrollTop)list.scrollTop=target.offsetTop
      else if(target.offsetTop+target.offsetHeight>list.scrollTop+list.clientHeight)
        list.scrollTop=target.offsetTop+target.offsetHeight-list.clientHeight
    }
  },[selected,fleet,filter,query,tasks])
  function close(){
    setChoice(undefined)
    setAction(undefined)
  }
  function reset(){
    close()
    setTasks(sample);setSelected(1);setRevision(r=>r+1)
    setFilter('全部');setQuery('');setFleet(false);setNotice('已還原示範託運單')
  }
  function save(result:Result,message:string){
    const updated={...current,...result,events:[...events,message]}
    setTasks(tasks.map(t=>t.id===selected?updated:t))
    if(!matching([updated],query,filter).length){setQuery('');setFilter('全部')}
    setNotice(current.customer+' · '+message)
    close()
  }
  function select(id:number){
    if(id!==selected)close()
    setSelected(id);setNotice('')
    if(!fleet&&!visible.some(t=>t.id===id)){setFilter('全部');setQuery('')}
    if(stage.current&&stage.current.getBoundingClientRect().top<0)stage.current.scrollIntoView?.({block:'start'})
  }
  function search(text:string,state:Filter){
    setQuery(text);setFilter(state)
    const result=matching(tasks,text,state)
    if(result.length&&!result.includes(current)){setSelected(result[0].id);close();setNotice('')}
  }
  return <main className="dx-app">
    <header className="dx-bar">
      <svg width="31" height="31" viewBox="0 0 36 36" aria-hidden>
        <path fill="currentColor" d="M2 5h15c19 0 19 26 0 26H2l6-10h9a3 3 0 0 0 0-6H8Z"/>
        <path fill="#ffbd66" d="M3 13l10 5-10 5Z"/>
      </svg>
      <h1>渡線物流<span>配送調度台</span></h1>
      <div className="dx-depot"><MapPin size={15}/>河港轉運站　午後班</div>
      <div className="dx-progress">
        已送達 <progress max={tasks.length} value={delivered} aria-label="配送進度"/>{delivered} / {tasks.length}
      </div>
      <small>展示版</small>
      <button className="dx-reset" onClick={reset}><RotateCcw size={14}/>重設</button>
    </header>
    <div className="dx-layout">
      <aside ref={sidebar} className="dx-sidebar" aria-label="選擇託運單">
        <div className="dx-modes">
          <button aria-pressed={!fleet} onClick={()=>setFleet(false)}>託運單 <b>{tasks.length}</b></button>
          <button aria-pressed={fleet} onClick={()=>setFleet(true)}>司機車次 <b>{drivers.length}</b></button>
        </div>
        {!fleet&&<>
          <label className="dx-search">
            <Search size={16}/><input type="search" aria-label="搜尋配送任務" placeholder="搜尋單號、地點、司機或車牌"
              value={query} onChange={e=>search(e.target.value,filter)}/>
          </label>
          <div className="dx-filters">
            {filters.map(f=><button key={f} aria-pressed={filter===f} onClick={()=>search(query,f)}>{f}
              <small aria-hidden>{matching(tasks,query,f).length}</small>
            </button>)}
          </div>
        </>}
        <div className="dx-list" ref={rows}>
          {fleet?drivers.map((d,i)=><section key={d.name} className="dx-person">
            <header><Truck size={18} color={d.color}/>{d.name}<span>{d.vehicle}</span><small>{countActive(tasks,i)}/{d.limit} 站</small></header>
            {tasks.filter(t=>t.driver===i).map(t=><button key={t.id} aria-current={t===current} onClick={()=>select(t.id)}>
              {t.receipt?<Check size={16}/>:<MapPin size={16}/>}{t.customer}
              <small>{t.receipt?'已送達':t.time}</small>
            </button>)}
          </section>):visible.length?visible.map(t=><button key={t.id} className="dx-row" aria-current={t===current} onClick={()=>select(t.id)}>
            <span className="dx-line"><b>{waybill(t)}</b><State task={t}/></span>
            <span className="dx-line"><strong>{t.customer}</strong><time>{t.time}</time></span>
            <span className="dx-line"><span>{t.address}</span>
              <span>{t.driver===undefined?t.exception||'未指派':drivers[t.driver].name}</span>
            </span>
          </button>):<div className="dx-empty">沒有符合條件的託運單<button onClick={()=>search('','全部')}>清除篩選</button></div>}
        </div>
      </aside>

      <div className="dx-stage" ref={stage}>
        <div className="dx-mapbox">
          <div className="dx-maphead">
            <button onClick={()=>sidebar.current?.scrollIntoView?.({block:'start'})}><Menu size={17}/>託運單</button>
            <strong>{current.receipt?'已送達參考路線':preview===undefined?'配送路線':drivers[preview].name+' 的車次'}</strong>
            <span>{!current.receipt&&run.stops.length+' 站　'}{run.km} km</span>
            <small><Crosshair size={14}/>模擬路線</small>
          </div>
          <CityMap key={revision} tasks={tasks} active={current} select={select} run={run} preview={preview}/>
        </div>
        <section className="dx-ticket" aria-label="任務詳情" key={selected}>
          <div className="dx-bill">
            <div className="dx-id"><b>{waybill(current)}</b><State task={current}/></div>
            <h2>{current.customer}</h2>
            <p>{current.address}</p>
            <dl>
              <div><dt>指定送達</dt><dd>{current.time}</dd></div>
              <div><dt>託運品項</dt><dd>{current.cargo}</dd></div>
              <div><dt>交付備註</dt><dd>{notes[current.id-1]}</dd></div>
            </dl>
            {current.exception&&<p className="dx-alert">{current.exception} · 待重送</p>}
          </div>
          <div className="dx-action">
            {assign?<fieldset>
              <legend>選擇司機，試排車次</legend>
              {drivers.map((d,i)=>{
                const load=countActive(tasks,i)
                const full=load>=d.limit
                const candidate=schedule(tasks,i,current)
                const eta=candidate.stops.find(s=>s.task.id===selected)!
                return <label key={d.name} className={full?'dx-full':''}>
                  <input type="radio" name="driver" disabled={full} checked={choice===i} onChange={()=>setChoice(i)}/>
                  <span>{d.name}<small>{d.vehicle} · {d.kind}</small></span>
                  <span>{full?'已滿載':eta.arrival+' 到'}<small>現有 {load}/{d.limit} 站</small></span>
                </label>
              })}
            </fieldset>:driver?<>
              <h3>{current.receipt?'簽收紀錄':'配送追蹤'}</h3>
              <div className="dx-driver"><Truck size={18} color={driver.color}/><b>{driver.name}</b>{driver.vehicle}・{driver.kind}</div>
              {current.receipt?<p className="dx-receipt"><Check size={18}/>{current.receipt}</p>:<p>預計 <b>{predicted.arrival}</b> 抵達　{predicted.late?'可能逾時':'時段內可送達'}</p>}
            </>:<>
              <h3>等待調度員派車</h3>
              <p>從河港轉運站取貨，{current.time.slice(-5)} 前送達。</p>
              <div className="dx-capacity"><Truck size={19}/>{drivers.filter((d,i)=>countActive(tasks,i)<d.limit).length} 位司機可接單</div>
            </>}
            {preview!==undefined&&!current.receipt&&<RunList run={run} current={current}/>}
            {!assign&&<details className="dx-history">
              <summary>調度紀錄 <ChevronDown size={15}/></summary>
              <ol>{events.map((event,i)=><li key={i}>{event}</li>)}</ol>
            </details>}
            {notice&&<p role="status" className="dx-notice">{notice}</p>}
          </div>
          {!current.receipt&&<footer className="dx-actions">
            {assign?<>
              <button className="dx-secondary" onClick={close}><ArrowLeft size={16}/>取消</button>
              <button className="dx-main" disabled={choice===undefined} onClick={()=>{
                if(choice!==undefined)save({driver:choice,exception:undefined},'已指派給'+drivers[choice].name)
              }}>確認派車<ArrowRight size={17}/></button>
            </>:driver?<>
              <span>司機回報</span>
              <button className="dx-secondary" onClick={()=>setAction('回報異常')}>回報異常</button>
              <button className="dx-main" onClick={()=>setAction('確認送達')}>確認送達<Check size={17}/></button>
            </>:<button className="dx-main" onClick={()=>setAction('指派司機')}>指派司機<ArrowRight size={18}/></button>}
          </footer>}
        </section>
      </div>
    </div>
    {action&&!assign&&<Report delivery={action==='確認送達'} task={current} close={close} save={save}/>}
  </main>
}
