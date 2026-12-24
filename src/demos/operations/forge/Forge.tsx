import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, ChevronDown, CircleCheck, Columns2, Download, LockKeyhole, Minus, MousePointer2, Plus, RotateCcw, TriangleAlert, Undo2, X, ZoomIn, ZoomOut } from 'lucide-react'
import { Drawing, Mark } from './Drawing'
import { type Order, check, changed, earliest, finish, frozen, late, line, machines, now, end, original, sheet, state, summarize, time, update } from './plan'
import Chart from './Chart'
import './forge.css'

type Revision = {work:Order[], change:string}
const date = '2027-04-12'

export default function Forge() {
  const [log,setLog]=useState<Revision[]>([])
  const [draft,setDraft]=useState(original[1])
  const [show,setShow]=useState(0)
  const [zoom,setZoom]=useState(false)
  const [compare,setCompare]=useState(false)
  const [message,setMessage]=useState('')
  const [open,setOpen]=useState(false)
  const panel=useRef<HTMLDivElement>(null)
  const work=log.at(-1)?.work??original
  const current=work.find(o=>o.id===draft.id)!
  const edited=changed(current,draft)
  const frozenJob=frozen(current)
  const error=frozenJob?'':check(work,draft)
  const next=earliest(work,draft)
  const summary=summarize(work)
  const forecast=edited&&!error?summarize(update(work,draft)):summary
  const diff=forecast.minutes-summarize(original).minutes
  const slot=next&&changed(next,draft)&&(next.start<draft.start||error)
  const savedMinutes=next?(draft.start-next.start)*15:0
  const after=time(finish(draft))
  const lateness=late(draft)

  function choose(o:Order) {
    setDraft(o); setMessage('')
  }
  function reveal(o:Order) {
    choose(o);setShow(n=>n+1)
  }
  function mobileOpen() {
    if (typeof window.matchMedia==='function' && window.matchMedia('(max-width: 980px)').matches) setOpen(true)
  }
  function place(o:Order) {
    const issue = check(work,o)
    if(issue){setMessage(issue);return}
    const saved=work.find(w=>w.id===o.id)!
    if(!changed(saved,o))return
    setLog(old=>[...old,{work:update(work,o),change:o.id}])
    reveal(o);setOpen(false)
    setMessage(o.id+' 已排入 '+machines[o.machine]+'　'+time(o.start)+' – '+time(finish(o)))
  }
  function clear() {
    choose(current)
  }
  function dismiss() {
    clear()
    setOpen(false)
  }
  function undo() {
    const latest=log.at(-1)
    if(!latest)return
    const prior=log.at(-2)?.work??original
    setLog(old=>old.slice(0,-1))
    reveal(prior.find(o=>o.id===latest.change)!)
    if(log.length===1)setCompare(false)
    setMessage('已復原 '+latest.change+' 的調整')
  }
  function reset(){
    setLog([]);setCompare(false);setZoom(false);setOpen(false);reveal(original[1]);setMessage('已回到早班起始排程')
  }
  function selectLate(){
    const delayed=summary.delayed
    if(!delayed.length)return
    const index=delayed.findIndex(o=>o.id===current.id)
    reveal(delayed[(index+1)%delayed.length]);mobileOpen()
  }
  function download(){
    const url=URL.createObjectURL(new Blob([sheet(work)],{type:'text/csv;charset=utf-8'}))
    const a=document.createElement('a')
    a.href=url;a.download='FORGE-'+date+'.csv';a.click()
    setTimeout(()=>URL.revokeObjectURL(url),5000)
    setMessage('派工表已匯出，共 '+work.length+' 筆工單')
  }
  useEffect(()=>{
    function keys(e:KeyboardEvent){
      if (e.key==='Escape'){setOpen(false);clear()}
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!e.shiftKey&&!(e.target instanceof HTMLInputElement)){
        e.preventDefault();if(edited)clear();else undo()
      }
    }
    window.addEventListener('keydown',keys)
    return ()=>window.removeEventListener('keydown',keys)
  })
  useEffect(()=>{
    if(!open)return
    const last=document.activeElement
    const overflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    panel.current?.querySelector('button')?.focus()
    const desktop=window.matchMedia('(min-width: 981px)')
    const onResize=()=>{if(desktop.matches)setOpen(false)}
    desktop.addEventListener('change',onResize)
    return ()=>{
      desktop.removeEventListener('change',onResize)
      document.body.style.overflow=overflow
      if(last instanceof HTMLElement)last.focus({preventScroll:true})
    }
  },[open])

  return <div className="forge">
    <header className="fg-head">
      <div className="fg-brand"><Mark/>FORGE<span>工序</span></div>
      <div className="fg-factory">龍井精密廠　/　加工一課</div>
      <div className="fg-actions">
        <small>模擬排程</small>
        <button onClick={reset} title="重設" aria-label="重設"><RotateCcw/><span>重設</span></button>
        <button onClick={download} title="匯出派工表" aria-label="匯出派工表" disabled={edited}><Download/><span>匯出派工表</span></button>
      </div>
    </header>

    <main>
      <section className="fg-board" aria-label="工單時序">
        <div className="fg-intro">
          <h1>生產排程</h1><span>2027.04.12　週一</span>
          <span className="fg-clock"><i/>{time(now)}</span>
        </div>
        <div className="fg-toolbar">
          <span className="fg-total">{machines.length} 台機台 <i/> {work.length} 張工單</span>
          {summary.delayed.length>0?<button className="fg-alert" onClick={selectLate}><TriangleAlert/>{summary.delayed.length} 張逾期 <ArrowUpRight/></button>:<span className="fg-good"><CircleCheck/>全數準時</span>}
          <div className="fg-tools">
            <button title="復原上一步" aria-label="復原上一步" disabled={!log.length&&!edited} onClick={edited?clear:undo}><Undo2/><span>復原</span></button>
            <button aria-pressed={compare} onClick={()=>setCompare(!compare)}><Columns2/>比較</button>
            <button title={zoom?'縮小時間軸':'放大時間軸'} aria-label={zoom?'縮小時間軸':'放大時間軸'} onClick={()=>setZoom(!zoom)}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>
          </div>
        </div>
        <Chart work={work} selected={current} draft={draft} compare={compare} zoom={zoom} show={show} choose={choose} place={place} clear={clear} mobileOpen={mobileOpen}/>
        {compare&&<div className="fg-change" role="status">
          <b>與起始排程比較{edited&&!error?' · 預覽':''}</b>
          <span>移動或延長 <strong>{forecast.shifts}</strong> 張</span>
          <span>逾期總計 <strong>{forecast.minutes}</strong> 分 <em>{diff>0?'+':''}{diff}</em></span>
          <span>機台負載 <strong>{forecast.load}%</strong></span>
        </div>}
        <div role="status" className="fg-feedback" data-status={!!message} data-warning={!!error}>
          {error?<><TriangleAlert size={17}/>{error}</>:message?<><Check size={17}/>{message}</>:<><MousePointer2 size={16}/><span>拖曳工單改派，或用方向鍵移動後按 Enter 套用。</span><span>點選工單調整機台、開工時間或工時。</span></>}
        </div>
        <button className="fg-mobile-detail" onClick={()=>setOpen(true)}>
          <span><b>{draft.id}</b>　{draft.name}</span>
          <span>{frozenJob?'工單內容':'調整排程'}<ArrowRight size={17}/></span>
        </button>
      </section>

      {open&&<div className="fg-scrim" onClick={dismiss} aria-hidden="true"/>}
      <div className="fg-paper" data-open={open} role={open?'dialog':'region'} aria-modal={open||undefined} aria-label={'工單 '+draft.id} ref={panel}
        onKeyDown={e=>{
          if(!open||e.key!=='Tab')return
          const buttons=[...panel.current!.querySelectorAll<HTMLElement>('button:enabled,select:enabled')]
          if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1)?.focus()}
          if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0]?.focus()}
        }}>
        <div className="fg-ticket">
          <div className="fg-number"><b>{draft.id}</b><span>{edited?'預覽中':state(current)}</span>
            <button className="fg-close" aria-label="關閉工單" onClick={dismiss}><X size={22}/></button>
          </div>
          <h2>{draft.name}<span>{draft.quantity} 件</span></h2>
          <Drawing shape={draft.part}/>
          <div className="fg-spec"><span>{draft.material}</span><span>交期 <b>{time(draft.due)}</b></span></div>
        </div>
        <div className="fg-edit">
          <div className="fg-params">
            <label>加工機台
              <span><select aria-label="加工機台" disabled={frozenJob} value={draft.machine} onChange={e=>reveal({...draft,machine:Number(e.target.value)})}>
                {machines.map((m,i)=><option key={m} value={i} disabled={line(i)!==line(current.machine)}>{m}</option>)}
              </select><ChevronDown size={16}/></span>
            </label>
            <label>開工時間
              <span><select aria-label="開工時間" disabled={frozenJob} value={draft.start} onChange={e=>reveal({...draft,start:Number(e.target.value)})}>
                {Array.from({length:end},(_,t)=><option key={t} value={t} disabled={t<now||t+draft.duration+draft.extra>end}>{time(t)}</option>)}
              </select><ChevronDown size={16}/></span>
            </label>
          </div>
          <div className="fg-labor">
            <span>預估工時 <b>{(draft.duration+draft.extra)/4} 小時</b></span>
            <div>
              <button aria-label="縮短 15 分鐘" disabled={frozenJob||!draft.extra} onClick={()=>choose({...draft,extra:draft.extra-1})}><Minus size={17}/></button>
              <button aria-label="延長 15 分鐘" disabled={frozenJob||draft.extra>=8} onClick={()=>choose({...draft,extra:draft.extra+1})}><Plus size={17}/></button>
            </div>
          </div>
          <div className="fg-finish" aria-live="polite">
            <div>完工 <b>{after}</b></div>
            {!error&&<strong data-late={!!lateness}>{lateness?<><TriangleAlert size={15}/>逾期 {lateness} 分鐘</>:<><CircleCheck size={15}/>準時</>}</strong>}
          </div>
          <div className="fg-decision">
            {error&&<p role="alert">{error}</p>}
            {frozenJob?<p><LockKeyhole size={15}/>已開工，時段鎖定</p>:
              <> {slot&&savedMinutes>0&&!error&&<p className="fg-time-gain">可提早 {savedMinutes} 分鐘完工</p>}
                {slot&&<button className="fg-suggest" onClick={()=>reveal(next!)}>
                  最早空檔　{machines[next!.machine]} · {time(next!.start)} <ArrowUpRight size={16}/>
                </button>}
                {!slot&&!error&&<p>{edited?'套用後可用「復原」回到上一步。':'用 ＋ 模擬延長加工，每次 15 分鐘。'}</p>}
                {error&&!next&&<p>本班無其他空檔，請縮短延長工時。</p>}
                {(!slot||edited)&&<div className="fg-apply">
                  {edited&&<button onClick={clear}>取消</button>}
                  <button disabled={!!error||!edited} onClick={()=>place(draft)}>套用排程 <ArrowRight size={18}/></button>
                </div>}
              </>}
          </div>
        </div>
      </div>
    </main>
  </div>
}
