import { useLayoutEffect, useState } from 'react'
import { ArrowRight, Check, MapPin, Plus, X } from 'lucide-react'
import { intakeProblem, marks, slots, vehicles, views, type Job, type Mark } from './orders'
import { nextPage, type Scope } from './Garage'

const px = (n: number) => Math.round(Math.max(3, Math.min(97, n)))
// Both profiles use the distance from the front bumper. Coordinates
// are percentages of the displayed photograph, never page pixels.
function area(m: Mark, car: number) {
  const { y } = m
  if (m.view === 0) {
    if (y < 11 || y > 90) return y < 50 ? '右後視鏡' : '左後視鏡'
    return m.x < 26 ? '引擎蓋' : m.x < 42 ? '前擋' : m.x < 79 ? '車頂' : '尾門'
  }
  const x = m.view === 1 ? m.x : 100 - m.x
  const side = m.view === 1 ? '左' : '右'
  if (y > 64 && Math.abs(x - (car === 0 ? 21 : 18)) < 8) return side + '前輪'
  if (y > 64 && Math.abs(x - 81) < 8) return side + '後輪'
  if (y < 38 && x > 30 && x < 80) return side + (x < 56 ? '前車窗' : '後車窗')
  return (
    side +
    (x < 14
      ? '前保桿'
      : x < 30
        ? '前葉子板'
        : x < 55
          ? '前車門'
          : x < 79
            ? '後車門'
            : x < 90
              ? '後葉子板'
              : '後保桿')
  )
}
function onBody(m: Mark, car: number) {
  const { y } = m,
    x = m.view === 2 ? 100 - m.x : m.x
  if (!m.view) {
    const mirror = Math.abs(x - 35) < 4 && y > 6 && y < 95
    const body = x > (car ? 5 : 10) && x < (car ? 95 : 88) && y > 15 && y < 86
    return mirror || body
  }
  const wheel = Math.abs(x - (car ? 18 : 21)) < 8 || Math.abs(x - 81) < 8
  const roof = x < 12 ? 53 : x < 28 ? 40 : x < 44 ? 40 - (x - 28) * 1.5 : x < 81 ? 16 : 23 + (x - 81) * 1.5
  return x > (car ? 3 : 6) && x < (car ? 97 : 94) && y > roof && y < (wheel ? 88 : 76)
}
export function Condition({
  j,
  apply,
  pending,
}: {
  j: Job
  apply?: Scope['apply']
  pending?: (v: boolean) => void
}) {
  const car = vehicles[j.car]
  const [view, change] = useState(0)
  const [kind, select] = useState(0)
  const [selected, choose] = useState<number>()
  const [cursor, point] = useState<Mark>()
  useLayoutEffect(() => pending?.(!!cursor), [cursor, pending])
  const editable = apply && !j.received
  const allowed = cursor && onBody(cursor, j.car)
  function add(mark: Mark) {
    if (editable && onBody(mark, j.car) && apply({ type: 'mark', job: j.id, mark })) {
      choose(j.marks.length)
      point(undefined)
    }
  }
  const img = <img key={view} draggable={false} src={car.photos[view]} alt={car.name + '・' + views[view]} />
  return (
    <section className="la-condition">
      <div className="la-title">
        <h1>進場車況</h1>
        <div className="la-tabs">
          {views.map((name, i) => (
            <button
              key={i}
              aria-pressed={i === view}
              onClick={() => {
                change(i)
                point(undefined)
                choose(undefined)
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="la-inspect">
        {editable ? (
          <button
            className="la-photo"
            aria-label="在車身照片標記位置"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect()
              if (!e.detail && cursor) {
                add({ ...cursor, kind })
                return
              }
              const m = {
                view,
                kind,
                x: e.detail ? px(((e.clientX - r.left) * 100) / r.width) : 50,
                y: e.detail ? px(((e.clientY - r.top) * 100) / r.height) : 50,
              }
              point(m)
              choose(undefined)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') point(undefined)
              if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.key)) return
              e.preventDefault()
              point({
                view,
                kind,
                x: px((cursor?.x ?? 50) + (e.key === 'ArrowRight' ? 2 : e.key === 'ArrowLeft' ? -2 : 0)),
                y: px((cursor?.y ?? 50) + (e.key === 'ArrowDown' ? 2 : e.key === 'ArrowUp' ? -2 : 0)),
              })
            }}
          >
            {img}
          </button>
        ) : (
          img
        )}
        {j.marks.map(
          (m, i) =>
            m.view === view && (
              <button
                key={i}
                className="la-pin"
                style={{ left: m.x + '%', top: m.y + '%' }}
                aria-pressed={i === selected}
                aria-label={'查看記號 ' + (i + 1) + ' ' + marks[m.kind]}
                onClick={() => {
                  choose(i)
                  point(undefined)
                }}
              >
                {i + 1}
              </button>
            ),
        )}
        {cursor && (
          <i className="la-pin la-current" style={{ left: cursor.x + '%', top: cursor.y + '%' }}>
            <Plus size={17} />
          </i>
        )}
      </div>
      {editable && (
        <div className="la-marking">
          {cursor ? (
            <>
              {allowed && <span>{area(cursor, j.car)}</span>}
              <select aria-label="外觀狀況" value={kind} onChange={(e) => select(Number(e.target.value))}>
                {marks.map((name, i) => (
                  <option key={i} value={i}>
                    {name}
                  </option>
                ))}
              </select>
              <button
                className="la-action"
                disabled={!allowed || j.marks.length >= 16}
                onClick={() => add({ ...cursor, kind })}
              >
                <Check size={16} />
                加入記號
              </button>
              <button onClick={() => point(undefined)}>取消</button>
            </>
          ) : (
            <p>
              <MapPin size={16} /> 點照片標記外觀，或用方向鍵定位後按 Enter。
            </p>
          )}
          {cursor && !allowed && <span role="alert">請在車身範圍內標記。</span>}
          {j.marks.length >= 16 && <span>已達 16 處上限。</span>}
        </div>
      )}
      <div className="la-marks">
        {j.marks.map((m, i) => (
          <div key={i} data-selected={selected === i}>
            <button
              onClick={() => {
                change(m.view)
                choose(i)
                point(undefined)
              }}
            >
              <b>{i + 1}</b>
              {area(m, j.car)}・{marks[m.kind]}
            </button>
            {editable && (
              <button
                aria-label={'刪除記號 ' + (i + 1)}
                onClick={() => {
                  apply({ job: j.id, type: 'remove', index: i })
                  choose(undefined)
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>
        ))}
      </div>
      {!j.marks.length && <p>目前沒有車身記號。</p>}
    </section>
  )
}
export default function Intake({ j, go, apply }: Scope) {
  const [placing, pending] = useState(false)
  const v = j.intake
  function patch(p: Partial<typeof v>) {
    apply({ job: j.id, type: 'edit', intake: { ...v, ...p } })
  }
  const issue = placing ? '請先加入或取消照片上的新記號。' : intakeProblem(v, j.minimum)
  return (
    <div className="la-split">
      <Condition j={j} apply={apply} pending={pending} />
      <section className="la-intake">
        <h2>接車紀錄</h2>
        <label>
          進場里程（km）
          <input
            inputMode="numeric"
            maxLength={7}
            value={v.km}
            readOnly={j.received}
            onChange={(e) => patch({ km: e.target.value })}
          />
        </label>
        <button className="la-small" onClick={() => go('history')}>
          上次進場 {j.minimum.toLocaleString('en-US')} km　查看車歷 ↗
        </button>
        <div className="la-fuel">
          <span>剩餘油量　{v.fuel}/8</span>
          <div>
            {Array.from({ length: 9 }, (_, i) => (
              <button
                key={i}
                disabled={j.received}
                data-filled={v.fuel >= i}
                aria-label={'油量 ' + i + '/8'}
                aria-pressed={v.fuel === i}
                onClick={() => patch({ fuel: i })}
              >
                {i === 0 ? 'E' : i === 8 ? 'F' : <i />}
              </button>
            ))}
          </div>
        </div>
        <label>
          約定交車時間
          <select disabled={j.received} value={v.due} onChange={(e) => patch({ due: e.target.value })}>
            {slots.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          車主描述
          <textarea
            rows={3}
            maxLength={150}
            value={v.note}
            readOnly={j.received}
            onChange={(e) => patch({ note: e.target.value })}
          />
        </label>
        {issue && <p role="alert">{issue}</p>}
        {j.received ? (
          <button className="la-action" onClick={() => go(nextPage(j))}>
            回到工單進度
            <ArrowRight size={18} />
          </button>
        ) : (
          <button
            className="la-action"
            disabled={!!issue}
            onClick={() => apply({ job: j.id, type: 'receive' }) && go('estimate')}
          >
            確認接車並估價
            <ArrowRight size={18} />
          </button>
        )}
        <small>{j.received ? '接車資料已封存。' : '確認後封存車況，記號不計入費用。'}</small>
      </section>
    </div>
  )
}
