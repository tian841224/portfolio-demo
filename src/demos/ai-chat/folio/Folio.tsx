import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowUp, ArrowUpRight, Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight, Download,
  FileText, FolderOpen, ListChecks, MessageSquareText, Minus, Plus, RotateCcw, X,
} from 'lucide-react'
import { Document } from './Document.tsx'
import { answer, comparisonCsv, excerpt, money, pageOf, prompts, quotes, topic, topics, total,
  type Citation, type Quote, type Scope, type Topic } from './quotes.ts'
import './folio.css'

type Panel = 'reader' | 'questions' | 'compare'
const tabs = [
  ['reader','閱讀文件',FileText], ['questions','文件問答',MessageSquareText], ['compare','比較報價',ListChecks],
] as const
const initial = {question:prompts[0],scope:'all' as Scope}
const singlePrompts = ['含稅總價是多少？','交期多久？', ...prompts.slice(2)]
const checklist = ['確認品項與數量符合圖稿', '確認含稅金額及訂金', '確認進場日期與驗收期限', '確認保固與追加費用']

function Mark() {
  return <svg aria-hidden="true" width="25" height="28" viewBox="0 0 25 28" fill="currentColor">
    <path d="M2 4 23 0v7L2 11ZM2 13l17-3v6L2 19ZM2 21l9-1.6V26L2 28Z"/>
  </svg>
}

function Reader({quote, change, page, turn, highlight, unmark, revision}:{
  quote:Quote, change:(quote:Quote)=>void, page:number, turn:(page:number)=>void, highlight?:Topic, unmark:()=>void, revision:number
}) {
  const [zoom,setZoom]=useState(100)
  const lastView=useRef<string>('')
  const viewport=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const pane=viewport.current!
    const target=pane.querySelector<HTMLElement>('.fl-marked')
    const view=quote.id+'-'+page+'-'+zoom+'-'+revision
    if (target) {
      const box=target.getBoundingClientRect(), reader=pane.getBoundingClientRect()
      pane.scrollTop+=box.top-reader.top-(reader.height-box.height)/2
      pane.scrollLeft+=box.left-reader.left-(reader.width-box.width)/2
    } else if (lastView.current!==view) {
      pane.scrollTop=0
      pane.scrollLeft=0
    }
    lastView.current=view
  },[quote,page,highlight,revision,zoom])
  return <section className="fl-reader" aria-label="報價文件">
    <div className="fl-toolbar">
      <label><FileText size={16}/>
        <select aria-label="閱讀文件來源" value={quote.id} onChange={e=>change(quotes.find(q=>q.id===e.target.value)!)}>
          {quotes.map(q=><option key={q.id} value={q.id}>{q.id}　{q.name}</option>)}
        </select><ChevronDown size={15}/>
      </label>
      <div>
        <button aria-label="上一頁" onClick={()=>turn(page-1)} disabled={page===1}><ChevronLeft size={17}/></button>
        <span>{page} / 2</span>
        <button aria-label="下一頁" onClick={()=>turn(page+1)} disabled={page===2}><ChevronRight size={17}/></button>
      </div>
      <div>
        <button aria-label="縮小文件" onClick={()=>setZoom(zoom-25)} disabled={zoom<=75}><Minus size={15}/></button>
        <button aria-label="重設文件大小" onClick={()=>setZoom(100)}>{zoom}%</button>
        <button aria-label="放大文件" onClick={()=>setZoom(zoom+25)} disabled={zoom>=200}><Plus size={15}/></button>
      </div>
    </div>
    <div ref={viewport} className="fl-paper-space" tabIndex={0} aria-label="文件閱讀區">
      <Document quote={quote} page={page} highlight={highlight} zoom={zoom} unmark={unmark}/>
    </div>
  </section>
}

function Reference({cite, jump, current}: {cite:Citation,jump:(ref:Citation)=>void,current:boolean}) {
  const {quote,key}=cite
  return <button className="fl-cite" aria-pressed={current} aria-label={'查看'+quote.name+'第 '+pageOf(key)+' 頁'+topic[key]}
    onClick={()=>jump(cite)}>
    <Bookmark size={13} fill={current?'currentColor':'none'}/>{quote.id} · 第 {pageOf(key)} 頁 <ArrowUpRight size={13}/>
  </button>
}

export default function Folio() {
  const [panel,setPanel]=useState<Panel>('questions')
  const [quote,setQuote]=useState(quotes[0])
  const [page,setPage]=useState(1)
  const [highlight,setHighlight]=useState<Topic>()
  const [revision,setRevision]=useState(0)
  const [scope,setScope]=useState<Scope>('all')
  const [question,setQuestion]=useState('')
  const [messages,setMessages]=useState([initial])
  const [listOpen,setListOpen]=useState(false)
  const [checked,setChecked]=useState<string[]>([])
  const [exported,setExported]=useState(false)
  const [resetCount,setResetCount]=useState(0)
  const [previous,setPrevious]=useState<'questions'|'compare'>('questions')
  const log=useRef<HTMLDivElement>(null)
  const input=useRef<HTMLInputElement>(null)

  function read(q:Quote, page:number, key?:Topic) {
    setQuote(q)
    setPage(page)
    setHighlight(key)
    setRevision(v=>v+1)
  }
  function jump(cite:Citation) {
    read(cite.quote,pageOf(cite.key),cite.key)
    if (window.matchMedia?.('(max-width: 850px)').matches) {
      setPrevious(panel==='compare'?'compare':'questions')
      setPanel('reader')
    }
  }
  function reset() {
    setPanel('questions')
    setPrevious('questions')
    read(quotes[0],1)
    setScope('all')
    setQuestion('')
    setMessages([initial])
    setListOpen(false)
    setChecked([])
    setExported(false)
    setResetCount(c=>c+1)
  }
  function submit(text:string) {
    const query=text.trim()
    if (!query) return
    setMessages(history=>[...history,{question:query,scope}])
    setQuestion('')
    setListOpen(false)
    const cite=answer(query,scope).refs[0]
    if (cite) read(cite.quote,pageOf(cite.key),cite.key)
    else setHighlight(undefined)
  }
  function handleSubmit(e:FormEvent) {
    e.preventDefault()
    submit(question)
  }
  useEffect(()=>{
    const node=log.current
    if (node?.lastElementChild) node.scrollTop=(node.lastElementChild as HTMLElement).offsetTop
  },[messages])
  function download() {
    const file=URL.createObjectURL(new Blob([comparisonCsv()],{type:'text/csv;charset=utf-8'}))
    const link=document.createElement('a')
    link.download='海線建築季-報價比較.csv'
    link.href=file
    link.click()
    window.setTimeout(()=>URL.revokeObjectURL(file),1000)
    setExported(true)
  }
  const suggestions=scope==='all'?prompts:singlePrompts
  const reference=(cite:Citation)=>
    <Reference cite={cite} jump={jump} current={quote===cite.quote && highlight===cite.key}/>

  return <main className="fl-app" data-panel={panel}>
    <header className="fl-header">
      <h1><Mark/> Folio <span>逐頁</span></h1>
      <div><FolderOpen size={16}/>海線建築季 <span>/</span> 導視採購</div>
      <small>展示版</small>
      <button onClick={reset} aria-label="重設展示"><RotateCcw size={15}/><span>重設</span></button>
    </header>
    <nav className="fl-tabs" aria-label="工作區">
      {tabs.map(([key,label,Icon])=>
        <button key={key} aria-pressed={key===panel} onClick={()=>{
          setPanel(key)
          setListOpen(false)
          if(key==='reader') setRevision(r=>r+1)
        }}><Icon size={16}/>{label}</button>)}
    </nav>
    <Reader key={resetCount} quote={quote} change={q=>read(q,1)} page={page} turn={next=>read(quote,next)}
      highlight={highlight} unmark={()=>setHighlight(undefined)} revision={revision}/>
    <section className="fl-chat" aria-label="文件問答">
      <div ref={log} className="fl-history" role="log" aria-label="問答紀錄">
        {messages.map((message,i)=>{
          const {title,refs}=answer(message.question,message.scope)
          return <article className="fl-exchange" key={i}>
            <div className="fl-prompt">{message.scope!=='all' && <small>{quotes.find(q=>q.id===message.scope)?.name}　</small>}{message.question}</div>
            <div className="fl-response">
              <div><Mark/><b>逐頁</b><small>本機模擬</small>
                <button aria-label="編輯原問題" title="編輯原問題" onClick={()=>{
                  setQuestion(message.question)
                  setScope(message.scope)
                  setListOpen(false)
                  input.current?.focus()
                }}><RotateCcw size={14}/></button>
              </div>
              <h2>{title}</h2>
              {refs.map(cite=>
                <div className="fl-source" key={cite.key+cite.quote.id}>
                  <div><h3>{cite.quote.name}</h3>{reference(cite)}</div>
                  <p>{excerpt(cite.quote,cite.key)}</p>
                </div>
              )}
              {!i && <button className="fl-open-compare" onClick={()=>setPanel('compare')}>比較全部條款 <ArrowUpRight size={15}/></button>}
            </div>
          </article>
        })}
      </div>
      <form className="fl-composer" onSubmit={handleSubmit} onKeyDown={e=>{if(e.key==='Escape') setListOpen(false)}}>
        <div className="fl-quick">
          <button type="button" aria-expanded={listOpen} onClick={()=>setListOpen(!listOpen)}>常見問題 <ChevronDown size={14}/></button>
          {['交期','訂金','保固'].map((label,i)=>
            <button type="button" key={label} onClick={()=>submit(suggestions[i+1])}>{label}</button>
          )}
        </div>
        {listOpen && <div className="fl-questions">
          <header>常見問題<button type="button" aria-label="關閉常見問題" onClick={()=>setListOpen(false)}><X size={15}/></button></header>
          {suggestions.map(p=><button type="button" key={p} onClick={()=>submit(p)}>{p}<ArrowUpRight size={14}/></button>)}
        </div>}
        <div className="fl-write">
          <input ref={input} aria-label="輸入文件問題" value={question} maxLength={150} placeholder="詢問報價、時程或合約條款…"
            onChange={e=>setQuestion(e.target.value)} onFocus={()=>setListOpen(false)}/>
          <div>
            <label><FileText size={15}/><select aria-label="提問範圍" value={scope} onChange={e=>setScope(e.target.value as Scope)}>
              <option value="all">兩份報價</option>
              {quotes.map(q=><option value={q.id} key={q.id}>{q.name}</option>)}
            </select><ChevronDown size={14}/></label>
            <button disabled={!question.trim()} aria-label="送出問題"><ArrowUp size={19}/></button>
          </div>
        </div>
        <small>依範例文件和關鍵字回答，請點頁碼核對原文。</small>
      </form>
    </section>
    <section className="fl-comparison" aria-label="比較報價">
      <header>
        <h2>報價比較</h2>
        <button onClick={download}>{exported?<Check size={16}/>:<Download size={16}/>}匯出 CSV</button>
      </header>
      {topics.map(key=><section key={key}>
        <h3>{topic[key]}</h3>
        {quotes.map(q=>
          <div key={q.id}>
            <div><b>{q.name}</b>{reference({quote:q,key})}</div>
            <p>{key==='total'?money(total(q)):excerpt(q,key)}</p>
          </div>
        )}
      </section>)}
      <fieldset>
        <legend>簽約前核對　{checked.length} / {checklist.length}</legend>
        {checklist.map(item=>
          <label key={item}>
            <input type="checkbox" checked={checked.includes(item)} onChange={e=>setChecked(e.target.checked?[...checked,item]:checked.filter(c=>c!==item))}/>
            {item}
          </label>)}
      </fieldset>
    </section>
    {panel==='reader' && <button className="fl-back" onClick={()=>setPanel(previous)}>
      <ChevronLeft size={16}/>返回{previous==='questions'?'文件問答':'比較報價'}
    </button>}
  </main>
}
