import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BellRing, Check, ChevronRight, Clock, CupSoda, MapPin, Minus, Pencil, Plus, RotateCcw, ShoppingBag, Trash2, UserPlus } from 'lucide-react'
import { Glass, Landscape } from './Glass'
import { colleagues, cups, details, drink, ice, initial, members, nextGuest, outstanding, save, sizes, styles, subtotal, sugar, teas, times, toggleExtra, toppings, total, unit, type Line, type Recipe } from './tea'
import '@fontsource/noto-serif-tc/500.css'
import './sip.css'

type Stage='mix'|'cart'|'check'|'making'|'ready'|'done'

function Options({title,options,value,select,labels}:{
  title:string,options:string[],value:number,select:(i:number)=>void,labels?:string[],
}) {
  return <fieldset className="sip-choices">
    <legend>{title}</legend>
    <div>{options.map((text,i)=>
      <button key={text} aria-pressed={value===i} onClick={()=>select(i)}>
        {text} {labels&&<small>{labels[i]}</small>}
      </button>)}
    </div>
  </fieldset>
}

function Mixing({recipe:r,change,submit,editing}:{
  recipe:Recipe,change:(r:Recipe)=>void,submit:()=>void,editing:Line|undefined,
}) {
  const costs=styles.map(s=>s.cost?'＋'+s.cost:'')
  return <>
    <div className="sip-title">
      <h1>{drink(r)}</h1>
      <b><small>NT$</small>{unit(r)}</b>
    </div>
    <p className="sip-note">{teas[r.tea].scent}{editing&&'正在修改'+(editing.owner==='我'?'自己':editing.owner)+'的飲料。'}</p>
    <Options title="基茶" options={teas.map(t=>t.name)} labels={teas.map(t=>'$'+t.cost)} value={r.tea} select={tea=>change({...r,tea})}/>
    <Options title="調味" options={styles.map(t=>t.name)} labels={costs} value={r.style} select={style=>change({...r,style})}/>
    <Options title="杯型" options={sizes.map(t=>t.name)} labels={sizes.map(t=>t.volume+' ml'+(t.cost?' ＋'+t.cost:''))} value={r.size} select={size=>change({...r,size})}/>
    <Options title="甜度" options={sugar} value={r.sugar} select={sugar=>change({...r,sugar})}/>
    <Options title="冰量" options={ice} value={r.ice} select={ice=>change({...r,ice})}/>
    <fieldset className="sip-choices">
      <legend>加料<small>最多 2 種</small></legend>
      <div>{toppings.map((e,i)=><button key={e.name}
        aria-pressed={r.extras.includes(i)} disabled={r.extras.length===2&&!r.extras.includes(i)}
        onClick={()=>change({...r,extras:toggleExtra(r.extras,i)})}>
        {e.name} <small>＋{e.cost}</small>
      </button>)}</div>
    </fieldset>
    <p className="sip-note">無糖指不另加糖，配料本身含糖。{r.style===1&&'本杯含乳製品。'}</p>
    <div className="sip-bar">
      <div className="sip-counter">
        <button aria-label="減少杯數" disabled={r.quantity<=1} onClick={()=>change({...r,quantity:r.quantity-1})}><Minus size={18}/></button>
        <b>{r.quantity}</b>
        <button aria-label="增加杯數" disabled={r.quantity>=9} onClick={()=>change({...r,quantity:r.quantity+1})}><Plus size={18}/></button>
      </div>
      <button className="sip-primary" onClick={submit}>{editing?'儲存修改':'加入團單'}　${subtotal(r)}<ArrowRight size={18}/></button>
    </div>
  </>
}

function Badge(){
  return <svg viewBox="0 0 50 50" width="43" height="43" aria-hidden="true">
    <circle cx="25" cy="25" r="24" fill="currentColor"/>
    <g stroke="var(--sip-paper)" strokeWidth="2.5" strokeLinecap="round" fill="none">
      <path d="M12 27H38Q35 38 25 38T12 27ZM18 41H32M11 23H39M16 18H34M19 13H31"/>
    </g>
  </svg>
}

export default function Sip() {
  const [stage,setStage]=useState<Stage>('mix')
  const [recipe,setRecipe]=useState<Recipe>(initial)
  const [lines,setLines]=useState<Line[]>([colleagues[0]])
  const [editing,setEditing]=useState<number|null>(null)
  const [time,setTime]=useState(0)
  const [paid,setPaid]=useState<string[]>([])
  const root=useRef<HTMLElement>(null)
  const making=stage==='making', ready=stage==='ready', done=stage==='done'
  const ordered=making||ready||done
  const cart=stage==='cart'
  const mix=stage==='mix'
  const guest=nextGuest(lines)
  const owing=outstanding(lines,paid)
  const people=members(lines)
  const change=(next:Stage)=>{
    setStage(next)
    root.current?.scrollIntoView?.({block:'start'})
    root.current?.focus({preventScroll:true})
  }
  const reset=()=>{
    setRecipe(initial);setLines([colleagues[0]]);setEditing(null);setTime(0);setPaid([]);change('mix')
  }
  const edit=(item?:Line)=>{
    setRecipe(item||initial)
    setEditing(item?.id??null)
    change('mix')
  }
  const submit=()=>{
    setLines(save(lines,recipe,editing))
    setEditing(null)
    change('cart')
  }
  return <main className={'sip-app sip-'+stage} ref={root} tabIndex={-1}>
    <header className="sip-head">
      <div className="sip-logo"><Badge/>三時茶務</div>
      <span className="sip-branch"><MapPin size={16}/>中山北店　門市自取</span>
      <button aria-label="重設展示版" className="sip-reset" onClick={reset}><RotateCcw size={15}/>重設<span>展示版</span></button>
      {mix?<button className="sip-bag" onClick={()=>{setEditing(null);change('cart')}}>
        <ShoppingBag size={18}/>{editing?'取消修改':'團單'} <b>{cups(lines)}</b>
      </button>:!ordered&&<button className="sip-bag" onClick={()=>cart?edit():change('cart')}><ArrowLeft size={17}/>{cart?'再調一杯':'返回團單'}</button>}
    </header>
    <div className="sip-layout">
      <div className="sip-picture">
        <Landscape/>
        <div className="sip-current">
          <Glass recipe={recipe}/>
        </div>
        {mix&&<div className="sip-caption"><b>{drink(recipe)}</b><span>{details(recipe).split('、').slice(0,3).join('、')}{recipe.extras.length>0&&<><br/>{recipe.extras.map(e=>toppings[e].name).join('、')}</>}</span></div>}
        <span className="sip-roman" aria-hidden>三時茶務　・　臺灣茶</span>
      </div>
      <section className="sip-order" aria-label={mix?'調製飲品':'辦公室團單'}>
        {mix?<Mixing recipe={recipe} change={setRecipe} submit={submit} editing={lines.find(r=>r.id===editing)}/>:
        <>
          {ordered?<div className="sip-ticket">
            <div className="sip-status" role="status">
              {making?<Clock/>:ready?<BellRing/>:<Check/>}
              <h1>{making?'正在製作':ready?'可以取餐了':'已取餐'}</h1>
            </div>
            <p>中山北店　{times[time]} 自取</p>
            <div className="sip-code">取餐號碼 <b>T 031</b></div>
          </div>:<>
            <div className="sip-title"><h1>{cart?'辦公室團單':'核對分帳'}</h1><span>{people.length} 人・{cups(lines)} 杯</span></div>
            <p className="sip-note">{cart?'中山北店自取，可模擬同事陸續跟團。':'中山北店自取，送出後由你代墊，再向同事收款。'}</p>
          </>}
          {!lines.length&&<div className="sip-empty"><CupSoda size={36}/>團單裡還沒有飲料</div>}
          {people.map(name=>{
            const items=lines.filter(r=>r.owner===name)
            const collected=paid.includes(name)
            return <section className="sip-person" key={name}>
              <h2>{name}
                {ordered&&name!=='我'&&<button className="sip-payment" aria-pressed={collected} aria-label={name+(collected?'已收款':'待收款')}
                  onClick={()=>setPaid(collected?paid.filter(p=>p!==name):[...paid,name])}>
                  <span>{collected&&<Check size={14}/>}</span>{collected?'已收款':'待收款'}
                </button>}
                <b>${total(items)}</b>
              </h2>
              {items.map(item=><div className="sip-item" key={item.id}>
                <div><strong>{drink(item)} × {item.quantity}</strong><p>{details(item)}</p></div>
                <div>${subtotal(item)}</div>
                {cart&&<>
                  <button aria-label={'修改'+name+'的'+drink(item)} onClick={()=>edit(item)}><Pencil size={16}/></button>
                  <button aria-label={'刪除'+name+'的'+drink(item)} onClick={()=>setLines(lines.filter(r=>r!==item))}><Trash2 size={16}/></button>
                </>}
              </div>)}
            </section>
          })}
          {cart&&(guest?<button className="sip-invite" onClick={()=>setLines([...lines,guest])}>
            <UserPlus size={17}/>模擬{guest.owner}跟團<ChevronRight size={16}/>
          </button>:<p className="sip-note">三位同事都加入了團單。</p>)}
          {stage==='check'&&<Options title="自取時間" options={times} value={time} select={setTime}/>}
          <div className="sip-sum"><span>共 {cups(lines)} 杯　合計</span><b>NT${total(lines)}</b></div>
          {!cart&&<div className="sip-sum"><span>{ordered?'同事未付':'需向同事收取'}</span><b>{owing?'NT$'+owing:ordered?'已結清':'NT$0'}</b></div>}
          {!cart&&<p className="sip-note">展示版僅模擬團單、取餐及收款記錄，不會通知店家或實際扣款。</p>}
          <div className="sip-bar">
            {cart&&<>
              <button className="sip-secondary" onClick={()=>edit()}>再調一杯</button>
              <button className="sip-primary" disabled={!lines.length} onClick={()=>change('check')}>核對分帳<ArrowRight size={17}/></button>
            </>}
            {stage==='check'&&<button className="sip-primary" onClick={()=>change('making')}>送出模擬訂單　${total(lines)}<ArrowRight size={17}/></button>}
            {making&&<button className="sip-primary" onClick={()=>change('ready')}>模擬店員叫號<BellRing size={18}/></button>}
            {ready&&<button className="sip-primary" onClick={()=>change('done')}>確認已取餐<Check size={18}/></button>}
            {done&&<button className="sip-primary" onClick={reset}>重新開團<RotateCcw size={17}/></button>}
          </div>
        </>}
      </section>
    </div>
  </main>
}
