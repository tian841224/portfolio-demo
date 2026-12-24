import { useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, NotebookPen, Waves } from 'lucide-react'
import coast from './coast.webp'
import TideChart from './TideChart'
import Notebook, { type Mark } from './Notebook'
import { bands, specimens, tide, type Specimen } from './guide'
import './tideland.css'

function Seal() {
  return <svg className="tl-seal" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="32" cy="32" r="29"/>
    <path d="M3 33Q14 40 31 30T61 31 M5 40Q14 46 32 36T60 38 M9 48Q17 51 33 42T58 44 M16 56Q21 57 34 48T54 51 M25 60Q29 60 36 54T49 55"/>
    <path d="M9 27Q17 31 28 25M16 22Q21 23 25 20M36 22a9 9 0 1 1 16 1"/>
  </svg>
}

function scrollTo(id: string) {
  document.getElementById('tl-'+id)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant':'smooth'})
}

export default function Tideland() {
  const [hour, setHour] = useState(10)
  const [zone, setZone] = useState(1)
  const [filter, setFilter] = useState(-1)
  const [book, setBook] = useState<Specimen | 'list' | null>(null)
  const [marks, setMarks] = useState<Mark[]>([])
  const { exposed } = tide(hour)
  function changeTime(value: number) {
    setHour(value)
    setZone(Math.max(0, tide(value).exposed - 1))
  }
  function toggle(animal: Specimen) {
    setMarks(prev => prev.some(m => m.animal === animal)
      ? prev.filter(m => m.animal !== animal) : [...prev, { animal, hour }])
  }
  return <main className="tl" id="tl-shore">
    <header>
      <div className="tl-name"><Seal/>潮間<span>TIDELAND</span></div>
      <nav aria-label="自然誌導覽">
        <button onClick={()=>scrollTo('guide')}>生物圖鑑</button>
        <button onClick={()=>setBook('list')}><NotebookPen size={17}/>觀察清單 <span>{marks.length}</span></button>
      </nav>
    </header>
    <section className="tl-issue" aria-label="岩岸分帶導覽">
      <div className="tl-landscape">
        <img src={coast} alt="東北角岩岸示意，浪花拍在平坦的海蝕平台，近岸有砂岩和潮池"/>
        <div className="tl-cover">
          <div>東北角岩岸 <span>FIELD JOURNAL　01</span></div>
          <h1>退潮以後</h1>
        </div>
        <div role="group" aria-label="選擇潮間帶">
          {bands.map((band, i)=><button key={i} aria-pressed={zone === i} onClick={()=>setZone(i)}>
            <i aria-hidden="true"/>{band.name}
          </button>)}
        </div>
      </div>
      <aside>
        <TideChart hour={hour} change={changeTime}/>
        <div className="tl-zone" aria-live="polite">
          <div className="tl-line">
            <h2><span>0{zone+1}</span>{bands[zone].name}</h2>
            <small><Waves size={18}/>{exposed > zone ? '岩面露出' : '海水覆蓋'}</small>
          </div>
          <p>{bands[zone].detail}</p>
        </div>
        <div className="tl-find">
          {specimens.filter(s=>s.band === zone).map(s=>
            <button key={s.name} onClick={()=>setBook(s)}>
              <img src={s.photo} alt=""/>{s.name}<ArrowUpRight size={15}/>
            </button>
          )}
        </div>
        <small className="tl-notice">分帶與潮位為教學示意，請勿作為下海依據。</small>
      </aside>
    </section>
    <section className="tl-guide" id="tl-guide">
      <div className="tl-heading">
        <h2>岩岸圖鑑 <span>Field Guide</span></h2>
        <div role="group" aria-label="依潮間帶篩選">
          {['全部',...bands.map(b=>b.name)].map((label,i)=>
            <button key={label} onClick={()=>setFilter(i-1)} aria-pressed={filter === i-1}>{label}</button>
          )}
        </div>
      </div>
      <div className="tl-plates">
        {specimens.map((item,i)=> {
          if (filter >= 0 && filter !== item.band) return null
          const marked = marks.some(m=>m.animal === item)
          const id = 'tl-plate-'+i
          return <button key={item.name} onClick={()=>setBook(item)}
            aria-labelledby={(marked ? id+'-marked ' : '')+id+'-name '+id+'-legend'}
            aria-describedby={id+'-photo'}>
            <span className="tl-image"><img id={id+'-photo'} src={item.photo} alt={item.alt} loading="lazy"/>
              {marked && <span id={id+'-marked'}><Check size={15}/> 已觀察</span>}
            </span>
            <span className="tl-label" id={id+'-name'}><span>0{i+1}</span> {item.name}<ArrowUpRight size={18}/></span>
            <span className="tl-legend" id={id+'-legend'}><i>{item.latin}</i> {bands[item.band].name}</span>
          </button>
        })}
      </div>
    </section>
    <footer>
      <Seal/>
      <div>
        <h2>留在岸上，也能觀察海。</h2>
        <p>行前查詢官方潮汐與海象，留意長浪。別翻動石塊、踩踏藻床或帶走生物。</p>
      </div>
      <button onClick={()=>scrollTo('shore')}>回到岩岸 <ArrowUp size={16}/></button>
      <small>潮間 TIDELAND　／　展示版　・　圖像為生成示意，辨識物種請參閱專業圖鑑。</small>
    </footer>
    {book && <Notebook animal={book === 'list' ? undefined:book} navigate={s=>setBook(s ?? 'list')}
      marks={marks} toggle={toggle} hour={hour} close={()=>setBook(null)} clear={()=>setMarks([])}/>}
  </main>
}
