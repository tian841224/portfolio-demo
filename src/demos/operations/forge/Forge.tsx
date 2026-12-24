import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { ChevronDown, RotateCcw, X } from 'lucide-react'
import { Prompt } from './Prompt'
import { Mark } from './Drawing'
import { execute, seed, validSnapshot } from './factory'
import { dayOf, stamp, views, type Action, type Factory, type ForgeProps, type View } from './model'
import { calendar } from './plan'
import Orders from './Orders'
import Planning from './Planning'
import Shop from './Shop'
import Quality from './Quality'
import Stock from './Stock'
import Machines from './Machines'
import Reports from './Reports'
import './forge.css'

const pages={
  orders:['訂單與工單',Orders],plan:['生產排程',Planning],shop:['現場報工',Shop],
  quality:['品質管理',Quality],stock:['庫存領用',Stock],machines:['機台維修',Machines],reports:['追溯報表',Reports],
} as const
export const sessionKey='forge.demo.factory.2'
function load(){
  try{
    const s:Factory=JSON.parse(sessionStorage.getItem(sessionKey)??'null')
    if(validSnapshot(s))return s
  }catch{/* Some browsers block session storage. */}
  return seed()
}
function store(state:Factory){
  try{sessionStorage.setItem(sessionKey,JSON.stringify(state));return true}
  catch{return false}
}

export default function Forge(){
  const [params,setParams]=useSearchParams()
  const location=useLocation()
  const [state,setState]=useState(load)
  const snapshot=useRef(state)
  const [confirm,setConfirm]=useState(false)
  const [reset,setReset]=useState(0)
  const [message,setMessage]=useState<{text:string,error:boolean}>()
  const view=views.find(key=>key===params.get('view'))??'orders'
  const order=state.work.find(o=>o.id===params.get('order'))??state.work.find(o=>o.id==='F-248')??state.work[0]
  const [title,Page]=pages[view]
  const day=dayOf(state)
  useEffect(()=>{
    document.documentElement.scrollTop=0
    setMessage(undefined)
  },[view])
  useEffect(()=>{
    if(!message)return
    const timer=setTimeout(()=>setMessage(undefined),message.error?7500:1950)
    return ()=>clearTimeout(timer)
  },[message])
  const traceOrder=view==='reports'&&params.get('trace')==='1'
  function go(next:View,requested?:string){
    const id=requested??order.id
    const tracing=next==='reports'&&!!requested
    if(next===view&&id===order.id&&tracing===traceOrder)return
    setParams({view:next,order:id,...(tracing?{trace:'1'}:{})},{state:location.state})
  }
  function apply(action:Action){
    try{
      const result=execute(snapshot.current,action)
      snapshot.current=result.state
      setState(result.state)
      const saved=store(result.state)
      setMessage({text:result.message+(saved?'':'。瀏覽器無法保留本次變更'),error:!saved})
      if(action.type==='sale')go('orders',result.id)
      return true
    }catch(error){
      setMessage({text:error instanceof Error?error.message:'無法完成操作',error:true})
      return false
    }
  }
  function resetAll(){
    const next=seed()
    snapshot.current=next
    setState(next)
    store(next)
    setConfirm(false)
    setReset(n=>n+1)
    setMessage({text:'已還原龍井廠早班資料',error:false})
    setParams({view:'orders',order:'F-248'},{state:location.state,replace:true})
  }
  const props:ForgeProps={state,order,go,apply,traceOrder}
  return <div className="forge">
    <header className="f-mast">
      <div className="f-name"><Mark/>FORGE <b>工序</b></div>
      <div className="f-shift">龍井精密廠<span> 生產管理　{calendar(day)}</span>　早班 <b>{day>0&&<em>{calendar(day).slice(5)}</em>}{stamp(state.clock)}</b></div>
      <label className="f-order-switch"><span>當前工單</span>
        <select value={order.id} onChange={e=>go(view,e.target.value)}>
          {state.work.map(o=><option value={o.id} key={o.id}>{o.id}　{o.name}・{state.jobs[o.id].status}</option>)}
        </select><ChevronDown size={14}/>
      </label>
      <small>展示版</small><button className="f-reset" onClick={()=>setConfirm(true)}><RotateCcw size={14}/>重設</button>
    </header>
    <nav className="f-nav" aria-label="工序工作區">
      {views.map(key=><button key={key} onClick={()=>go(key)} aria-current={view===key?'page':undefined}>
        {pages[key][0]}</button>)}
      <label><span>工作區</span>
        <select value={view} onChange={e=>go(e.target.value as View)}>
          {views.map(key=><option key={key} value={key}>{pages[key][0]}</option>)}
        </select><ChevronDown size={15}/>
      </label>
    </nav>
    <div className="f-area" aria-label={title} role="region" key={reset+'-'+day+'-'+traceOrder}><Page {...props}/></div>
    {message&&<div className={'f-message'+(message.error?' f-error':'')} role={message.error?'alert':'status'}>
      {message.text}<button aria-label="關閉訊息" onClick={()=>setMessage(undefined)}><X size={16}/></button>
    </div>}
    {confirm&&<Prompt title="還原展示資料" close={()=>setConfirm(false)}>
      <p>這會清除本分頁的訂單、排程、領料、報工、檢驗、交班及維修紀錄，並恢復早班範例。</p>
      <footer><button className="f-btn" onClick={()=>setConfirm(false)}>取消</button>
        <button className="f-primary" onClick={resetAll}>確認還原</button></footer>
    </Prompt>}
  </div>
}
