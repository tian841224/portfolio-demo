import { ArrowRight, ChevronDown, Check, Clock3 } from 'lucide-react'
import { chargeStart, choices, day, initial, schedule, schedules, sell, totals, type Device, type Reading, type Settings } from './energy'
import { kw, names, time } from './House'

export const reference=totals(day(initial))
const dollars=(v:number)=>Math.abs(v).toFixed(2)
export const balance=(v:number)=>v<-.005?'淨收入':'電費'
export const period=(start:number)=>time(start)+'–'+time(start+4)
export const delta=(n:number)=>Math.abs(n)<.005?'相同':(n<0?'少 ':'多 ')+dollars(n)+' 元'

type Props={
  current: Device
  settings: Settings
  now: Reading
  summary: typeof reference
  change:(s:Settings)=>void
}

function Charging({settings,change,summary}:Props) {
  const start=chargeStart(settings)
  const {plans,best}=schedules(settings)
  const save=summary.cost-best.cost
  return <>
    <div role="group" className="fl-modes" aria-label="充電排程">
      {[11,1,null].map((h,i)=><button key={i} aria-pressed={start===h}
        onClick={()=>change(h===null?{...settings,ev:2}:schedule(settings,h))}>
        {choices.ev[i]}<small>{h===null?'不充電':period(h)}</small>
      </button>)}
    </div>
    <label className="fl-custom"><Clock3 size={16}/>自訂開始
      <span>
        <select value={start??''} onChange={e=>change(schedule(settings,Number(e.target.value)))}>
          <option disabled value="">選時間</option>
          {plans.map(v=><option value={v.start} key={v.start}>{time(v.start)}</option>)}
        </select>
        <ChevronDown size={15}/>
      </span>
      <small>連充 4 小時，共 12 度</small>
    </label>
    {start===null?<p>本日暫停充電。需要用車時，可指定充電時段。</p>:
      save>=.005?<button className="fl-recommend" onClick={()=>change(schedule(settings,best.start))}>
        改成 {period(best.start)}，一天省 {dollars(save)} 元 <ArrowRight size={16}/>
      </button>:<p className="fl-saved"><Check size={17}/>已選最省時段，預計 {time(start+4)} 充完。</p>}
  </>
}

export function Control(props:Props){
  const {current,settings,change,summary,now}=props
  const hints={
    solar:'優先供家裡使用，多餘的電充進電池或賣回電網。',
    home:'節能可減少 25% 用電。待機仍保留 0.16 kW 基本用電。',
    pump:'節能可減少 30% 冷氣用電，關閉會停用整天。',
    battery:'自用優先可隨時供電。尖峰放電只在 16–22 時供電，至少保留 10% 電量。',
    grid:'目前每度買 '+now.price+' 元，賣 '+sell+' 元。時間電價在 16–22 時較貴。',
  }
  return <section className="fl-control" aria-label={names[current]+'設定'}>
    <h3>{current==='ev'?'電動車充電時段':names[current]+(current==='grid'?'計費方式':'設定')}
      <small>{current==='ev'?'切換時段看試算':'下方金額為全日差額'}</small>
    </h3>
    {current==='ev'?<Charging {...props}/>:<>
      <div className="fl-modes" role="group" aria-label={names[current]+'模式'}>
        {choices[current].map((name,i)=>{
          const option={...settings,[current]:i}
          return <button key={name} aria-pressed={settings[current]===i} onClick={()=>change(option)}>
            {name}
            <small>{settings[current]===i?'使用中':delta(totals(day(option)).cost-summary.cost)}</small>
          </button>
        })}
      </div>
      <p>{hints[current]}</p>
    </>}
  </section>
}

export function Comparison({summary,settings}:{summary:typeof reference,settings:Settings}){
  const diff=reference.cost-summary.cost
  const fields={load:'全屋用電',solar:'太陽能發電',bought:'買電',sold:'賣電',purchases:'買電費用',income:'賣電收入',cost:'淨支出'}
  const start=chargeStart(settings)
  return <section className="fl-compare">
    <h2>全日電費比較</h2>
    <div className="fl-result">
      <span>{Math.abs(diff)<.005?'與原設定相同':diff>0?'一天省下':'一天增加'}</span>
      <strong>NT$ {dollars(diff)}</strong>
    </div>
    <table>
      <thead><tr><th>項目</th><th>原設定</th><th>目前</th></tr></thead>
      <tbody>
        <tr><th>車位充電</th><td>{period(11)}</td><td>{start===null?'暫停':period(start)}</td></tr>
        {(Object.keys(fields) as (keyof typeof fields)[]).map(k=>{
          const price=k==='purchases'||k==='income'||k==='cost'
          const number=(v:number)=>price?v.toFixed(2):kw(v)
          return <tr key={k}><th>{fields[k]} <small>（{price?'元':'度'}）</small></th>
            <td>{number(reference[k])}</td><td>{number(summary[k])}</td></tr>
        })}
      </tbody>
    </table>
    <p>買電費用扣掉賣電收入就是淨支出。負數表示當天有淨收入。兩組皆從 40% 電量開始，以同一天的日照試算。</p>
  </section>
}
