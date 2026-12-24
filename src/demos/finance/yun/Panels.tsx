import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, Check, CircleCheck, ShieldCheck, X } from 'lucide-react'
import {
  account, authorize, caps, channels, date, money, options, outbound, recipients, transferLimit, validate,
  type Channel, type Controls, type Entry,
} from './ledger.ts'

export function Sheet({title, close, back, children}:{
  title:string, close:()=>void, back?:()=>void, children:ReactNode
}) {
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const el=dialog.current!
    if (el.showModal) el.showModal()
    else el.setAttribute('open','')
    return ()=>el.close?.()
  },[])
  useEffect(()=>{
    dialog.current?.querySelector('h2')?.focus()
  },[title])
  return <dialog className="yn-dialog" ref={dialog} aria-label={title} onCancel={close}
    onClick={e=>{if (e.target===dialog.current) close()}}>
    <section>
      <header>
        {back && <button aria-label="上一步" onClick={back}><ArrowLeft size={19}/></button>}
        <h2 tabIndex={-1}>{title}</h2>
        <button aria-label="關閉" onClick={close}><X size={20}/></button>
      </header>
      {children}
    </section>
  </dialog>
}

export function Receipt({row}:{row:Entry}) {
  return <dl className="yn-info">
    <div><dt>交易日期</dt><dd>{row.date}</dd></div>
    <div><dt>交易對象</dt><dd>{row.name}</dd></div>
    <div><dt>交易摘要</dt><dd>{row.note}</dd></div>
    <div><dt>交易金額</dt><dd>{row.amount>0?'＋':'－'}{money(Math.abs(row.amount))}</dd></div>
    <div><dt>展示序號</dt><dd>{row.ref}</dd></div>
  </dl>
}

export function Transfer({funds, index, send, close, show}:{
  funds:number, index:number, send:(row:Entry)=>void, close:()=>void, show:()=>void
}) {
  const [step,setStep]=useState<'input'|'confirm'|'done'>('input')
  const [target,setTarget]=useState(recipients[0])
  const [value,setValue]=useState('')
  const [error,setError]=useState('')
  const [sent,setSent]=useState<Entry>()
  const amount=Number(value)
  const committed=useRef(false)
  const input=useRef<HTMLInputElement>(null)
  function advance() {
    const problem=validate(value,funds)
    if (problem) {
      setError(problem)
      input.current?.focus()
    } else setStep('confirm')
  }
  function confirm() {
    if (committed.current || validate(value,funds)) return
    committed.current=true
    const row=outbound(target,amount,index)
    send(row)
    setSent(row)
    setStep('done')
  }
  return <Sheet title={step==='input'?'新臺幣轉帳':step==='confirm'?'核對轉帳內容':'轉帳結果'}
    back={step==='confirm'?()=>setStep('input'):undefined} close={close}>
    {step==='input'?<form onSubmit={e=>{e.preventDefault();advance()}}>
      <div className="yn-source">{account}<small>可用餘額　{money(funds)}</small></div>
      <fieldset><legend>常用收款人</legend>
        {recipients.map(p=><label className="yn-contact" key={p.ref}>
          <input type="radio" name="recipient" checked={target===p} onChange={()=>setTarget(p)}/>
          <b>{p.name}<small>{p.bank}　{p.ref}</small></b>
          <span>{p.label}</span>
        </label>)}
      </fieldset>
      <label className="yn-value">轉帳金額
        <span>NT$<input ref={input} inputMode="numeric" value={value} autoComplete="off" aria-label="轉帳金額" maxLength={9}
          onChange={e=>{setValue(e.target.value);setError('')}} placeholder="0" aria-invalid={!!error}/></span>
      </label>
      {error ? <p role="alert">{error}</p> : <small>單筆上限 {money(transferLimit)}，免手續費。</small>}
      <button className="yn-cta">下一步，核對內容</button>
    </form> : step==='confirm'?<>
      <div className="yn-emphasis"><small>轉給 {target.name}</small>{money(amount)}</div>
      <dl className="yn-info">
        <div><dt>轉帳日期</dt><dd>{date}</dd></div>
        <div><dt>轉出帳戶</dt><dd>{account}</dd></div>
        <div><dt>收款帳戶</dt><dd>{target.bank}　{target.ref}</dd></div>
        <div><dt>手續費</dt><dd>NT$ 0</dd></div>
        <div><dt>轉帳後餘額</dt><dd>{money(funds-amount)}</dd></div>
      </dl>
      <button className="yn-cta" onClick={confirm}>確認模擬轉帳</button>
    </>:sent && <>
      <div className="yn-confirmed"><CircleCheck size={38}/>模擬轉帳完成</div>
      <Receipt row={sent}/>
      <p>可用餘額　{money(funds)}</p>
      <button className="yn-cta" onClick={show}>查看最新明細</button>
    </>}
    <small className="yn-caption">展示版僅供操作體驗，不會實際轉帳。</small>
  </Sheet>
}

export function Limits({card, save, close}:{ card:Controls, save:(c:Controls)=>void, close:()=>void }) {
  const [limits,setLimits]=useState(card)
  return <Sheet title="調整用卡限額" close={close}>
    <p>山海金融卡　•••• 1786</p>
    {(['spend','cash'] as const).map(key=>{
      const max=key==='spend'?100000:30000
      return <label key={key} className="yn-slider">
        {caps[key]}<strong>{money(limits[key])}</strong>
        <input aria-label={caps[key]} value={limits[key]} type="range" min={1000} max={max} step={1000}
          onChange={e=>setLimits({...limits,[key]:Number(e.target.value)})}/>
        <small><span>1,000</span><span>{money(max)}</span></small>
      </label>
    })}
    <p>刷卡限額適用於實體、網路與海外刷卡。帳戶轉帳有獨立的單筆上限。</p>
    <button className="yn-cta" onClick={()=>save(limits)}><Check size={17}/>儲存限額</button>
  </Sheet>
}

export function Trial({card, funds, close}:{card:Controls, funds:number, close:()=>void}) {
  const [channel,setChannel]=useState<Channel>('web')
  const [text,setText]=useState('2000')
  const amount=Number(text)
  const valid=/^\d+$/.test(text) && amount>0
  const problem=authorize(card,channel,amount,funds)
  return <Sheet title="試算用卡授權" close={close}>
    <p>只檢查目前設定，不會扣款或新增交易。</p>
    <fieldset><legend>用卡情境</legend>
      {options.map(key=><label className="yn-contact" key={key}>
        <input type="radio" name="channel" checked={key===channel} onChange={()=>setChannel(key)}/>
        {key==='abroad'?'海外實體刷卡':channels[key]}
      </label>)}
    </fieldset>
    <label className="yn-value">試算金額
      <span>NT$<input inputMode="numeric" aria-label="試算金額" maxLength={9} autoComplete="off" value={text} onChange={e=>setText(e.target.value)}/></span>
    </label>
    <p role="status" className="yn-authorization" data-ok={valid&&!problem}>
      <ShieldCheck size={18}/>{!valid?'請輸入大於零的整數金額':problem?'拒絕授權。'+problem:'符合設定，可通過授權。'}
    </p>
    <button className="yn-cta" onClick={close}>完成</button>
  </Sheet>
}
