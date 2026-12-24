import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, Download, X } from 'lucide-react'
import { races, widths, runners, price, money, bibNo, type Entry, type Race } from './race'

export function Sun() {
  return <svg viewBox="0 0 80 44" fill="currentColor" aria-hidden>
    <path d="M7 26a34 34 0 0166 0zM1 29h78v5H1zm9 8h60v3H10zm10 5h40v2H20z"/>
  </svg>
}

function Bib({entry:e}: {entry:Entry}) {
  const bib=useRef<SVGSVGElement>(null)
  function download(){
    const source=new XMLSerializer().serializeToString(bib.current!)
    const url=URL.createObjectURL(new Blob([source],{type:'image/svg+xml;charset=utf-8'}))
    const link=document.createElement('a')
    link.href=url
    link.download='Daybreak-'+bibNo(e)+'.svg'
    link.click()
    window.setTimeout(()=>URL.revokeObjectURL(url),1500)
  }
  return <>
    <svg ref={bib} className="db-bib" role="img" aria-label={'示範號碼布 '+bibNo(e)} viewBox="0 0 510 328" fontFamily="Arial, sans-serif" fill="#061b22">
      <rect width="510" height="328" fill="#edff32"/>
      <path d="M0 68H510V268H0Z" fill="#fff"/>
      {[18,492].flatMap(x=>[18,310].map(y=><circle key={x+'-'+y} cx={x} cy={y} r="6" fill="white"/>))}
      <g textAnchor="middle" fontWeight="900">
        <text x="255" y="47" fontSize="34" fontStyle="italic" letterSpacing="-2">DAYBREAK</text>
        <text x="255" y="195" fontSize="158" letterSpacing="-7">{bibNo(e)}</text>
        <text x="255" y="241" fontSize="24">{runners[e.runner]}　／　{e.race.km} KM　／　{e.race.start}</text>
        <text x="255" y="306" fontSize="18">2027.03.14　台東海岸路跑　示範用</text>
      </g>
    </svg>
    <button className="db-link" onClick={download}><Download/>下載號碼布</button>
  </>
}

type Props = { race:Race; saved: Entry|null; commit:(entry:Entry|null)=>void; close:()=>void }
type Stage = 'form'|'check'|'ticket'|'cancel'

export default function Registration({race,saved,commit,close}:Props){
  const [draft,setDraft]=useState<Entry>(saved ?? {race,runner:0,size:'M',bus:false})
  const [stage,setStage]=useState<Stage>(saved?'ticket':'form')
  const [accepted,setAccepted]=useState(false)
  const [error,setError]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  useLayoutEffect(()=>{
    const node=dialog.current!
    node.showModal()
    return ()=>node.close()
  },[])
  useLayoutEffect(()=>{heading.current?.focus();dialog.current!.scrollTop=0},[stage])
  const title={form:saved?'變更報名':'選擇參賽資料',check:'確認參賽資料',ticket:'我的號碼布',cancel:'確定取消報名？'}[stage]
  const info=stage==='ticket' && saved ? saved : draft
  return <dialog ref={dialog} className="db-dialog" aria-label={title}
    onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.currentTarget===e.target)close()}}>
    <div className="db-form">
      <div className="db-form-head"><h2 tabIndex={-1} ref={heading}>{title}</h2><button onClick={close} aria-label="關閉報名視窗"><X/></button></div>
      {stage==='form' && <>
        <label>示範跑者
          <select value={draft.runner} onChange={e=>setDraft({...draft,runner:+e.target.value})}>
            {runners.map((r,i)=><option key={r} value={i}>{r}</option>)}
          </select>
        </label>
        <label>路跑組別
          <select value={draft.race.km} onChange={e=>setDraft({...draft,race:races.find(r=>r.km===+e.target.value)!})}>
            {races.map(r=><option key={r.km} value={r.km}>{r.km}K　{r.name}　{money(r.fee)}</option>)}
          </select>
        </label>
        <fieldset><legend>紀念衣尺寸　<small>胸寬 {widths[draft.size]} cm</small></legend>
          <div className="db-size">{(Object.keys(widths) as Entry['size'][]).map(s=><button key={s} aria-pressed={s===draft.size} onClick={()=>setDraft({...draft,size:s})}>{s}</button>)}</div>
        </fieldset>
        <label className="db-check"><input type="checkbox" checked={draft.bus} onChange={e=>setDraft({...draft,bus:e.target.checked})}/>台東車站往返接駁　＋NT$ 180</label>
      </>}
      {stage==='ticket' && <Bib entry={info}/>}
      {stage==='cancel' ? <>
        <p>取消後，{saved && bibNo(saved)} 號碼布將失效。這是模擬報名，不涉及任何款項。</p>
        <button className="db-action" onClick={()=>{commit(null);close()}}>確認取消報名</button>
        <button className="db-link" onClick={()=>setStage('ticket')}>保留名額</button>
      </> : <>
        {stage!=='form' && <dl className="db-checklist">
          <div><dt>跑者</dt><dd>{runners[info.runner]}　／　紀念衣 {info.size}</dd></div>
          <div><dt>組別</dt><dd>{info.race.name}　{info.race.km}K</dd></div>
          <div><dt>報到</dt><dd>03.14　{info.race.start} 起跑前 30 分鐘</dd></div>
          <div><dt>集合</dt><dd>台東・都蘭海堤廣場</dd></div>
          <div><dt>交通</dt><dd>{info.bus?'04:00 車站出發　＋NT$ 180':'自行前往'}</dd></div>
        </dl>}
        <div className="db-price">報名費合計 <strong>{money(price(info))}</strong></div>
        {stage==='form' && <button className="db-action" onClick={()=>{setStage('check');setAccepted(false);setError(false)}}>檢查報名資料 <ArrowRight/></button>}
        {stage==='check' && <>
          <label className="db-check"><input type="checkbox" checked={accepted} onChange={e=>{setAccepted(e.target.checked);setError(false)}}/>已核對資料並閱讀活動辦法</label>
          {error && <div role="alert">請先勾選確認資料與活動辦法。</div>}
          <button className="db-action" onClick={()=>{
            if(!accepted){setError(true);return}
            commit(draft);setStage('ticket')
          }}>{saved?'確認變更':'確認報名'} <ArrowRight/></button>
          <button className="db-link" onClick={()=>setStage('form')}>返回修改</button>
        </>}
        {stage==='ticket' && <div className="db-ticket-tools">
          <button onClick={()=>setStage('form')}>變更報名</button><button onClick={()=>setStage('cancel')}>取消報名</button>
        </div>}
        <small>示範用，僅使用內建跑者資料，不會扣款或實際報名。</small>
      </>}
    </div>
  </dialog>
}
