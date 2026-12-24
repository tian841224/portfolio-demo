import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Minus, Plus, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type KeyboardEventHandler, type ReactNode, type Touch } from 'react'
import { no, numberOf, type Photo } from './photos'

type Dismiss = { close: () => void }
type ModalProps = Dismiss & { label:string; type: string; children: ReactNode; onKeyDown?:KeyboardEventHandler<HTMLDialogElement> }

function Modal({label, type, close, children, onKeyDown}: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const el = dialog.current!
    el.showModal()
    return ()=>el.close()
  },[])
  return <dialog ref={dialog} aria-label={label} className={'lm-'+type} onKeyDown={onKeyDown}
    onCancel={e=>{e.preventDefault(); close()}} onClick={e=>{if(e.target===e.currentTarget) close()}}>
    {children}
  </dialog>
}

type ViewerProps = Dismiss & {
  photos: Photo[]; index: number; go: (i:number)=>void; chosen:boolean; select:()=>void
}

export function Viewer({photos, index, go, chosen, select, close}: ViewerProps) {
  const photo = photos[index]
  const {project} = photo
  const [notes,setNotes] = useState(false)
  const touch = useRef<Touch | null>(null)
  function step(by:number) {
    go((index+by+photos.length)%photos.length)
  }
  return <Modal type="viewer" label="全螢幕作品" close={close} onKeyDown={e=>{
    if(e.key==='ArrowRight') step(1)
    if(e.key==='ArrowLeft') step(-1)
  }}>
    <div className="lm-head">
      <button aria-label="關閉作品" onClick={close}><X/> 關閉</button>
      <div>
        <button aria-label="上一張" onClick={()=>step(-1)}><ArrowLeft/></button>
        <span aria-live="polite">{no(index+1)} / {no(photos.length)}</span>
        <button aria-label="下一張" onClick={()=>step(1)}><ArrowRight/></button>
      </div>
      <button aria-pressed={chosen} onClick={select}>{chosen?<Check/>:<Plus/>}{chosen?'已選片':'加入選片夾'}</button>
    </div>
    <div className="lm-stage" data-notes={notes}>
      <div className="lm-slide"
        onTouchStart={e=>{touch.current=e.touches.length===1 ? e.touches[0] : null}}
        onTouchEnd={e=>{
          const start=touch.current
          touch.current=null
          if(!start) return
          const dx=e.changedTouches[0].clientX-start.clientX
          const dy=e.changedTouches[0].clientY-start.clientY
          if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.5) step(dx<0?1:-1)
        }}>
        <img key={photo.src} src={photo.src} alt={photo.alt} draggable={false}/>
      </div>
      {notes && <article key={photo.src}>
        <small>{photo.genre}　/　{project.city}　/　{project.year}</small>
        <h2>{project.name}</h2>
        <p>{project.brief}</p>
        <p>{photo.note}</p>
        <code>{photo.exposure}</code>
      </article>}
    </div>
    <div className="lm-foot">
      <h3 aria-live="polite">{photo.title} <i>{photo.en}</i></h3>
      <button aria-expanded={notes} onClick={()=>setNotes(!notes)}>拍攝筆記 {notes?<Minus/>:<Plus/>}</button>
    </div>
  </Modal>
}

type StudioProps = Dismiss & {
  panel:'profile'|'picks'; picks:Photo[]; showPicks:()=>void; remove:(p:Photo)=>void
  purpose:string; setPurpose:(v:string)=>void; message:string; setMessage:(v:string)=>void
  groups:Photo[][]; save:()=>void; restore:(photos:Photo[])=>void; forget:(photos:Photo[])=>void
}

function Groups({picks, groups, save, restore, forget}: StudioProps) {
  const current = groups.findIndex(g => g.length === picks.length && g.every((p,i)=>p===picks[i]))
  if (!groups.length && !picks.length) return null
  return <div className="lm-groups" aria-live="polite">
    {!!groups.length && <select aria-label="套用選片組" value={current} onChange={e=>restore(groups[Number(e.target.value)])}>
      <option disabled value="-1">套用已存選片組</option>
      {groups.map((group,i)=><option key={i} value={i}>第 {i+1} 組　{group.map(p=>p.title).join('、')}</option>)}
    </select>}
    {current===-1 && !!picks.length && <button onClick={save}>存為選片組 <Plus/></button>}
    {current!==-1 && <button onClick={()=>forget(groups[current])}>刪除這組 <X/></button>}
  </div>
}

export function Studio(props: StudioProps) {
  const {panel,picks,showPicks,remove,close,purpose,setPurpose,message,setMessage}=props
  const [preview,setPreview]=useState(false)
  const profile=panel==='profile'
  const label = profile?'關於林沐':preview?'委託預覽':'選片夾'
  const title=useRef<HTMLHeadingElement>(null)
  useLayoutEffect(()=>{title.current?.focus()},[label])
  return <Modal type="studio" label={label} close={close}>
    <div className="lm-inner">
      <div className="lm-heading"><h2 tabIndex={-1} ref={title}>{label}</h2><button aria-label="關閉側欄" onClick={close}><X/></button></div>
      {profile ? <>
        <p className="lm-bio">我是林沐，在台北拍照。清晨跟著泳隊下水，回到棚裡搭燈，等雨的日子就坐區間車去基隆。</p>
        <p>承接運動與服裝廣告、器物型錄、雜誌專題。可以先從作品裡挑幾張喜歡的照片，我們一起討論下一次拍攝。</p>
        <small>TAIPEI, TW　／　studio@linmu.example</small>
        <button className="lm-cta" onClick={showPicks}>委託拍攝 <ArrowUpRight/></button>
      </> : preview ? <>
        <small>TO　／　studio@linmu.example</small>
        <p className="lm-bio">林沐你好，想和你討論一組「{purpose}」的拍攝。</p>
        {message.trim() && <p className="lm-message">{message.trim()}</p>}
        {!!picks.length && <div>
          <p>參考選片（{picks.length}）</p>
          <ol>{picks.map(p=><li key={p.src}>{numberOf(p)}　{p.project.name}　／　{p.title}</li>)}</ol>
        </div>}
        <small role="status">這是委託內容預覽，沒有寄出郵件。</small>
        <button className="lm-cta" onClick={()=>setPreview(false)}>返回編輯 <ArrowLeft/></button>
      </> : <>
        {picks.length ? <ul>{picks.map(p=><li key={p.src}>
          <img src={p.src} alt=""/><span>{numberOf(p)}　{p.title}</span>
          <button onClick={()=>remove(p)} aria-label={'移除・'+p.title}><Minus/></button>
        </li>)}</ul> : <p>點選照片下的「＋」收集參考作品，也可以直接填寫委託需求。</p>}
        <Groups {...props}/>
        <label>拍攝用途
          <select value={purpose} onChange={e=>setPurpose(e.target.value)}>
            {['品牌形象','雜誌專題','服裝型錄','商品靜物','其他'].map(s=><option key={s}>{s}</option>)}
          </select>
        </label>
        <label>拍攝構想（選填）
          <textarea maxLength={300} value={message} onChange={e=>setMessage(e.target.value)} placeholder="例如，想在清晨的海邊拍一組跑者。"/>
        </label>
        <button className="lm-cta" onClick={()=>setPreview(true)}>預覽委託內容 <ArrowRight/></button>
        <small>示範用，請勿填寫個人資料。離開本作品後會清除選片組與草稿。</small>
      </>}
    </div>
  </Modal>
}
