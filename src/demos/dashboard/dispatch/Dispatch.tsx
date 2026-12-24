import { useRef, useState, useEffect } from 'react'
import { ArrowRight, BadgeCheck, Check, CheckCircle2, ChevronRight, Clock3, ListFilter, MapPin, Package, RotateCcw, Search, Truck, X } from 'lucide-react'
import CityMap from './CityMap'
import { countActive, drivers, filters, sample, statusOf, waybill, type Task } from './work'
import './dispatch.css'

type Action = '指派司機' | '確認送達' | '回報異常'
type Resolution = Pick<Task, 'driver' | 'exception' | 'receipt'>

function ActionDialog({action, task, tasks, close, save}: {
  action: Action, task: Task, tasks: Task[], close: () => void, save: (result: Resolution, message: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [choice, setChoice] = useState<number>()
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  const assign = action === '指派司機'
  const delivery = action === '確認送達'
  const choices = assign ? drivers.map(d => d.name) :
    delivery ? ['本人簽收','管理室代收','指定地點放置'] : ['無人應門','地址有誤','收件人改期']
  function confirm() {
    if (choice === undefined) return
    const label = choices[choice]
    if (assign) save({driver:choice,exception:undefined}, '已指派給' + label)
    else if (delivery) save({receipt:label}, '已完成配送 · ' + label)
    else save({driver:undefined,exception:label}, '已回報' + label + '，退回待派車')
  }
  return <dialog className="dx-dialog" ref={dialog} aria-labelledby="dx-title" onCancel={close}>
    <header>
      <h2 id="dx-title">{action}</h2>
      <button aria-label="關閉" onClick={close}><X size={18}/></button>
    </header>
    <p>{waybill(task)}　{task.customer} · {task.cargo}</p>
    <fieldset>
      <legend>{assign ? '選擇司機，已滿載的車輛無法接單' : delivery ? '選擇簽收方式' : '選擇原因，任務將退回待派車'}</legend>
      {choices.map((label, i) => {
        const driver = drivers[i]
        const load = countActive(tasks,i)
        const full = assign && load >= driver.limit
        return <label key={label} className={full?'dx-full':''}>
          <input type="radio" name="result" disabled={full} checked={choice===i} onChange={()=>setChoice(i)}/>
          {assign && <Truck color={driver.color} size={20}/>}
          <span>{label}{assign && <small>{driver.kind} · {driver.vehicle}</small>}</span>
          {assign && <small>{full?'滿載 ':''}{load} / {driver.limit} 站</small>}
        </label>
      })}
    </fieldset>
    <footer>
      <button className="dx-secondary" onClick={close}>取消</button>
      <button className="dx-main" onClick={confirm} disabled={choice===undefined}>
        <Check size={17}/>{assign ? '確認派車' : delivery ? '完成配送' : '確認回報'}
      </button>
    </footer>
  </dialog>
}

function TaskList({tasks, current, select}: {tasks: Task[],current:number,select:(id:number)=>void}) {
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState<typeof filters[number]>('全部')
  const [fleet,setFleet] = useState(false)
  const delivered = tasks.filter(t=>t.receipt).length
  const rows = useRef<HTMLDivElement>(null)
  const visible = tasks.filter(t => {
    const name = t.driver === undefined ? '' : drivers[t.driver].name
    return (filter==='全部'||statusOf(t)===filter) &&
      [t.customer, t.address, name, waybill(t)].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  })
  useEffect(()=>{
    const list=rows.current
    const target=list?.querySelector<HTMLElement>('[aria-current="true"]')
    if (list && target && (target.offsetTop < list.scrollTop || target.offsetTop + target.offsetHeight > list.scrollTop + list.clientHeight)) {
      list.scrollTop = target.offsetTop
    }
  },[current,fleet])
  return <aside className="dx-sidebar">
    <div className="dx-head">
      <div className="dx-modes">
        <button aria-pressed={!fleet} onClick={()=>setFleet(false)}>配送任務 <b>{tasks.length}</b></button>
        <button aria-pressed={fleet} onClick={()=>setFleet(true)}>司機 <b>{drivers.length}</b></button>
      </div>
      <div className="dx-progress">
        <span>配送進度</span><progress max={tasks.length} value={delivered} aria-label="配送進度"/>
        <span>{delivered} / {tasks.length}</span>
      </div>
      {!fleet && <>
        <label className="dx-search">
          <Search size={16}/>
          <input type="search" aria-label="搜尋配送任務" placeholder="搜尋單號、地點或司機" value={query} onChange={e=>setQuery(e.target.value)}/>
        </label>
        <div className="dx-filters">
          {filters.map(f=><button key={f} aria-pressed={f===filter} onClick={()=>setFilter(f)}>{f}</button>)}
        </div>
      </>}
    </div>
    <div className="dx-list" ref={rows}>
      {fleet ? drivers.map((driver,i)=>{
        const load=countActive(tasks,i)
        return <section key={driver.name} className="dx-person">
          <header>
            <span style={{color: driver.color}}><Truck size={18}/></span>
            <div><h3>{driver.name}</h3><small>{driver.kind} · {driver.vehicle}</small></div>
            <small>{load===driver.limit?'滿載 ':''}{load} / {driver.limit} 站</small>
          </header>
          {tasks.filter(t=>t.driver===i).map(t=>
            <button key={t.id} aria-current={current===t.id} onClick={()=>select(t.id)}>
              {t.receipt ? <Check size={16}/> : <MapPin size={16}/>}{t.customer}<small>{t.receipt?'已送達':t.time.split('–')[1]}</small>
            </button>)}
        </section>
      }) : visible.length ? visible.map(t=>
        <button key={t.id} className="dx-row" aria-current={current===t.id} onClick={()=>select(t.id)}>
          <span className="dx-seq">{t.receipt?<Check size={16}/>:String(t.id).padStart(2,'0')}</span>
          <div>
            <div><strong>{t.customer}</strong><small className={'dx-state dx-'+statusOf(t)}>{statusOf(t)}</small></div>
            <p>{t.address}</p>
            <div className="dx-meta">
              {t.time}
              <span>{t.driver===undefined ? t.exception||waybill(t) : drivers[t.driver].name}</span>
            </div>
          </div>
        </button>
      ) : <div className="dx-empty">
        <ListFilter size={25}/>沒有符合條件的任務
        <button onClick={()=>{setFilter('全部');setQuery('')}}>清除篩選</button>
      </div>}
    </div>
  </aside>
}

export default function Dispatch() {
  const [tasks, setTasks] = useState(sample)
  const [selected,setSelected] = useState(1)
  const [action,setAction] = useState<Action>()
  const [notice,setNotice] = useState('')
  const [revision,setRevision] = useState(0)
  const stage=useRef<HTMLDivElement>(null)
  const current = tasks.find(t=>t.id===selected)!
  const driver = current.driver !== undefined && drivers[current.driver]
  useEffect(()=>{
    if (!notice) return
    const id=window.setTimeout(()=>setNotice(''),3500)
    return ()=>window.clearTimeout(id)
  },[notice])
  function reset() {
    setTasks(sample)
    setSelected(1)
    setRevision(r=>r+1)
    setNotice('已還原示範任務')
  }
  function save(result: Resolution,message:string) {
    setTasks(tasks.map(t=>t.id===selected?{...t,...result}:t))
    setNotice(current.customer+' · '+message)
    setAction(undefined)
  }
  function select(id:number) {
    setSelected(id)
    setNotice('')
    if (stage.current && stage.current.getBoundingClientRect().top<0) stage.current.scrollIntoView({block:'start'})
  }

  return <main className="dx-app">
    <header className="dx-bar">
      <h1>
        <svg width="33" height="33" viewBox="0 0 36 36" aria-hidden="true">
          <path fill="currentColor" d="M2 5h15c19 0 19 26 0 26H2l6-10h9a3 3 0 0 0 0-6H8Z"/>
          <path fill="currentColor" d="M3 13l10 5-10 5Z"/>
        </svg>
        渡線 <span>Dispatch</span>
      </h1>
      <small>展示版</small>
      <div className="dx-depot"><MapPin size={16}/>河港轉運站 <span>午後班</span></div>
      <button className="dx-reset" onClick={reset}><RotateCcw size={15}/>重設</button>
    </header>
    <div className="dx-layout" key={revision}>
      <TaskList tasks={tasks} current={selected} select={select}/>
      <div className="dx-stage" ref={stage}>
        <CityMap tasks={tasks} active={current} select={select}/>
        <section className="dx-ticket" aria-label="任務詳情">
          <div key={selected} className="dx-content">
            <div className="dx-summary">
              <span>河港站</span><ArrowRight size={15}/><span>{waybill(current)}</span><span className={'dx-state dx-'+statusOf(current)}>{statusOf(current)}</span>
              {driver && <span className="dx-assigned"><Truck size={15} color={driver.color}/>{driver.name} <span>{driver.vehicle}</span></span>}
              {current.exception && <span className="dx-alert">{current.exception} · 待重送</span>}
            </div>
            <h2>{current.customer}</h2>
            <div className="dx-info">
              <span><MapPin size={15}/>{current.address}</span>
              <span><Clock3 size={15}/>{current.time}</span>
              <span><Package size={15}/>{current.cargo}</span>
            </div>
          </div>
          <div className="dx-actions">
            {current.receipt ? <p><BadgeCheck size={19}/>{current.receipt}</p> : driver ? <>
              <button className="dx-secondary" onClick={()=>setAction('回報異常')}>回報異常</button>
              <button className="dx-main" onClick={()=>setAction('確認送達')}>確認送達<ChevronRight size={17}/></button>
            </> : <button className="dx-main" onClick={()=>setAction('指派司機')}>指派司機<ArrowRight size={17}/></button>}
          </div>
          {notice && <div className="dx-toast" role="status"><CheckCircle2 size={16}/>{notice}</div>}
        </section>
      </div>
    </div>
    {action && <ActionDialog action={action} task={current} tasks={tasks} close={()=>setAction(undefined)} save={save}/>}
  </main>
}
