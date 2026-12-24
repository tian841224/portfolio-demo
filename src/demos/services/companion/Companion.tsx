import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Check, Heart, Home as House, RotateCcw, Stethoscope, Timer, X } from 'lucide-react'
import { Guide, Match, Schedule, Visit } from './Visit.tsx'
import { friends, imageOf, selectFriends, type Filter, type Home, type Meeting, type Pet } from './friends.ts'
import './companion.css'

type Page = 'match'|'guide'|'visit'|'schedule'|'created'

function Logo() {
  return <svg viewBox="0 0 65 54" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 11C22 4 32 3 40 8q17-7 20 5q5 18-3 20c-7 3-10-8-11-16M14 29C7 40 0 29 4 17Q8 3 20 10l-3 10"/>
    <path d="M13 21C7 39 18 49 32 49q24 0 20-20"/>
    <path d="M23 21v2m17-2v2m-12 6q3-2 7 0l-3 4Z" fill="currentColor"/>
    <path d="M32 32c0 6-7 8-9 4m9-4c0 6 6 8 9 4"/>
  </svg>
}

function Photos({pet}:{pet:Pet}) {
  const [other,setOther]=useState(false)
  const start=useRef<number|null>(null)
  const next=()=>setOther(v=>!v)
  return <div className="cp-photos" role="group" aria-label={pet.name+'的相簿'}>
    <img key={String(other)} src={imageOf(pet.id,other)} alt={pet.image[other?1:0]} draggable={false}
      onPointerDown={e=>{start.current=e.clientX;e.currentTarget.setPointerCapture?.(e.pointerId)}}
      onPointerCancel={()=>{start.current=null}} onPointerUp={e=>{
        if(start.current!==null&&Math.abs(start.current-e.clientX)>40) next()
        start.current=null
      }}/>
    <div>
      <button onClick={next} aria-label="上一張照片"><ArrowLeft size={18}/></button>
      <span aria-live="polite">{other?'02':'01'}  /  02</span>
      <button onClick={next} aria-label="下一張照片"><ArrowRight size={18}/></button>
    </div>
    <svg viewBox="0 0 85 72" aria-hidden="true" className="cp-rays">
      <path d="M11 44Q17 22 24 8M31 50Q52 28 63 24M43 65Q64 61 80 61" stroke="currentColor" fill="none" strokeWidth="7" strokeLinecap="round"/>
    </svg>
  </div>
}

export default function Companion() {
  const [filter,setFilter]=useState<Filter>('全部')
  const [home,setHome]=useState<Home>()
  const [selected,setSelected]=useState(friends[0])
  const [saved,setSaved]=useState<string[]>([])
  const [visit,setVisit]=useState<Meeting>()
  const [page,setPage]=useState<Page>()
  const [draft,setDraft]=useState(friends[0])
  const [reset,setReset]=useState(0)
  const [notice,setNotice]=useState('')
  const available=selectFriends(filter,saved,home)
  const pet=available.includes(selected)?selected:available[0]
  const favourite=!!pet&&saved.includes(pet.id)
  const close=()=>setPage(undefined)

  function change(next:Filter) {
    const first=selectFriends(next,saved,home)[0]
    setFilter(next)
    if(first) setSelected(first)
    setNotice('')
  }
  function match(next?:Home) {
    setHome(next)
    setFilter('全部')
    setSelected(selectFriends('全部',saved,next)[0]??friends[0])
    setNotice('')
    close()
  }
  function schedule(friend:Pet) {
    setDraft(friend)
    setPage('schedule')
    setNotice('')
  }
  function toggle() {
    setSaved(favourite?saved.filter(id=>id!==pet.id):[...saved,pet.id])
    setNotice(favourite?'已將'+pet.name+'移出收藏':'已收藏'+pet.name)
  }
  function restart() {
    match()
    setSaved([])
    setVisit(undefined)
    setReset(r=>r+1)
    setNotice('已重設展示')
  }

  return <main className="cp-app">
    <header className="cp-header">
      <h1><Logo/>適居<span>小動物中途之家</span></h1>
      <button onClick={()=>setPage('guide')}>認養之前</button>
      <button onClick={()=>setPage('visit')}><CalendarDays size={17}/>我的預約{visit&&<i aria-label="已預約"/>}</button>
      <button onClick={restart} aria-label="重設展示" title="重設展示"><RotateCcw size={15}/><span>重設</span></button>
    </header>
    <div className="cp-content">
      <div className="cp-filters">
        {(['全部','狗狗','貓咪','收藏'] as const).map(key=><button key={key} aria-pressed={filter===key} onClick={()=>change(key)}>
          {key==='收藏'&&<Heart size={15}/>} {key}{key==='收藏'?' '+saved.length:''}
        </button>)}
        <button className="cp-find" onClick={()=>setPage('match')}>
          <svg aria-hidden="true" width="24" height="23" viewBox="0 0 24 24" fill="currentColor"><path d="M9 1Q10 10 18 12Q10 13 9 23Q8 14 0 12Q8 11 9 1M19 0Q19 5 24 6Q20 6 19 11Q18 7 14 6Q18 5 19 0"/></svg>
          生活配對
        </button>
      </div>
      {home&&<div className="cp-conditions">
        <Check size={16}/>每日陪伴 {home.daily} 分鐘 · 獨處 {home.away} 小時 · {home.other==='沒有'?'無其他動物':'家有'+home.other}
        <button onClick={()=>match()} aria-label="清除配對條件"><X size={16}/></button>
      </div>}
      {pet?<div className="cp-pair">
        <Photos key={pet.id+reset} pet={pet}/>
        <article className="cp-profile" key={pet.id}>
          <div className="cp-name">
            <h2>{pet.name}</h2>
            <div>{pet.en}<svg aria-hidden="true" viewBox="0 0 100 12" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"><path d="M2 10Q48 0 98 4M22 10Q55 5 89 7"/></svg></div>
          </div>
          <p className="cp-facts"><span>{pet.kind==='狗狗'?'米克斯犬':'米克斯貓'}</span><span>{pet.sex}</span><span>{pet.age}</span><span>{pet.weight} kg</span></p>
          <h3>{pet.title}</h3>
          <p>{pet.story}</p>
          <dl>
            {([[Timer,'日常',pet.habit],[House,'同住',pet.home],[Stethoscope,'照護',pet.care]] as const).map(([Icon,title,text])=>
              <div key={title}><dt><Icon size={17}/>{title}</dt><dd>{text}</dd></div>
            )}
          </dl>
          <div className="cp-actions">
            <button className="cp-primary" onClick={()=>visit?.pet===pet?setPage('visit'):schedule(pet)}>
              {visit?.pet===pet?'查看和'+pet.name+'的預約':(visit?'改約和':'預約和')+pet.name+'見面'} <ArrowRight size={19}/>
            </button>
            <button className="cp-save" aria-pressed={favourite} aria-label={(favourite?'取消收藏':'收藏')+pet.name} onClick={toggle}>
              <Heart size={21} fill={favourite?'currentColor':'none'}/>{favourite?'已收藏':'收藏'}
            </button>
          </div>
        </article>
        <nav className="cp-select" aria-label="切換動物">
          {available.map(friend=><button key={friend.id} aria-pressed={friend===pet} onClick={()=>{setSelected(friend);setNotice('')}}>
            <img alt="" src={imageOf(friend.id)}/>{friend.name}
          </button>)}
        </nav>
      </div>:<section className="cp-empty">
        <Logo/>
        <h2>{filter==='收藏'&&!saved.length?'還沒有收藏夥伴':'這裡沒有符合條件的夥伴'}</h2>
        <p>回到介紹頁，點愛心就能把喜歡的夥伴留下來。</p>
        <button className="cp-primary" onClick={()=>match()}>看全部夥伴<ArrowRight size={18}/></button>
      </section>}
    </div>
    <footer><span role="status">{notice||'台北 · 適居小動物中途之家'}</span><span>展示版 · 動物及預約皆為模擬</span></footer>
    {page==='match'&&<Match home={home} apply={match} close={close}/>}
    {page==='guide'&&<Guide close={close}/>}
    {page==='schedule'&&<Schedule current={visit} pet={draft} close={close} book={m=>{setVisit(m);setPage('created')}}/>}
    {(page==='visit'||page==='created')&&<Visit current={visit} close={close} created={page==='created'}
      change={()=>schedule(visit!.pet)} remove={()=>{setVisit(undefined);setNotice('已取消預約');close()}}/>}
  </main>
}
