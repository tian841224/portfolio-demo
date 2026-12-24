import { useRef, useState } from 'react'
import {
  ArrowUpRight, ArrowDownLeft, ArrowUpFromLine, Banknote, BookOpen, Check, ChevronLeft, ChevronRight, Coffee, CreditCard, Earth,
  Eye, EyeOff, Globe, Landmark, LockKeyhole, LockKeyholeOpen, ReceiptText, RotateCcw, RotateCw, Search, ShieldCheck,
  ShoppingBag, SlidersHorizontal, TrainFront, X,
} from 'lucide-react'
import { Seal, DebitCard } from './Card.tsx'
import { Limits, Receipt, Sheet, Transfer, Trial } from './Panels.tsx'
import { balance, channels, defaults, entries, figure, money, months, options, type Entry, type Kind } from './ledger.ts'
import './yun.css'

const icons = {store:CreditCard, web:Globe, abroad:Earth, atm:Banknote}
const kinds: Record<Kind,typeof Coffee> = {
  餐飲:Coffee, 購物:ShoppingBag, 交通:TrainFront, 薪資:Landmark, 轉帳:ArrowUpRight, 繳費:ReceiptText, 利息:BookOpen, 提款:Banknote,
}
type Panel = 'freeze' | 'limits' | 'transfer' | 'entry' | 'authorization'
const filters=['全部','入帳','支出'] as const

export default function Yun() {
  const [panel,setPanel]=useState<Panel>()
  const [hidden,setHidden]=useState(false)
  const [flipped,setFlipped]=useState(false)
  const [card,setCard]=useState(defaults)
  const [notice,setNotice]=useState('')
  const [transfers,setTransfers]=useState<Entry[]>([])
  const [entry,setEntry]=useState<Entry>()
  const [month,setMonth]=useState(months[0])
  const [filter,setFilter]=useState<typeof filters[number]>('全部')
  const [search,setSearch]=useState(false)
  const [query,setQuery]=useState('')
  const ledger=useRef<HTMLElement>(null)
  const funds=balance([...transfers,...entries])
  const rows=[...transfers,...entries].filter(row=>Number(row.date.slice(5,7))===month)
  const visible=rows.filter(row=>
    (filter==='全部'||(filter==='入帳'?row.amount>0:row.amount<0)) &&
    [row.name,row.kind,row.note,row.date,String(Math.abs(row.amount)),figure(Math.abs(row.amount)),row.ref].some(word=>
      word.toLowerCase().includes(query.trim().toLowerCase()))
  )
  const monthly=(income:boolean)=>figure(rows.reduce((sum,row)=>sum+((income?row.amount>0:row.amount<0)?Math.abs(row.amount):0),0))
  const close=()=>setPanel(undefined)
  const flip=()=>setFlipped(v=>!v)
  function latest() {
    setMonth(months[0])
    setFilter('全部')
    setSearch(false)
    setQuery('')
  }
  function reset() {
    latest()
    setFlipped(false)
    setCard(defaults)
    setHidden(false)
    setTransfers([])
    setNotice('已重設展示資料')
  }
  function viewLedger() {
    ledger.current?.scrollIntoView?.({block:'start'})
    ledger.current?.focus({preventScroll:true})
  }
  function showLatest() {
    close()
    setHidden(false)
    requestAnimationFrame(()=>{
      viewLedger()
      ledger.current?.querySelector<HTMLButtonElement>('li button')?.focus({preventScroll:true})
    })
  }
  const frozen=card.frozen
  return <main className="yn-app">
    <header className="yn-header">
      <div>
        <h1><Seal/>沄行 <span>YUN BANK</span></h1>
        <small>個人網銀</small>
        <span>展示版</span>
        <button aria-label="重設展示" onClick={reset}><RotateCcw size={15}/>重設</button>
      </div>
    </header>
    <div className="yn-body">
      <section className="yn-debit" aria-label="我的金融卡">
        <div className="yn-heading"><h2>山海金融卡</h2><span data-frozen={frozen}>{frozen?'已暫停':'使用中'}</span></div>
        <DebitCard flipped={flipped} frozen={frozen} flip={flip}/>
        <div className="yn-actions">
          <button onClick={flip}><RotateCw/>{flipped?'翻回正面':'翻至背面'}</button>
          <button onClick={()=>setPanel('freeze')}>{frozen?<LockKeyholeOpen/>:<LockKeyhole/>}{frozen?'恢復用卡':'暫停用卡'}</button>
          <button onClick={()=>setPanel('limits')}><SlidersHorizontal/>調整限額</button>
        </div>
      </section>
      <section className="yn-security" aria-label="卡片安全設定">
        <div className="yn-heading"><h2>用卡設定</h2>
          <button onClick={()=>setPanel('authorization')}><ShieldCheck size={17}/>試算授權</button>
        </div>
        <div role="status" className="yn-notice">{notice}</div>
        {options.map(key=>{
          const Icon=icons[key]
          return <button className="yn-channel" key={key} role="switch" aria-checked={!frozen && card.allowed[key]}
            disabled={frozen} onClick={()=>{
              setCard({...card,allowed:{...card.allowed,[key]:!card.allowed[key]}})
              setNotice(channels[key]+(card.allowed[key]?'已關閉':'已開啟'))
            }}><Icon size={19}/>{channels[key]}<span/></button>
        })}
        <p>單筆刷卡 {money(card.spend)}　／　單筆提款 {money(card.cash)}</p>
      </section>
      <section className="yn-account" aria-label="新臺幣帳戶">
        <div>
          <div className="yn-caption-line">
            新臺幣活存　•• 64
            <button aria-label={hidden?'顯示金額':'隱藏金額'} onClick={()=>setHidden(!hidden)}>{hidden?<EyeOff/>:<Eye/>}</button>
          </div>
          <h2 aria-label="可用餘額"><span>NT$</span> {hidden?'••••••':figure(funds)}</h2>
        </div>
        <div className="yn-account-actions">
          <button className="yn-jump" onClick={viewLedger}>查明細<ChevronRight size={15}/></button>
          <button className="yn-cta" onClick={()=>setPanel('transfer')}><ArrowUpFromLine size={17}/>轉帳</button>
        </div>
      </section>
      <section className="yn-ledger" ref={ledger} tabIndex={-1} aria-label="帳戶收支明細">
        <div className="yn-heading"><h2>交易明細</h2>
          <div>
            <button aria-label="上個月" disabled={month===months[months.length-1]} onClick={()=>setMonth(month-1)}><ChevronLeft size={18}/></button>
            <span>2027 年 {month} 月</span>
            <button aria-label="下個月" disabled={month===months[0]} onClick={()=>setMonth(month+1)}><ChevronRight size={18}/></button>
          </div>
        </div>
        <div className="yn-summary">
          <span>本月入帳　<b>{hidden?'••••':'＋'+monthly(true)}</b></span>
          <span>本月支出　<b>{hidden?'••••':'－'+monthly(false)}</b></span>
        </div>
        <div className="yn-filters">
          {filters.map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}
          <button aria-label={search?'關閉搜尋':'搜尋明細'} onClick={()=>{setSearch(!search);setQuery('')}}>
            {search?<X size={18}/>:<Search size={18}/>}
          </button>
        </div>
        {search && <input className="yn-search" aria-label="搜尋交易" placeholder="搜尋商家、類別、日期或金額" autoComplete="off" autoFocus
          value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Escape'){setQuery('');setSearch(false)}}}/>}
        <ul>{visible.map(row=>{
          const Icon=row.kind==='轉帳'&&row.amount>0?ArrowDownLeft:kinds[row.kind]
          return <li key={row.ref}>
            <button onClick={()=>{setEntry(row);setPanel('entry')}}>
              <time>{row.date.slice(5)}</time>
              <Icon size={20}/>
              <span>{row.name}<small>{row.kind}　{row.note.split('　')[0]}</small></span>
              <b data-income={row.amount>0}>{hidden?'••••':(row.amount>0?'＋':'－')+figure(Math.abs(row.amount))}</b>
              <ChevronRight size={15}/>
            </button>
          </li>
        })}</ul>
        {!visible.length && <div className="yn-empty">沒有符合條件的交易。
          <button onClick={()=>{setQuery('');setFilter('全部')}}>清除篩選</button>
        </div>}
      </section>
    </div>
    <footer>沄行個人網銀展示版　所有帳戶與交易皆為虛構。</footer>
    {panel==='freeze' && <Sheet title={frozen?'恢復用卡？':'暫停用卡？'} close={close}>
      <p>{frozen?'將恢復暫停前的用卡設定及目前限額。':'暫停期間無法刷卡與提款，帳戶轉帳不受影響。可隨時恢復使用。'}</p>
      <button className="yn-cta" onClick={()=>{
        setCard({...card,frozen:!frozen})
        setNotice(frozen?'卡片已恢復使用':'卡片已暫停，轉帳仍可使用')
        close()
      }}><Check size={18}/>{frozen?'確認恢復':'確認暫停'}</button>
    </Sheet>}
    {panel==='limits' && <Limits card={card} close={close} save={next=>{
      setCard(next)
      setNotice('已更新單筆限額')
      close()
    }}/>}
    {panel==='authorization' && <Trial card={card} funds={funds} close={close}/>}
    {panel==='transfer' && <Transfer funds={funds} index={transfers.length+1} close={close}
      send={row=>{setTransfers(previous=>[row,...previous]);latest()}} show={showLatest}/>}
    {panel==='entry' && entry && <Sheet title="交易詳情" close={close}>
      <p>{entry.kind}　已入帳</p>
      <Receipt row={entry}/>
      <button className="yn-cta" onClick={close}>完成</button>
    </Sheet>}
  </main>

}
