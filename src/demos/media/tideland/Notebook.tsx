import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Maximize2, Minimize2, Plus, X } from 'lucide-react'
import { bands, clock, specimens, tide, type Specimen } from './guide'

export type Mark = { animal: Specimen; hour: number }
type Reader = {
  marks: Mark[]
  toggle: (animal: Specimen) => void
  hour: number
  animal?: Specimen
  navigate: (animal?: Specimen) => void
  close: () => void
  clear: () => void
}

function Question({ animal }: { animal: Specimen }) {
  const [choice, setChoice] = useState<number | null>(null)
  return <div className="tl-question">
    <p>{animal.question}</p>
    <div>
      {animal.options.map((option, i) => <button key={i} onClick={()=>setChoice(i)} aria-pressed={choice === i}>{option}</button>)}
    </div>
    {choice !== null && <p role="status">{choice === animal.answer ? '答對了！' : '再想想。'}{animal.why}</p>}
  </div>
}

export default function Notebook({ marks, toggle, hour, animal, navigate, close, clear }: Reader) {
  const modal = useRef<HTMLDialogElement>(null)
  const [confirm, setConfirm] = useState(false)
  const [expanded, setExpanded] = useState(false)
  useEffect(() => {
    const el = modal.current!
    if (!el.showModal) {
      el.open = true
      return () => { el.open = false }
    }
    el.showModal()
    return () => el.close()
  }, [])
  useEffect(() => {
    modal.current!.scrollTop = 0
    setConfirm(false)
  }, [animal, expanded])
  const marked = marks.find(m => m.animal === animal)
  const index = animal ? specimens.indexOf(animal) : -1
  const move = (by: number) => navigate(specimens[(index + by + specimens.length) % specimens.length])
  return <dialog ref={modal} aria-label={animal ? animal.name+'觀察筆記' : '觀察清單'} className="tl-notebook"
    onCancel={event=>{event.preventDefault(); expanded ? setExpanded(false) : close()}}
    onClick={e=>{if(e.target === e.currentTarget) close()}}
    onKeyDown={e=>{
      if (!animal) return
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
    }}>
    <div className="tl-pages">
      <button className="tl-close" aria-label="關閉" onClick={close}><X size={21}/></button>
      {animal ? <article className={expanded ? 'tl-expanded' : ''}>
        <div className="tl-portrait">
          <button className="tl-enlarge" aria-label={expanded ? '回到觀察筆記' : '放大檢視全圖'}
            aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
            <img src={animal.photo} alt={animal.alt}/>
            <span>{expanded ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}</span>
          </button>
          {expanded && <p aria-live="polite">{animal.name}　<i>{animal.latin}</i></p>}
          <div>
            <button aria-label="上一種生物" onClick={()=>move(-1)}><ArrowLeft size={20}/></button>
            0{index+1}　/　0{specimens.length}
            <button aria-label="下一種生物" onClick={()=>move(1)}><ArrowRight size={20}/></button>
          </div>
        </div>
        <div className="tl-entry">
          <div className="tl-caption">{bands[animal.band].name}　/　{animal.group}</div>
          <h2 aria-live="polite">{animal.name}<i>{animal.latin}</i></h2>
          <h3>{animal.title}</h3>
          <p>{animal.story}</p>
          <p><b>辨認線索　</b>{animal.clue}</p>
          <Question key={index} animal={animal}/>
          <div className="tl-entry-actions">
            <button className="tl-primary" onClick={()=>toggle(animal)} aria-pressed={!!marked}>
              {marked ? <><Check size={18}/>{clock(marked.hour)} 已觀察</> : <><Plus size={18}/>記錄觀察 {clock(hour)}</>}
            </button>
            <button onClick={()=>navigate()}>觀察清單 <ArrowUpRight size={16}/></button>
          </div>
        </div>
      </article> : <section className="tl-log">
        <div className="tl-caption">FIELD NOTES</div>
        <h2>觀察清單 <span>{marks.length} / {specimens.length}</span></h2>
        <p>{marks.length === specimens.length ? '六種生物都找到了。離開岩岸前，也記得帶走自己的物品。' : '點選名稱閱讀筆記，勾選圓圈記下目前的模擬時間。'}</p>
        {specimens.map(s=>{
          const mark = marks.find(m=>m.animal === s)
          return <div className="tl-row" key={s.name}>
            <button onClick={()=>navigate(s)}><img src={s.photo} alt=""/>{s.name}</button>
            <span>{mark ? clock(mark.hour)+'　'+tide(mark.hour).phase : bands[s.band].name}</span>
            <button aria-label={s.name+'已觀察'} aria-pressed={!!mark} onClick={()=>toggle(s)}>
              <i>{mark && <Check size={17}/>}</i>
            </button>
          </div>
        })}
        <div className="tl-log-actions">
          {confirm ? <>
            <span>清除這次的記錄？</span>
            <button onClick={()=>setConfirm(false)}>保留</button>
            <button onClick={()=>{clear(); setConfirm(false)}}>確認清除</button>
          </> : <>
            <small>展示版，離開網頁後不保留記錄。</small>
            {!!marks.length && <button onClick={()=>setConfirm(true)}>清空清單</button>}
          </>}
        </div>
      </section>}
    </div>
  </dialog>
}
