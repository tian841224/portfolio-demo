import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookCheck, Check, ChevronRight, CircleCheck, LayoutGrid, List, MapPinned, RotateCcw, Search, X } from 'lucide-react'
import '@fontsource/noto-serif-tc/400.css'
import '@fontsource-variable/manrope'
import { type Action, type Book, books, change, date, holdLimit, loanLimit, onLoan, reserved, search, sections, visibleStatus } from './catalog'
import { Cover } from './Covers'
import { directions, Floor, Mark, Rack } from './Floor'
import './stacks.css'

const views=['館藏書架','館內地圖','我的借閱']
const receipts:Record<Action,string>={
  borrow:'借閱成功',renew:'已續借 14 天',return:'已歸還，書籍重新上架',hold:'預約成功',advance:'預約順序已更新',cancel:'已取消預約',
}

function Status({book}:{book:Book}) {
  return <span className="st-stock" data-status={book.copy.status}><i/>{visibleStatus(book.copy)}</span>
}

function readingStatus(book:Book) {
  const c=book.copy
  if(c.status==='loan') return date(c.due)+' 到期'
  if(c.status==='hold') return '排隊第 '+(c.ahead+1)+' 位'
  if(c.status==='ready') return date(7)+' 前取書'
  return sections[book.bay][0]+' 架 · 第 '+book.level+' 層'
}

function Row({book,open}:{book:Book,open:(book:Book)=>void}) {
  return <button className="st-row" type="button" data-book={book.id} onClick={()=>open(book)}>
    <Cover book={book}/>
    <span className="st-row-main"><strong>{book.title}</strong><small>{book.author}　{book.year}</small></span>
    <span className="st-row-call">{book.call}</span>
    <span className="st-row-copy"><Status book={book}/><small>{readingStatus(book)}</small></span>
    <ChevronRight size={18}/>
  </button>
}

function Account({collection,open,reset}:{collection:Book[],open:(book:Book)=>void,reset:()=>void}){
  const [ask,setAsk]=useState(false)
  const loans=collection.filter(onLoan).sort((a,b)=>a.copy.status==='loan'&&b.copy.status==='loan'?a.copy.due-b.copy.due:0)
  const holds=collection.filter(reserved)
  return <div className="st-account">
    <aside>
      <div className="st-id">
        <span><Mark/> 川頁圖書館</span>
        <h2>陳予安</h2>
        <small>示範借閱證</small>
        <i aria-hidden="true"/>
        <p>CY　0017　0512</p>
      </div>
      <p>模擬日期　2027 年 {date(0)}</p>
      <p>借期 28 天，可續借一次 14 天。預約書到館後保留 7 天，請到一樓服務台取書。</p>
      {!ask?<button type="button" onClick={()=>setAsk(true)} className="st-under"><RotateCcw size={15}/>重設示範借閱</button>:
        <div className="st-confirm">
          <strong>還原所有示範資料？</strong>
          <div><button type="button" onClick={()=>setAsk(false)}>保留現況</button>
            <button type="button" onClick={()=>{reset();setAsk(false)}}>確認重設</button></div>
        </div>}
    </aside>
    <div className="st-lists">
      <h2>借閱中 <small>{loans.length} / {loanLimit}</small></h2>
      {loans.map(b=><Row book={b} key={b.id} open={open}/>)}
      {!loans.length&&<p>尚未借閱，點開館藏書架上的書即可自助借閱。</p>}
      <h2>預約與取書 <small>{holds.length} / {holdLimit}</small></h2>
      {holds.map(b=><Row book={b} key={b.id} open={open}/>)}
      {!holds.length&&<p>目前沒有預約。外借中的書可先加入預約。</p>}
    </div>
  </div>
}

function Circulation({book,collection,act}:{book:Book,collection:Book[],act:(action:Action)=>void}) {
  const [confirm,setConfirm]=useState<'cancel'|'return'|null>(null)
  const c=book.copy
  const loanFull=collection.filter(onLoan).length>=loanLimit
  const holdsFull=collection.filter(reserved).length>=holdLimit
  const description=()=>{
    if(c.status==='shelf') return loanFull?'借閱已滿 5 冊，請先歸還一本。':'借期 28 天，請於 '+date(28)+' 前歸還。'
    if(c.status==='away') return holdsFull?'預約已滿 3 冊。':'外借中，目前有 '+c.ahead+' 人預約。'
    if(c.status==='loan') return date(c.due)+' 到期。'+(c.renewed?'已續借一次。':'可續借一次。')
    if(c.status==='hold') return '你是第 '+(c.ahead+1)+' 位。'+(c.ahead?'前方還有 '+c.ahead+' 人。':'下一次還書就輪到你。')
    return loanFull?'借閱已滿 5 冊，請先歸還一本。':'已到館，請於 '+date(7)+' 前至一樓服務台取書。'
  }
  return <div className="st-lend">
    <div className="st-avail"><Status book={book}/><span>{description()}</span></div>
    {confirm?<div className="st-confirm">
      <strong>{confirm==='return'?'把這本書歸還圖書館？':'放棄本次預約和順序？'}</strong>
      <div>
        <button onClick={()=>setConfirm(null)}>{confirm==='return'?'繼續閱讀':'保留預約'}</button>
        <button onClick={()=>{act(confirm);setConfirm(null)}}>{confirm==='return'?'確認歸還':'確認取消'}</button>
      </div>
    </div>:<div className="st-buttons">
      {(c.status==='shelf'||c.status==='ready')&&
        <button disabled={loanFull} onClick={()=>act('borrow')} className="st-primary"><BookCheck size={19}/>{c.status==='shelf'?'自助借閱':'取書並借閱'}</button>}
      {c.status==='away'&&<button disabled={holdsFull} onClick={()=>act('hold')} className="st-primary">預約排隊<ArrowRight size={18}/></button>}
      {c.status==='loan'&&<>
        {!c.renewed&&<button className="st-primary" onClick={()=>act('renew')}>續借 14 天<ArrowRight size={18}/></button>}
        <button className="st-secondary" onClick={()=>setConfirm('return')}>歸還此書</button>
      </>}
      {c.status==='hold'&&<button onClick={()=>act('advance')} className="st-primary">模擬前位還書<ArrowRight size={18}/></button>}
      {reserved(book)&&<button className="st-secondary" onClick={()=>setConfirm('cancel')}>取消預約</button>}
    </div>}
  </div>
}

export default function Stacks() {
  const [collection,setCollection]=useState(books)
  const [view,setView]=useState(0)
  const [selected,setSelected]=useState<number|null>(null)
  const [bay,setBay]=useState(0)
  const [query,setQuery]=useState('')
  const [section,setSection]=useState(-1)
  const [only,setOnly]=useState(false)
  const [list,setList]=useState(false)
  const [notice,setNotice]=useState('')
  const searchBox=useRef<HTMLInputElement>(null)
  const previous=useRef({y:0,id:-1})
  const backTo=useRef(false)
  const main=useRef<HTMLElement>(null)
  const volume=collection.find(b=>b.id===selected)
  const results=search(collection,query,section,only)
  const count=collection.filter(b=>onLoan(b)||reserved(b)).length

  function navigate(target:number){
    setView(target);setSelected(null);setNotice('')
    document.documentElement.scrollTop=0
  }
  function open(book:Book){
    previous.current={y:window.scrollY,id:book.id}
    setNotice('');setSelected(book.id)
  }
  function back(){
    backTo.current=true
    setSelected(null);setNotice('')
  }
  function locate(target:number){
    setBay(target)
    navigate(1)
  }
  function clearFilters(){
    setQuery('');setSection(-1);setOnly(false)
  }
  function act(action:Action){
    if(!volume)return
    const updated=change(collection,volume.id,action)
    if(updated===collection)return
    const next=updated.find(b=>b.id===volume.id)!
    setCollection(updated)
    setNotice(action==='advance'&&next.copy.status==='ready'?'預約書到館，可以取書了':receipts[action])
  }
  useLayoutEffect(()=>{
    if(selected!==null){
      document.documentElement.scrollTop=0
      main.current?.querySelector('h1')?.focus({preventScroll:true})
    }else if(backTo.current){
      backTo.current=false
      const {y,id}=previous.current
      document.documentElement.scrollTop=y
      main.current?.querySelector<HTMLElement>('[data-book="'+id+'"]')?.focus({preventScroll:true})
    }
  },[selected])
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(e.key==='Escape'&&selected!==null){e.preventDefault();back()}
      if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!(e.target instanceof HTMLInputElement)&&searchBox.current){
        e.preventDefault();searchBox.current.focus()
      }
    }
    document.addEventListener('keydown',key)
    return ()=>document.removeEventListener('keydown',key)
  },[selected])

  return <div className="stacks">
    <header className="st-header">
      <div className="st-wrap">
        <button className="st-logo" onClick={()=>{clearFilters();navigate(0)}} aria-label="川頁圖書館 STACKS LIBRARY 首頁">
          <Mark/><span>川頁圖書館<small>STACKS　LIBRARY</small></span>
        </button>
        <nav aria-label="讀者服務">
          {views.map((name,i)=><button key={name} onClick={()=>navigate(i)} aria-current={i===view?'page':undefined}>
            {name}{i===2&&<small>{count}</small>}
          </button>)}
        </nav>
      </div>
    </header>
    <main className="st-wrap" ref={main}>
      {volume?<article className="st-detail">
        <button onClick={back} className="st-back"><ArrowLeft size={18}/>回到{views[view]}</button>
        <div className="st-title-block">
          <div className="st-portrait"><Cover book={volume}/></div>
          <div className="st-info">
            <div className="st-imprint">{sections[volume.bay][1]}　／　{volume.imprint}　{volume.year}</div>
            <h1 tabIndex={-1}>{volume.title}</h1>
            <h2>{volume.author} 著</h2>
            <p>{volume.description}</p>
            <Circulation book={volume} collection={collection} act={act}/>
            {notice&&<div className="st-notice" role="status"><CircleCheck size={18}/>{notice}</div>}
          </div>
        </div>
        <div className="st-locate">
          <div>
            <h2><MapPinned size={22}/>館藏位置</h2>
            <div className="st-rack">
              <Rack level={volume.level}/>
              <div><strong>1F　{sections[volume.bay][0]} 架 · 第 {volume.level} 層</strong>
                <span>索書號　{volume.call}</span></div>
            </div>
            <p>{directions(volume.bay)}，由上往下數第 {volume.level} 層。</p>
            {volume.copy.status!=='shelf'&&<p>本書目前不在架上，圖示為平時的陳列位置。</p>}
            <button className="st-under" onClick={()=>locate(volume.bay)}>查看同架書籍<ArrowUpRight size={16}/></button>
          </div>
          <Floor bay={volume.bay} select={locate}/>
        </div>
      </article>:
      view===0?<section className="st-browse">
        <div className="st-search">
          <h1>館藏書架<small aria-live="polite">{results.length} 冊</small></h1>
          <div className="st-field"><Search size={23} strokeWidth={1.75}/>
            <input ref={searchBox} type="search" aria-label="搜尋館藏" placeholder="書名、作者或索書號"
              value={query} onChange={e=>setQuery(e.target.value)}/>
            {query?<button type="button" aria-label="清除搜尋" onClick={()=>{setQuery('');searchBox.current?.focus()}}><X size={19}/></button>:<kbd>/</kbd>}
          </div>
        </div>
        <div className="st-tools">
          <div className="st-categories" role="group" aria-label="主題分類">
            {['全部',...sections.map(s=>s[1])].map((name,i)=>
              <button key={name} aria-pressed={section===i-1} onClick={()=>setSection(i-1)}>{name}</button>)}
          </div>
          <div className="st-switch">
            <button type="button" role="switch" aria-checked={only} onClick={()=>setOnly(!only)}><i><Check size={12}/></i>只看在架</button>
            <span/>
            <button type="button" aria-label="書封陳列" title="書封陳列" aria-pressed={!list} onClick={()=>setList(false)}><LayoutGrid size={19}/></button>
            <button type="button" aria-label="資料列表" title="資料列表" aria-pressed={list} onClick={()=>setList(true)}><List size={21}/></button>
          </div>
        </div>
        {!results.length?<div className="st-empty"><h2>找不到符合條件的書。</h2>
          <button className="st-under" onClick={clearFilters}>清除搜尋和分類 <RotateCcw size={15}/></button></div>:
          list?<div className="st-list">
            {results.map(b=><Row key={b.id} book={b} open={open}/>)}
          </div>:<div className="st-shelves">
            {results.map(b=><button className="st-book" data-book={b.id} key={b.id} onClick={()=>open(b)}>
              <span className="st-display"><Cover book={b}/></span>
              <span className="st-caption"><b>{b.title}</b><span>{b.author}<Status book={b}/></span></span>
            </button>)}
          </div>}
      </section>:
      <section className="st-service">
        <div className="st-search"><h1>{views[view]}</h1><small>{view===1?'1F　開架閱覽室':'模擬讀者服務'}</small></div>
        {view===1?<div className="st-floor">
          <div>
            <Floor bay={bay} select={setBay}/>
            <p>點選書架，查看找書路線和同架書籍。</p>
          </div>
          <div className="st-lists">
            <h2>{sections[bay][0]} 架　{sections[bay][1]}</h2>
            <p>{directions(bay)}。</p>
            {collection.filter(b=>b.bay===bay).sort((a,b)=>a.level-b.level).map(b=>
              <Row book={b} key={b.id} open={open}/>)}
          </div>
        </div>:<Account collection={collection} open={open} reset={()=>setCollection(books)}/>}
      </section>}
    </main>
    <footer className="st-wrap"><span>川頁圖書館</span><span>自助借閱模擬　·　2027 年 {date(0)}</span></footer>
  </div>
}
