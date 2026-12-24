import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, CalendarPlus, Check, ChevronDown, Download, Plus, RotateCcw, Search, X } from 'lucide-react'
import { agenda, days, rooms, topics, calendar, choose, clock, conflicts, when, type Talk } from './agenda'
import { Sculpture } from './Sculpture'
import '@fontsource-variable/manrope/index.css'
import './core.css'

function Room({room}:{room:number}) {
  return <span className="cr-room"><i className={'cr-mark cr-room-'+room}/>{rooms[room]}</span>
}

function Modal({close,title,children}:{close:()=>void,title:string,children:ReactNode}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const dialog=ref.current!
    if(dialog.showModal) dialog.showModal()
    else dialog.setAttribute('open','')
    return ()=>dialog.close?.()
  },[])
  return <dialog ref={ref} className="cr-modal" aria-label={title} onCancel={close}
    onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div>
      <button type="button" className="cr-close" aria-label="關閉" onClick={close}><X size={22}/></button>
      {children}
    </div>
  </dialog>
}

function Session({talk,selected,details,toggle,grid}:{
  talk:Talk,selected:boolean,details:()=>void,toggle:()=>void,grid:boolean,
}) {
  return <article className={'cr-session'+(selected?' cr-selected':'')}
    data-period={talk.start<720?'am':'pm'} style={grid?{gridColumn:2+talk.room,gridRow:(1+(talk.start-570)/15)+' / span '+(talk.end-talk.start)/15}:undefined}>
    <button className="cr-open" onClick={details} aria-label={talk.title}>
      <span className="cr-timing"><time>{when(talk)}</time><Room room={talk.room}/></span>
      <span className="cr-desc">
        <strong>{talk.title}</strong>
        <span>{talk.speaker}<em>{talk.topic}</em></span>
      </span>
    </button>
    <button className="cr-plus" aria-pressed={selected} aria-label={(selected?'移除':'加入')+talk.title} onClick={toggle}>
      {selected?<Check size={18}/>:<Plus size={20}/>}
    </button>
  </article>
}

function Compare({talk}:{talk:Talk}) {
  return <div className="cr-compare">
    <div className="cr-timing"><time>{when(talk)}</time><Room room={talk.room}/></div>
    <b>{talk.title}</b>　{talk.speaker}
  </div>
}

function exportSchedule(talks:Talk[],reminder:boolean) {
  const blob=new Blob([calendar(talks,reminder)],{type:'text/calendar;charset=utf-8'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download='CORE-2027.ics'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}

type Panel = {type:'details'|'compare',talk:Talk} | {type:'export'}

export default function Core() {
  const [day,setDay]=useState(0)
  const [mine,setMine]=useState(false)
  const [chosen,setChosen]=useState<Talk[]>([])
  const [query,setQuery]=useState('')
  const [topic,setTopic]=useState('')
  const [panel,setPanel]=useState<Panel|null>(null)
  const [remind,setRemind]=useState(false)
  const [message,setMessage]=useState('')
  const nav=useRef<HTMLDivElement>(null)
  const search=query.trim().toLowerCase()
  const filtered=!!(topic || search)
  const grid=!mine && !filtered
  const matches=mine?chosen:agenda.filter(t=>
    (!topic||t.topic===topic) && (!search||(t.speaker+' '+t.title+' '+t.role).toLowerCase().includes(search))
  )
  const close=()=>setPanel(null)
  const clear=()=>{setQuery('');setTopic('')}
  const start=(select:number)=>{
    setMine(select<0)
    if(select>=0) setDay(select)
    clear()
    setMessage('')
    if(nav.current && nav.current.getBoundingClientRect().top<=39) nav.current.parentElement?.scrollIntoView?.()
  }
  const change=(talk:Talk)=>{
    if(chosen.includes(talk)) {
      setChosen(chosen.filter(t=>t!==talk))
      setMessage('已移除「'+talk.title+'」')
    } else if(conflicts(chosen,talk).length && panel?.type!=='compare') {
      setMessage('')
      setPanel({type:'compare',talk})
      return
    } else {
      setChosen(choose(chosen,talk))
      setMessage('已加入「'+talk.title+'」')
    }
    close()
  }
  useEffect(()=>{
    if(!message) return
    const timer=setTimeout(()=>setMessage(''),3200)
    return ()=>clearTimeout(timer)
  },[message])

  const show=(talk:Talk)=><Session key={talk.id} grid={grid} talk={talk} selected={chosen.includes(talk)}
    details={()=>setPanel({type:'details',talk})} toggle={()=>change(talk)}/>
  const compare=panel?.type==='compare'?panel.talk:null
  const overlaps=compare?conflicts(chosen,compare):[]
  const detail=panel?.type==='details'?panel.talk:null

  return <main className="cr-app">
    <header className="cr-hero">
      <div className="cr-frame">
        <div className="cr-brand">
          <svg viewBox="-20 -20 40 40" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden>
            {[0,45,90,135].map(r=><ellipse rx="18" ry="7" key={r} transform={'rotate('+r+')'}/>)}
          </svg>
          <b>核聚</b><span>開發者與設計師年會</span><small>展示版</small>
        </div>
        <h1>CORE<sup>’27</sup></h1>
        <div className="cr-venue"><strong>2027.10.16 — 17</strong><span>台北　UTC+8</span></div>
        <Sculpture/>
        <button className="cr-reset" aria-label="重設展示" onClick={()=>{
          start(0);setChosen([]);setRemind(false);setMessage('已重設展示')
        }}><RotateCcw size={16}/><span>重設</span></button>
      </div>
    </header>

    <section className="cr-frame cr-program" aria-label="年會議程">
      <div className="cr-nav" ref={nav}>
        {days.map((d,i)=><button key={d} aria-pressed={grid&&day===i} onClick={()=>start(i)}>
          {d.slice(0,5)}<span>週{d.slice(-1)}</span>
        </button>)}
        <button className="cr-personal" aria-pressed={mine} onClick={()=>start(-1)}>
          我的議程 <b>{chosen.length}</b>
        </button>
        <button className="cr-export" aria-label="匯出行事曆" onClick={()=>setPanel({type:'export'})}>
          <Download size={18}/><span>匯出行事曆</span>
        </button>
      </div>

      {!mine && <div className="cr-tools">
        <label className="cr-search">
          <Search size={18}/>
          <input type="search" aria-label="搜尋講者或議題" placeholder="搜尋講者或議題" value={query} onChange={e=>setQuery(e.target.value)}/>
        </label>
        <label className="cr-filter">
          <select value={topic} aria-label="主題" onChange={e=>setTopic(e.target.value)}>
            <option value="">全部主題</option>
            {topics.map(t=><option key={t}>{t}</option>)}
          </select>
          <ChevronDown size={15}/>
        </label>
        {filtered?<div className="cr-results">兩日共 {matches.length} 場<button onClick={clear}>清除篩選</button></div>
          :<span className="cr-hint">點選 <Plus size={16}/> 加入我的議程</span>}
      </div>}
      {grid?<div className="cr-grid">
        <div className="cr-rooms">
          <span>時間</span>{rooms.map((r,i)=><Room key={r} room={i}/>)}
        </div>
        <div className="cr-tracks">
          {[570,600,630,660,690,720,780,810,840,870,900,930].map(m=>
            <span key={m} className="cr-tick" style={{gridRowStart:1+(m-570)/15}}>{clock(m)}</span>
          )}
          <div className="cr-break">12:00 — 13:00　午間休息</div>
          {matches.filter(t=>t.day===day).map(show)}
        </div>
      </div>:days.map((d,i)=>{
        const talks=matches.filter(t=>t.day===i)
        return talks.length?<section key={d} className="cr-list">
          <h2>{d.replace(' ',' 週')} <span>{talks.length} 場</span></h2>
          {talks.map(show)}
        </section>:null
      })}
      {!matches.length && <div className="cr-empty">
        {mine?<CalendarPlus size={36}/>:<Search size={36}/>}
        <h2>{mine?'還沒加入議程':'找不到符合的場次'}</h2>
        <p>{mine?'從兩天的議程挑選想聽的場次，時間重疊時會提醒你。':'試試其他講者、議題或主題。'}</p>
        <button onClick={()=>start(day)}>{mine?'瀏覽完整議程':'返回完整議程'} <ArrowUpRight size={17}/></button>
      </div>}
    </section>
    <footer className="cr-frame"><strong>CORE ’27</strong>展示版，議程僅保留於本次瀏覽。</footer>
    <div role="status" className="cr-toast">{message}</div>
    {detail && <Modal title="場次介紹" close={close}>
      <div className="cr-eyebrow">{days[detail.day].replace(' ',' 週')}　{when(detail)}</div>
      <h2>{detail.title}</h2>
      <div className="cr-details"><Room room={detail.room}/>{detail.topic}　{detail.end-detail.start} 分鐘</div>
      <p>{detail.description}</p>
      <button className="cr-speaker" onClick={()=>{
        start(detail.day);setQuery(detail.speaker);close()
      }}>{detail.speaker}<span>{detail.role}</span><ArrowUpRight size={17}/></button>
      <div className="cr-actions">
        <button className="cr-primary" onClick={()=>change(detail)}>
          {chosen.includes(detail)?'從我的議程移除':'加入我的議程'}
        </button>
      </div>
    </Modal>}
    {compare && <Modal title="議程時間重疊" close={close}>
      <div className="cr-eyebrow">{days[compare.day].replace(' ',' 週')}　議程調整</div>
      <h2>時間重疊了</h2>
      <h3>即將加入</h3>
      <Compare talk={compare}/>
      <h3>將取代以下 {overlaps.length} 場</h3>
      {overlaps.map(t=><Compare talk={t} key={t.id}/>)}
      <div className="cr-actions">
        <button onClick={close}>保留原議程</button>
        <button className="cr-primary" onClick={()=>change(compare)}>確認取代</button>
      </div>
    </Modal>}
    {panel?.type==='export' && <Modal title="匯出行事曆" close={close}>
      <div className="cr-eyebrow">CORE ’27　台北時間</div>
      <h2>匯出行事曆</h2>
      {chosen.length?<><p>我的議程共 {chosen.length} 場，可匯入支援 .ics 的行事曆。匯入後的活動需自行管理。</p>
        <label className="cr-reminder"><input type="checkbox" checked={remind} onChange={e=>setRemind(e.target.checked)}/>每場開始前 15 分鐘提醒</label>
        <div className="cr-actions">
          <button className="cr-primary" onClick={()=>{
            exportSchedule(chosen,remind);setMessage('已建立 CORE-2027.ics');close()
          }}><Download size={17}/>下載 .ics</button>
        </div></>:<>
        <p>請先在議程中加入想聽的場次，再下載個人行事曆。</p>
        <div className="cr-actions">
          <button className="cr-primary" onClick={()=>{start(day);close()}}>瀏覽完整議程</button>
        </div>
      </>}
    </Modal>}
  </main>
}
