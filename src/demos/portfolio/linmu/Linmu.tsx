import { useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Columns2, Grid2X2, Plus } from 'lucide-react'
import { filters, no, numberOf, photos, type Photo } from './photos'
import { Viewer, Studio } from './Panels'
import './linmu.css'

function Signature() {
  return <h1 aria-label="林沐 LIN MU 攝影">
    <svg aria-hidden="true" viewBox="0 0 287 60" fill="currentColor">
      <path d="M0 1h15v45h27v13H0zm45 0h15v58H45zm20 0h15l22 33V1h14v58h-14L79 25v34H65zm68 0h20l12 35 12-35h20v58h-14V22l-13 37h-10l-13-37v37h-14zm69 0h15v34q0 12 11 12t11-12V1h15v34q0 25-26 25t-26-25z"/>
      <g fill="#f33e19">{Array.from({length:6},(_,i)=><rect key={i} x="271" y="0" width="4" height="28" transform={`rotate(${30*i} 273 14)`}/>)}</g>
    </svg>
    <span>林沐攝影<small>Photography</small></span>
  </h1>
}

function Print({ photo, open, selected, pick }: { photo: Photo; open: () => void; selected: boolean; pick: () => void }) {
  return <figure className={photo.upright ? 'lm-portrait' : undefined}>
    <button className="lm-picture" aria-label={'放大觀看・' + photo.title} onClick={open}>
      <img src={photo.src} alt={photo.alt} loading={photos.indexOf(photo)<2 ? 'eager' : 'lazy'} />
      {selected && <span className="lm-tick"><Check size={22}/></span>}
    </button>
    <figcaption>
      <button className="lm-label" onClick={open} aria-label={'查看作品・' + photo.title}>
        <span>{numberOf(photo)}</span>{photo.title}<i>{photo.en}</i>
      </button>
      <button className="lm-select" aria-pressed={selected} onClick={pick} aria-label={(selected ? '移出選片夾・' : '加入選片夾・') + photo.title}>
        {selected ? <Check/> : <Plus/>}
      </button>
    </figcaption>
  </figure>
}

export default function Linmu() {
  const [filter, setFilter] = useState<typeof filters[number]>('全部')
  const [sheet, setSheet] = useState(false)
  const [index, setIndex] = useState<number | null>(null)
  const [panel, setPanel] = useState<'profile' | 'picks' | null>(null)
  const [picks, setPicks] = useState<Photo[]>([])
  const [groups, setGroups] = useState<Photo[][]>([])
  const [purpose, setPurpose] = useState('品牌形象')
  const [message, setMessage] = useState('')
  const gallery = photos.filter(p => filter === '全部' || filter === p.genre)
  const toggle = (item: Photo) => setPicks(prev => prev.includes(item) ? prev.filter(p => p!==item) : [...prev, item])
  const print = (p: Photo) => <Print key={p.src} photo={p} selected={picks.includes(p)} open={()=>setIndex(gallery.indexOf(p))} pick={()=>toggle(p)}/>
  return <main className="linmu">
    <header className="lm-header">
      <Signature/>
      <nav aria-label="攝影師">
        <button onClick={()=>setPanel('profile')}>關於林沐<ArrowUpRight/></button>
        <button onClick={()=>setPanel('picks')}>選片夾 <b aria-live="polite">{no(picks.length)}</b></button>
      </nav>
    </header>
    <div className="lm-tools">
      <div role="group" aria-label="作品分類" className="lm-filters">
        {filters.map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}<sup aria-hidden>{f==='全部' ? photos.length : photos.filter(p=>p.genre===f).length}</sup></button>)}
      </div>
      <div role="group" aria-label="瀏覽方式" className="lm-switch">
        <button aria-label="展開頁" aria-pressed={!sheet} onClick={()=>setSheet(false)}><Columns2/> <span>展開頁</span></button>
        <button aria-label="接觸印樣" aria-pressed={sheet} onClick={()=>setSheet(true)}><Grid2X2/> <span>接觸印樣</span></button>
      </div>
    </div>
    <section key={filter+sheet} aria-label={filter+'作品'} className={sheet?'lm-sheet':'lm-book'}>
      {sheet ? gallery.map(print) : gallery.map((photo,i)=>{
        if (i%2) return null
        const other=gallery[i+1]
        const layout = !other || other.upright===photo.upright ? 'even' : photo.upright ? 'left' : 'right'
        return <div key={photo.src} className={'lm-pair lm-'+layout}>{gallery.slice(i,i+2).map(print)}</div>
      })}
    </section>
    <footer>
      <button onClick={()=>setPanel('picks')}>委託拍攝 <ArrowUpRight/></button>
      <small>© LIN MU　／　示範作品</small>
      <button aria-label="回到頁首" onClick={()=>window.scrollTo({top:0})}><ArrowUp/></button>
    </footer>
    {index!==null && <Viewer photos={gallery} index={index} go={setIndex} chosen={picks.includes(gallery[index])} select={()=>toggle(gallery[index])} close={()=>setIndex(null)}/>}
    {panel && <Studio panel={panel} showPicks={()=>setPanel('picks')} picks={picks} remove={toggle} close={()=>setPanel(null)}
      groups={groups} save={()=>setGroups([...groups,picks])} restore={setPicks} forget={group=>setGroups(groups.filter(g=>g!==group))}
      purpose={purpose} setPurpose={setPurpose} message={message} setMessage={setMessage}/>}
  </main>
}
