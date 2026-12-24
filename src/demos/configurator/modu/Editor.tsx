import { type CSSProperties, lazy, useState, Suspense, useEffect } from 'react'
import { Box, Check, ChevronLeft, ChevronRight, Grid2x2, Minus, Plus, ArrowRight } from 'lucide-react'
import { finishes, frames, get, ids, modify, money, scale, types, type Cabinet } from './cabinet'
import { invoice, presets, fields, analyse, improve, type Design, type Space } from './planner'
import { Drawing } from './Drawings'

function Fallback({ fail }: { fail: () => void }) {
  useEffect(() => {
    fail()
  }, [fail])
  return <span>正在切換正面圖…</span>
}

const Model = lazy(() => import('./CabinetStage').catch(() => ({ default: Fallback })))

function Shell({ type }: { type: number }) {
  return (
    <svg viewBox="0 0 52 36" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true">
      <rect x="2" y="2" width="48" height="32" rx="1" />
      {type < 2 ? (
        <>
          <path d="M8 7H44V28H8Z M2 2L8 7 M50 2L44 7 M50 34L44 28 M2 34L8 28" />
          {type === 1 && <path d="M2 18H50" strokeWidth="3" />}
        </>
      ) : type === 2 ? (
        <path d="M20 8H32 M8 31L25 8L44 31" strokeDasharray="3 2" />
      ) : (
        <path d="M2 18H50 M20 9H32 M20 26H32" />
      )}
    </svg>
  )
}

export function Front({
  spec,
  active,
  choose,
}: {
  spec: Cabinet
  active?: string
  choose?: (id: string) => void
}) {
  return (
    <div
      className="mo-front"
      aria-label="正面配置"
      style={
        {
          '--mo-ratio': (spec.width * spec.columns) / (37 * spec.rows),
          gridTemplateColumns: 'repeat(' + spec.columns + ',1fr)',
          aspectRatio: (spec.width * spec.columns) / (37 * spec.rows),
          borderColor: spec.frame ? '#262624' : '#a5a6a2',
        } as CSSProperties
      }
    >
      {ids(spec).map((id) => {
        const cell = get(spec, id)
        const name = id + ' ' + types[cell.type].name + ' ' + finishes[cell.finish].name
        const style = { backgroundColor: finishes[cell.finish].hex }
        const body = (
          <>
            <Shell type={cell.type} />
            <span>{id}</span>
          </>
        )
        return choose ? (
          <button
            style={style}
            aria-label={name}
            key={id}
            aria-pressed={active === id}
            onClick={() => choose(id)}
          >
            {body}
          </button>
        ) : (
          <div key={id} style={style} title={name}>
            {body}
          </div>
        )
      })}
    </div>
  )
}

function Stepper({
  name,
  n,
  max,
  min,
  set,
}: {
  name: string
  n: number
  max: number
  min: number
  set: (n: number) => void
}) {
  return (
    <div className="mo-step">
      <button aria-label={'減少' + name} disabled={n === min} onClick={() => set(n - 1)}>
        <Minus />
      </button>
      <span>
        {n} {name}
      </span>
      <button aria-label={'增加' + name} disabled={n === max} onClick={() => set(n + 1)}>
        <Plus />
      </button>
    </div>
  )
}

function Choice({
  title,
  options,
  value,
  set,
}: {
  title: string
  options: string[]
  value: number
  set: (value: number) => void
}) {
  return (
    <div className="mo-choice" role="group" aria-label={title}>
      <span>{title}</span>
      {options.map((option, i) => (
        <button key={option} aria-pressed={i === value} onClick={() => set(i)}>
          {option}
        </button>
      ))}
    </div>
  )
}

export type Mode = 'model' | 'front' | 'elevation' | 'plan'
type StageProps = {
  design: Design
  editing: boolean
  active: string
  choose: (id: string) => void
  mode: Mode
  show: (m: Mode) => void
  home: number
  reset: () => void
  open: boolean
  failed: boolean
  fail: () => void
}
export function Stage({
  design,
  editing,
  active,
  choose,
  mode,
  show,
  home,
  reset,
  open,
  failed,
  fail,
}: StageProps) {
  const [room, setRoom] = useState(true)
  const spec = design.c
  const visual = mode === 'model' && !failed
  const flat = mode === 'front' || (mode === 'model' && failed)
  const drawing = !visual && !flat
  return (
    <section className="mo-show" data-room={visual && room} data-drawing={drawing}>
      <div className="mo-ruler">
        <strong>{scale(spec)}</strong>
        <span>寬 × 高 × 深</span>
        <span className="mo-mobile-price">NT$ {money(invoice(design).total)}</span>
      </div>
      {visual && (
        <div className="mo-context">
          <button aria-pressed={room} onClick={() => setRoom(true)}>
            展間
          </button>
          <button aria-pressed={!room} onClick={() => setRoom(false)}>
            單品
          </button>
        </div>
      )}
      <div className="mo-stage">
        {drawing ? (
          <Drawing design={design} plan={mode === 'plan'} active={active} />
        ) : flat ? (
          <Front spec={spec} active={active} choose={choose} />
        ) : (
          <Suspense fallback={<span>正在組裝…</span>}>
            <Model
              editing={editing}
              spec={spec}
              space={design.space}
              room={room}
              selected={active}
              open={open}
              home={home}
              choose={choose}
              fail={fail}
            />
          </Suspense>
        )}
      </div>
      <div className="modu-tools">
        <span>{drawing ? '尺寸示意・cm' : flat ? '點選格位編輯' : '拖曳旋轉，點選格位編輯'}</span>
        {visual && <button onClick={reset}>回正</button>}
        {!failed && (
          <button aria-pressed={visual} onClick={() => show('model')}>
            <Box />
            立體
          </button>
        )}
        <button aria-pressed={flat} onClick={() => show('front')}>
          <Grid2x2 />
          正面圖
        </button>
        <button aria-pressed={mode === 'elevation'} onClick={() => show('elevation')}>
          立面尺寸
        </button>
        <button aria-pressed={mode === 'plan'} onClick={() => show('plan')}>
          俯視圖
        </button>
      </div>
    </section>
  )
}

type EditProps = {
  spec: Cabinet
  active: string
  change: (c: Cabinet) => void
  choose: (id: string) => void
  plan: boolean
  open: boolean
  setOpen: (v: boolean) => void
}
export function Edit({ spec, active, change, choose, plan, open, setOpen }: EditProps) {
  const parts = ids(spec)
  const cell = get(spec, active)
  return (
    <>
      <div className="mo-module">
        <h2>格位 {active}</h2>
        {!plan && cell.type >= 2 && (
          <button aria-pressed={open} onClick={() => setOpen(!open)}>
            {open ? '收合' : '打開'}
            {types[cell.type].name}
          </button>
        )}
        <button
          aria-label="上一格"
          onClick={() => choose(parts[(parts.indexOf(active) + parts.length - 1) % parts.length])}
        >
          <ChevronLeft />
        </button>
        <button aria-label="下一格" onClick={() => choose(parts[(parts.indexOf(active) + 1) % parts.length])}>
          <ChevronRight />
        </button>
      </div>
      <div className="mo-kinds">
        {types.map((item, type) => (
          <button
            key={item.name}
            aria-pressed={type === cell.type}
            onClick={() => change(modify(spec, active, { type }))}
          >
            <Shell type={type} />
            {item.name}
          </button>
        ))}
      </div>
      <p>面材　{finishes[cell.finish].name}</p>
      <div className="mo-swatches">
        {finishes.map(({ name, hex }, finish) => (
          <button
            key={name}
            title={name}
            aria-pressed={cell.finish === finish}
            aria-label={name}
            style={{ backgroundColor: hex }}
            onClick={() => change(modify(spec, active, { finish }))}
          >
            {cell.finish === finish && <Check />}
          </button>
        ))}
      </div>
      <div className="mo-size">
        <h2>整體配置</h2>
        <div>
          <Stepper
            name="列"
            n={spec.columns}
            min={1}
            max={5}
            set={(columns) => change({ ...spec, columns })}
          />
          <Stepper name="層" n={spec.rows} min={1} max={4} set={(rows) => change({ ...spec, rows })} />
        </div>
        <Choice
          title="單格寬度"
          options={['40 cm', '60 cm']}
          value={Number(spec.width === 60)}
          set={(i) => change({ ...spec, width: i ? 60 : 40 })}
        />
        <Choice
          title="櫃身深度"
          options={['30 cm', '40 cm']}
          value={Number(spec.depth === 40)}
          set={(i) => change({ ...spec, depth: i ? 40 : 30 })}
        />
        <Choice
          title="框架"
          options={frames}
          value={spec.frame}
          set={(frame) => change({ ...spec, frame })}
        />
      </div>
    </>
  )
}

type SpaceProps = {
  design: Design
  room: (s: Space) => void
  select: (c: Cabinet) => void
  edit: () => void
  alert: (message: string) => void
}
export function Measure({ design, room, select, edit, alert }: SpaceProps) {
  return (
    <div className="mo-room">
      <h2>留給櫃子的空間</h2>
      <p>先量可用淨空。還沒量過，可以用範例尺寸試排。</p>
      <div className="mo-values">
        {fields.map((f) => (
          <label key={f.key}>
            {f.title}
            <span>
              <input
                aria-label={f.title}
                type="number"
                inputMode="numeric"
                min={f.min}
                max={f.max}
                required
                key={design.space[f.key]}
                defaultValue={design.space[f.key]}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                }}
                onBlur={(e) => {
                  const el = e.currentTarget
                  if (el.validity.valid) room({ ...design.space, [f.key]: el.valueAsNumber })
                  else {
                    el.value = String(design.space[f.key])
                    alert(f.title + ' 請填 ' + f.min + ' 到 ' + f.max + ' 的整數，已恢復原值。')
                  }
                }}
              />
              <small>cm</small>
            </span>
          </label>
        ))}
      </div>
      <h3>從一款開始</h3>
      <div className="mo-presets">
        {presets.map(({ name, c }) => (
          <button
            key={name}
            aria-pressed={JSON.stringify(design.c) === JSON.stringify(c)}
            onClick={() => select(c)}
          >
            <div aria-hidden>
              <Front spec={c} />
            </div>
            <span>
              {name}
              <small>
                {c.columns} 列 × {c.rows} 層
              </small>
            </span>
          </button>
        ))}
      </div>
      <button className="mo-status" onClick={edit}>
        <span>{analyse(design).ok ? '目前配置符合淨空' : '有尺寸衝突，查看調整建議'}</span>
        <ArrowRight />
      </button>
    </div>
  )
}
type CheckProps = {
  design: Design
  change: (d: Design) => void
  show: (m: Mode) => void
  measure: () => void
}
export function Review({ design, change, show, measure }: CheckProps) {
  const { c } = design
  const { gaps, ok, conflicts, extension, front } = analyse(design)
  const fix = improve(design)
  return (
    <div className="mo-check">
      <h2>{ok ? '櫃體放得下' : '有尺寸需要調整'}</h2>
      <p>牆面左右各留 2 cm，頂部留 5 cm。前方要能拉開抽屜或放下門片，並保留通道。</p>
      <div className="mo-checks">
        {gaps.map((g, i) => (
          <button
            key={g.name}
            data-conflict={g.margin < 0}
            onClick={() => show(i === 2 ? 'plan' : 'elevation')}
          >
            <span>
              {g.name}
              <small>
                需要 {g.need} cm・實測 {g.have} cm
              </small>
            </span>
            <b>{g.margin < 0 ? '少 ' + -g.margin : '餘 ' + g.margin} cm</b>
            <ChevronRight />
          </button>
        ))}
      </div>
      <p>
        最大伸出 {extension} cm，開啟後{front >= 0 ? '剩 ' + front + ' cm' : '超出 ' + -front + ' cm'}。
        {conflicts.length > 0 ? '需調整 ' + conflicts.join('、') + '。' : ''}
      </p>
      {c.rows >= 3 && <p>高櫃加計防傾倒固定組，安裝前請確認牆面可固定。</p>}
      {fix ? (
        <div className="mo-proposal">
          <h3>建議配置</h3>
          <p>{fix.steps.join('，')}。</p>
          <button onClick={() => change(fix.next)}>
            套用建議
            <ArrowRight />
          </button>
        </div>
      ) : (
        !ok && (
          <p className="mo-error">
            最小櫃體連同預留至少要 44 cm 寬、52 cm 高及 {30 + design.space.aisle} cm 深。
          </p>
        )
      )}
      <button className="mo-subtle" onClick={measure}>
        修改空間尺寸
      </button>
    </div>
  )
}
