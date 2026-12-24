import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, Box, Check, ChevronLeft, ChevronRight, Columns3, Grid2x2, Minus, Plus, RotateCcw, Undo2, X } from 'lucide-react'
import { finishes, frames, get, ids, modify, money, quotation, quote, scale, start, types, type Cabinet } from './cabinet'
import './modu.css'

function Fallback({ fail }: { fail: () => void }) {
  useEffect(() => { fail() }, [fail])
  return <span>正在切換正面圖…</span>
}

const Model = lazy(() => import('./CabinetStage').catch(() => ({ default: Fallback })))

function Shell({ type }: { type: number }) {
  return (
    <svg viewBox="0 0 52 36" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true">
      <rect x="2" y="2" width="48" height="32" rx="1" />
      {type < 2 ? <>
        <path d="M8 7H44V28H8Z M2 2L8 7 M50 2L44 7 M50 34L44 28 M2 34L8 28" />
        {type === 1 && <path d="M2 18H50" strokeWidth="3" />}
      </> : type === 2 ? <path d="M20 8H32 M8 31L25 8L44 31" strokeDasharray="3 2" /> :
        <path d="M2 18H50 M20 9H32 M20 26H32" />}
    </svg>
  )
}

function Front({ spec, active, choose }: { spec: Cabinet; active?: string; choose?: (id: string) => void }) {
  return (
    <div className="mo-front" aria-label="正面配置" style={{ gridTemplateColumns: 'repeat(' + spec.columns + ',1fr)', aspectRatio: spec.width * spec.columns / (37 * spec.rows), borderColor: spec.frame ? '#262624' : '#a5a6a2' }}>
      {ids(spec).map(id => {
        const cell = get(spec, id)
        const name = id + ' ' + types[cell.type].name + ' ' + finishes[cell.finish].name
        const style = { backgroundColor: finishes[cell.finish].hex }
        const body = <><Shell type={cell.type} /><span>{id}</span></>
        return choose ? (
          <button style={style} aria-label={name} key={id} aria-pressed={active === id} onClick={() => choose(id)}>{body}</button>
        ) : <div key={id} style={style} title={name}>{body}</div>
      })}
    </div>
  )
}

function Stepper({ name, n, max, min, set }: { name: string; n: number; max: number; min: number; set: (n: number) => void }) {
  return (
    <div className="mo-step">
      <button aria-label={'減少' + name} disabled={n === min} onClick={() => set(n - 1)}><Minus /></button>
      <span>{n} {name}</span>
      <button aria-label={'增加' + name} disabled={n === max} onClick={() => set(n + 1)}><Plus /></button>
    </div>
  )
}

function Choice({ title, options, value, set }: { title: string; options: string[]; value: number; set: (value: number) => void }) {
  return (
    <div className="mo-choice" role="group" aria-label={title}>
      <span>{title}</span>
      {options.map((option, i) => (
        <button key={option} aria-pressed={i === value} onClick={() => set(i)}>{option}</button>
      ))}
    </div>
  )
}

function download(spec: Cabinet) {
  const url = URL.createObjectURL(new Blob([quotation(spec)], { type: 'text/html;charset=UTF-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'MODU-' + spec.columns + 'x' + spec.rows + '.html'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

function Summary({ spec }: { spec: Cabinet }) {
  const { lines, total, frame } = quote(spec)
  return <>
    <Front spec={spec} />
    <p>{scale(spec)}</p>
    <div className="mo-line"><span>{frames[spec.frame]}框架與腳座</span><span>{money(frame)}</span></div>
    {lines.map(l => <div className="mo-line" key={l.key}><span>{l.key}　{l.item}</span><span>{money(l.price)}</span></div>)}
    <h3>NT$ {money(total)}</h3>
  </>
}

export default function Modu() {
  const [spec, setSpec] = useState(start)
  const [id, setId] = useState('B2')
  const [flat, setFlat] = useState(false)
  const [failed, setFailed] = useState(() => !window.WebGL2RenderingContext)
  const [open, setOpen] = useState(false)
  const [home, setHome] = useState(0)
  const [history, save] = useState<Cabinet[]>([])
  const [reference, remember] = useState<Cabinet>()
  const [show, reveal] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const parts = ids(spec)
  const active = parts.includes(id) ? id : parts[0]
  const cell = get(spec, active)
  const cost = quote(spec)
  const diff = reference ? cost.total - quote(reference).total : 0
  const plan = flat || failed
  useEffect(() => { if (show) dialog.current?.showModal() }, [show])

  function choose(key: string) {
    setId(key)
    setOpen(false)
  }
  function change(next: Cabinet) {
    if (JSON.stringify(next) === JSON.stringify(spec)) return
    save([...history.slice(-39), spec])
    setSpec(next)
    setOpen(false)
  }
  function undo() {
    if (!history.length) return
    setSpec(history[history.length - 1])
    save(history.slice(0, -1))
    setOpen(false)
  }
  function reset() {
    change(start)
    choose('B2')
    setHome(n => n + 1)
    setFlat(false)
  }
  return <div className="modu">
    <header>
      <h1><svg viewBox="0 0 40 31" fill="currentColor" aria-hidden="true"><path d="M0 0h10v31H0zm15 0h10v31H15zm15 0h10v31H30z" /></svg>MODU<span>合間</span></h1>
      <span>模組家具　展示版</span>
      <button onClick={undo} disabled={!history.length}><Undo2 />復原</button>
      <button onClick={reset}><RotateCcw />重設</button>
    </header>
    <main>
      <section className="mo-show">
        <div className="mo-ruler">
          <strong>{scale(spec)}</strong>
          <span>寬 × 高 × 深</span><span className="mo-mobile-price">NT$ {money(cost.total)}</span>
        </div>
        <div className="mo-stage">
          {plan ? <Front spec={spec} active={active} choose={choose} /> :
            <Suspense fallback={<span>正在組裝…</span>}>
              <Model spec={spec} selected={active} open={open} home={home} choose={choose} fail={() => setFailed(true)} />
            </Suspense>}
        </div>
        <div className="mo-tools">
          <span>{plan ? '點選格位編輯' : '拖曳旋轉，點選格位編輯'}</span>
          {!plan && <button onClick={() => setHome(n => n + 1)}>回正</button>}
          {!failed && <button onClick={() => { setFlat(!flat); setOpen(false) }}>
            {flat ? <><Box />立體</> : <><Grid2x2 />正面圖</>}
          </button>}
        </div>
      </section>
      <section className="mo-inspector" aria-label="模組設定">
        <div className="mo-module">
          <h2>格位 {active}</h2>
          {!plan && cell.type >= 2 && <button aria-pressed={open} onClick={() => setOpen(!open)}>{open ? '收合' : '打開'}{types[cell.type].name}</button>}
          <button aria-label="上一格" onClick={() => choose(parts[(parts.indexOf(active) + parts.length - 1) % parts.length])}><ChevronLeft /></button>
          <button aria-label="下一格" onClick={() => choose(parts[(parts.indexOf(active) + 1) % parts.length])}><ChevronRight /></button>
        </div>
        <div className="mo-kinds">
          {types.map((item, type) => (
            <button key={item.name} aria-pressed={type === cell.type} onClick={() => change(modify(spec, active, { type }))}><Shell type={type} />{item.name}</button>
          ))}
        </div>
        <p>面材　{finishes[cell.finish].name}</p>
        <div className="mo-swatches">
          {finishes.map(({ name, hex }, finish) => (
            <button key={name} title={name} aria-pressed={cell.finish === finish} aria-label={name}
              style={{ backgroundColor: hex }} onClick={() => change(modify(spec, active, { finish }))}>
              {cell.finish === finish && <Check />}
            </button>
          ))}
        </div>
        <div className="mo-size">
          <h2>整體配置</h2>
          <div>
            <Stepper name="列" n={spec.columns} min={1} max={5} set={columns => change({ ...spec, columns })} />
            <Stepper name="層" n={spec.rows} min={1} max={4} set={rows => change({ ...spec, rows })} />
          </div>
          <Choice title="單格寬度" options={['40 cm', '60 cm']} value={Number(spec.width === 60)} set={i => change({ ...spec, width: i ? 60 : 40 })} />
          <Choice title="櫃身深度" options={['30 cm', '40 cm']} value={Number(spec.depth === 40)} set={i => change({ ...spec, depth: i ? 40 : 30 })} />
          <Choice title="框架" options={frames} value={spec.frame} set={frame => change({ ...spec, frame })} />
        </div>
        <div className="mo-total">
          <strong aria-live="polite">NT$ {money(cost.total)}</strong>
          <button onClick={() => remember(spec)} disabled={reference === spec}>
            {reference === spec ? '已暫存' : reference ? '更新暫存' : '暫存比較'}
          </button>
          <button onClick={() => reveal(true)}><Columns3 />{reference ? '比較估價' : '查看估價'}</button>
        </div>
      </section>
    </main>
    {show && <dialog ref={dialog} className="mo-sheet" onClose={() => reveal(false)} aria-label="估價明細">
      <header><h2>估價明細</h2><button aria-label="關閉" onClick={() => dialog.current?.close()}><X /></button></header>
      <div className="mo-pair">
        <section><h3>目前配置</h3><Summary spec={spec} />
          <button onClick={() => download(spec)}><ArrowDownToLine />匯出估價單</button>
        </section>
        {reference && <section><h3>暫存配置</h3><Summary spec={reference} />
          <button onClick={() => { change(reference); dialog.current?.close() }}>套用暫存</button>
        </section>}
      </div>
      {reference && <p>{diff ? '目前配置比暫存配置' + (diff > 0 ? '多' : '少') + ' NT$ ' + money(Math.abs(diff)) : '兩種配置同價'}</p>}
      <small>含稅試算，未含安裝、運送與陳設品。估價單可用瀏覽器開啟列印。</small>
    </dialog>}
  </div>
}
