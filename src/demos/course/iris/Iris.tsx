import { useEffect, useRef, useState } from 'react'
import { Aperture, Check, ChevronLeft, ChevronRight, Grid3x3, Images, RotateCcw, X } from 'lucide-react'
import { advice, display, exposure, initial, missions, steps, type Dial, type Settings } from './optics'
import { camera } from './sensor'
import spring from './spring.webp'
import rotor from './rotor.webp'
import './iris.css'

const knobs = { aperture: '光圈', shutter: '快門', iso: '感光度' }
const guide = {
  aperture: 'F 值越小，進光越多，焦點以外的景物也越模糊。',
  shutter: '曝光時間越短，移動的物體越清楚，畫面越暗。',
  iso: 'ISO 每增加一倍，影像亮一級，顆粒也更明顯。',
}
type Shot = { id: number; settings: Settings; image: string }

function Wheel({ type, value, set }: { type: Dial; value: number; set: (v: number) => void }) {
  const options = steps[type]
  const index = options.indexOf(value)
  const title = knobs[type]
  return (
    <div className="ir-wheel">
      <div><span>{title}</span><b>{display(type, value)}</b></div>
      <div>
        <button aria-label={'上一級' + title} disabled={!index} onClick={() => set(options[index - 1])}><ChevronLeft /></button>
        <div className="ir-notch">
          <div aria-hidden="true">
            {options.map((n, i) => <span key={n} style={{ left: i / (options.length - 1) * 100 + '%' }} className={i === index ? 'ir-on' : ''}>{n}</span>)}
          </div>
          <input aria-label={title} type="range" value={index} min={0} max={options.length - 1} step={1}
            aria-valuetext={display(type, value)} onChange={e => set(options[Number(e.target.value)])} />
        </div>
        <button aria-label={'下一級' + title} disabled={index === options.length - 1} onClick={() => set(options[index + 1])}><ChevronRight /></button>
      </div>
    </div>
  )
}

function Meter({ ev }: { ev: number }) {
  const value = Math.abs(ev) < .05 ? '0.0' : (ev > 0 ? '+' : '') + ev.toFixed(1)
  return (
    <div className="ir-meter" aria-label={'曝光差 ' + value}>
      <div>{['−3','2','1','0','1','2','+3'].map((v, i) => <span key={i}>{v}</span>)}
        <i style={{ left: Math.min(100, Math.max(0, (ev + 3) * 100 / 6)) + '%' }} />
      </div>
      <b>{value} EV</b>
    </div>
  )
}

function Album({ shots, close }: { shots: Shot[]; close: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const [pick, setPick] = useState(shots.slice(-2))
  useEffect(() => { modal.current?.showModal() }, [])
  return (
    <dialog ref={modal} className="ir-album" aria-label="相片比較" onClose={close}>
      <header><b>相片比較</b><button aria-label="關閉" onClick={() => modal.current?.close()}><X /></button></header>
      <div>
        {pick.map(({ id, image, settings: s }) => (
          <figure key={id}>
            <img src={image} alt={'底片 ' + id} />
            <figcaption>#{id}　F{s.aperture}　1/{s.shutter}　ISO {s.iso}　{s.near ? '風車' : '屋瓦'}</figcaption>
          </figure>
        ))}
        {pick.length === 1 && <p>再拍一張，就能比較兩次設定的差異。</p>}
      </div>
      <footer>
        {shots.map(shot => (
          <button key={shot.id} aria-pressed={pick.includes(shot)} disabled={pick.includes(shot)}
            aria-label={'比較底片 ' + shot.id} onClick={() => setPick([...pick.slice(-1), shot])}>
            <img alt="" src={shot.image} />#{shot.id}
          </button>
        ))}
      </footer>
      <p>保留最近六張。點選其他底片，替換較早選取的相片。</p>
    </dialog>
  )
}

export default function Iris() {
  const [s, set] = useState(initial)
  const [album, setAlbum] = useState(false)
  const [shots, setShots] = useState<Shot[]>([])
  const [dial, setDial] = useState<Dial>('aperture')
  const [mission, select] = useState(0)
  const [passed, setPassed] = useState<number[]>([])
  const [result, setResult] = useState('')
  const [grid, setGrid] = useState(false)
  const [ready, setReady] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const expose = useRef<ReturnType<typeof camera> | null>(null)
  useEffect(() => {
    let live = true
    const layers = [spring, rotor].map(path => {
      const image = new Image()
      image.src = path
      return image
    })
    Promise.all(layers.map(image => image.decode?.())).then(() => {
      if (live && canvas.current && layers.every(layer => layer.naturalWidth)) {
        expose.current = camera(canvas.current, layers[0], layers[1])
        setReady(true)
      }
    }).catch(() => { if (live) setResult('取景失敗，請重新整理。') })
    return () => { live = false }
  }, [])
  useEffect(() => {
    if (ready) expose.current?.(s)
  }, [s, ready])
  function change(next: Settings) {
    set(next)
    setResult('')
  }
  function reset() {
    change(initial)
    setDial('aperture')
    setPassed([])
    setGrid(false)
    select(0)
    setShots([])
  }
  function capture() {
    const id = (shots.at(-1)?.id ?? 0) + 1
    const image = canvas.current!.toDataURL('image/webp', .95)
    setShots([...shots.slice(-5), { id, settings: s, image }])
    const tip = advice(mission, s)
    const success = passed.includes(mission) ? passed : [...passed, mission]
    if (!tip) setPassed(success)
    setResult('已拍攝 #' + id + '　' + (tip ?? (success.length === 3 ? '全部任務完成！' : '任務完成！可以挑戰下一題。')))
  }
  const current = missions[mission]
  const ev = exposure(s)
  return (
    <div className="iris">
      <div className="ir-wrap">
        <header>
          <h1><Aperture /> Iris <small>入鏡</small></h1><span>曝光教室　展示版</span>
          <button onClick={() => setAlbum(true)} disabled={!shots.length}><Images />相片比較 {shots.length || ''}</button>
          <button onClick={reset}><RotateCcw />重來</button>
        </header>
        <main>
          <div className="ir-camera">
            <div className="ir-screen">
              <canvas width="1080" height="720" ref={canvas} aria-label="取景器，左邊為紙風車，右邊是遠處的屋瓦" />
              {grid && <div className="ir-thirds" />}
              <div className="ir-osd">
                <b>M</b><span>50 mm</span>
                <button onClick={() => setGrid(!grid)} aria-pressed={grid} aria-label="三分格線"><Grid3x3 /></button>
              </div>
              <div className="ir-targets">
                {[true, false].map(near => (
                  <button key={String(near)} aria-label={near ? '對焦風車' : '對焦屋瓦'} aria-pressed={s.near === near}
                    onClick={() => change({ ...s, near })}><i /></button>
                ))}
              </div>
              <div className="ir-hud"><span>AF-S　{s.near ? '風車' : '屋瓦'}</span><Meter ev={ev} /></div>
            </div>
            <div className="ir-gear">
              {(Object.keys(steps) as Dial[]).map(type => (
                <Wheel key={type} type={type} value={s[type]}
                  set={value => { setDial(type); change({ ...s, [type]: value }) }} />
              ))}
              <div className="ir-shoot">
                <button aria-label="查看底片" disabled={!shots.length} onClick={() => setAlbum(true)}>
                  {shots.length > 0 ? <img key={shots.at(-1)!.id} src={shots.at(-1)!.image} alt="" /> : <Images />}
                </button>
                <span>{Math.abs(ev) <= .33 ? '曝光適中' : ev > 0 ? '曝光過度' : '曝光不足'}</span>
                <button disabled={!ready} onClick={capture}>拍攝</button>
              </div>
            </div>
          </div>
          <div className="ir-guide">
            <nav aria-label="拍攝任務">
              {missions.map(({ name }, i) => (
                <button key={name} aria-pressed={mission === i} onClick={() => { select(i); setResult('') }}>
                  <small>{passed.includes(i) ? <Check /> : '0' + (i + 1)}</small>{name}
                </button>
              ))}
            </nav>
            <div>
              <strong>{current.goal}</strong>
              <p role="status">{result || guide[dial]}</p>
            </div>
            <details key={mission}>
              <summary>建議設定</summary>
              <p>{current.sample}</p>
            </details>
          </div>
        </main>
        {album && <Album shots={shots} close={() => setAlbum(false)} />}
      </div>
    </div>
  )
}
