import { useState } from 'react'
import { ArrowDown, ArrowUpRight, Check, Plus } from 'lucide-react'
import hero from './break.webp'
import coast from './shore.webp'
import kit from './kit.webp'
import Course from './Course'
import Registration, { Sun } from './Registration'
import { races, type Entry } from './race'
import './daybreak.css'

const rules=[
  ['報名與異動','報名期間為 2026 年 12 月 1 日至 2027 年 1 月 31 日。截止前可從「我的號碼布」變更組別、尺寸、接駁或取消本次報名。'],
  ['領物與報到','3 月 13 日 14:00–19:00 至都蘭海堤廣場領取紀念衣、晶片與號碼布。比賽當天請提早 30 分鐘到起跑區報到、寄物。'],
  ['交通與接駁','台東車站東側廣場 04:00 發車，約 04:30 抵達會場。回程班次為 08:10、09:10，往返每人 NT$ 180。自行前往請使用場外停車區。'],
  ['賽道與安全','各組沿原路折返，沿途補給站去回程皆可使用。限定年滿 18 歲的跑者參加。請自行評估身體狀況，感到不適時請停止跑步並向工作人員求助。'],
]
function Title(){
  return <svg aria-hidden="true" viewBox="0 0 547 105" fill="currentColor" fillRule="evenodd">
    <g transform="translate(20 1) skewX(-11)">
      <path d="M0 0H35Q58 0 58 22V80Q58 102 35 102H0ZM21 18V84H30Q37 84 37 76V26Q37 18 30 18Z"/>
      <path d="M60 102L77 0H107L124 102H102L100 83H84L82 102ZM86 66H98L92 19Z"/>
      <path d="M111 0H134L144 42L154 0H176L155 64V102H133V64Z"/>
      <path d="M177 0H213Q234 0 234 20V34Q234 46 224 50Q236 54 236 67V81Q236 102 214 102H177ZM198 17V42H205Q213 42 213 35V24Q213 17 205 17ZM198 59V85H206Q214 85 214 78V66Q214 59 206 59Z"/>
      <path d="M241 0H277Q299 0 299 23V41Q299 55 288 60L303 102H280L268 64H263V102H241ZM263 18V46H270Q278 46 278 38V25Q278 18 270 18Z"/>
      <path d="M306 0H356V19H328V41H352V59H328V83H356V102H306Z"/>
      <path transform="translate(299)" d="M60 102L77 0H107L124 102H102L100 83H84L82 102ZM86 66H98L92 19Z"/>
      <path d="M426 0H448V41L468 0H492L469 43L493 102H469L454 64L448 74V102H426Z"/>
      <path d="M506 0H526V20H506ZM501 26H521V46H501ZM506 52H526V72H506ZM501 78H521V98H501Z"/>
    </g>
  </svg>
}

export default function Daybreak(){
  const [race,setRace]=useState(races[0])
  const [saved,setSaved]=useState<Entry|null>(null)
  const [open,setOpen]=useState(false)
  const [cancelled,setCancelled]=useState(false)
  const go=(id:string)=>document.getElementById('db-'+id)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  const join=()=>setOpen(true)
  return <main className="db-run">
    <header>
      <div className="db-logo"><Sun/>DAYBREAK</div>
      <nav aria-label="賽事導覽">
        <button onClick={()=>go('groups')}>組別路線</button>
        <button onClick={()=>go('kit')}>參賽物資</button>
        <button onClick={()=>go('rules')}>活動辦法</button>
      </nav>
      <button className="db-action" onClick={join}>{saved?'我的號碼布':'立即報名'} <ArrowUpRight/></button>
    </header>
    {cancelled && <p role="status">已取消示範報名，可重新選擇組別。</p>}
    <section className="db-hero">
      <img src={hero} alt="晨光中穿著亮黃色背心的跑者沿台東海岸起跑" fetchPriority="high"/>
      <div className="db-intro">
        <p>2027.03.14 <span>SUN</span></p>
        <h1><Title/><span className="sr-only">DAYBREAK</span>台東海岸路跑</h1>
        <button onClick={()=>go('groups')}>台東・都蘭海堤廣場 <ArrowDown/></button>
      </div>
    </section>
    <div id="db-groups" className="db-groups" role="group" aria-label="賽事組別">
      {races.map(r=><button key={r.km} onClick={()=>setRace(r)} aria-pressed={r===race}>
        <strong>{r.km}<i>K</i></strong><span>{r.name}</span>{r===race?<Check/>:<Plus/>}
      </button>)}
    </div>
    <Course booked={!!saved} race={race} key={race.km} join={join}/>
    <section id="db-kit" className="db-kit">
      <img src={coast} loading="lazy" alt="俯瞰山海之間蜿蜒的海岸公路與跑者"/>
      <div>
        <h2>參賽物資</h2>
        <img src={kit} loading="lazy" alt="螢光黃路跑紀念衣、黑色跑帽和金屬水壺"/>
        <p>各組皆含紀念衣、號碼布、計時晶片及完賽餐盒。跑帽與水壺為搭配示意，請自備補水容器。</p>
      </div>
    </section>
    <section id="db-rules" className="db-rules">
      <div><h2>活動辦法</h2><small>2027.03.14　／　TAITUNG</small></div>
      <div>{rules.map(([q,a])=><details key={q}><summary>{q}<Plus/></summary><p>{a}</p></details>)}</div>
    </section>
    <footer><div className="db-logo"><Sun/>DAYBREAK</div><small>虛構活動・示範用</small><button className="db-action" onClick={join}>{saved?'查看報名':'我要參加'} <ArrowUpRight/></button></footer>
    {open&&<Registration race={race} saved={saved} close={()=>setOpen(false)} commit={entry=>{setSaved(entry);setCancelled(!entry);if(entry)setRace(entry.race)}}/>}
  </main>
}
