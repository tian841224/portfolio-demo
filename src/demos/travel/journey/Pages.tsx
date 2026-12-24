import { useState } from 'react'
import {
  ArrowRight,
  Clock3,
  Footprints,
  Ticket,
  ChevronRight,
  CarFront,
  Check,
  Printer,
  Copy,
  ArrowUpRight,
} from 'lucide-react'
import {
  budget,
  dates,
  earlier,
  km,
  money,
  place,
  range,
  schedule,
  station,
  time,
  two,
  type Plan,
  type Row,
  type Action,
} from './itinerary'
import Atlas from './Atlas'
import { photo } from './photos'
import type { Dialog } from './Editor'
export type View = 'plan' | 'walk' | 'cost'
type Props = {
  plan: Plan
  day: number
  id: number
  save: (a: Action) => void
  show: (d: Dialog) => void
  go: (v: View, day?: number, id?: number, replace?: boolean) => void
}
function Travel({ row }: { row: Row }) {
  return (
    <span className="jc-leg">
      {row.v.taxi ? <CarFront size={15} /> : <Footprints size={14} />}
      {row.move.mode} {row.move.mins} 分{row.v.delay ? ' · 延後 ' + row.v.delay + ' 分' : ''}
      {row.wait ? ' · 等候 ' + row.wait + ' 分' : ''}
    </span>
  )
}
function Conflicts({ day, plan, show, save }: Props) {
  const d = plan.days[day],
    route = schedule(d),
    start = earlier(d)
  if (!route.conflicts.length) return null
  const first = route.conflicts[0]
  return (
    <div className="jc-warning">
      <b>
        {first.p.name} · {first.conflict}
      </b>
      <p>
        開放至 {time(first.p.closes)}，預計 {time(first.enter)} – {time(first.leave)} 停留。
      </p>
      {!start ? (
        <button onClick={() => show({ kind: 'edit', row: first })}>調整此站</button>
      ) : (
        <button onClick={() => save({ kind: 'timing', day, start, taxiBack: d.taxiBack })}>
          改成 {time(start)} 從車站出發
        </button>
      )}
    </div>
  )
}
export function Planner(props: Props) {
  const { plan, day, id, go, show } = props
  const d = plan.days[day]
  const { rows, back, end, walked, total } = schedule(d)
  const current = rows.find((r) => r.v.id === id) ?? rows[d.done] ?? rows[0]
  function edit(r: Row) {
    if (r.index < d.done) go('walk', day)
    else show({ kind: 'edit', row: r })
  }
  function pick(r: Row) {
    if (window.matchMedia?.('(max-width: 800px)').matches) {
      edit(r)
      return
    }
    go('plan', day, r.v.id, true)
  }
  return (
    <div className="jc-planner">
      <h1 className="sr-only">嘉義市雙日行程</h1>
      <section className="jc-visual" aria-label="路線概覽">
        <Atlas
          rows={rows}
          focus={current.v.id}
          onPick={(n) => {
            const r = rows.find((row) => row.v.id === n)
            if (r) pick(r)
          }}
        />
        <div className="jc-spot" key={current.v.id}>
          <img src={photo(current.v)} alt={current.p.name + ' 情境'} />
          <div>
            <small>
              第 {two(current.index)} 站　／　{current.p.area}
            </small>
            <h2>{current.p.name}</h2>
            <p>{current.p.note}</p>
            <button className="jc-link" onClick={() => edit(current)}>
              {current.index < d.done ? '回到出發手冊' : '時間與順序'} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
      <section className="jc-agenda" aria-label="當日行程">
        <div className="jc-pair jc-daytime">
          <button onClick={() => show({ kind: 'when' })}>
            <Clock3 size={17} />
            {time(d.start)} 出發 <ChevronRight size={15} />
          </button>
          <small>
            步行 {km(walked)}　·　{money(total)}
          </small>
        </div>
        <Conflicts {...props} />
        <div className="jc-origin">{station.name}</div>
        <ol className="jc-lines">
          {rows.map((r) => (
            <li key={r.v.id} className={r.v.id === current.v.id ? 'jc-active' : ''}>
              <Travel row={r} />
              <div className="jc-row">
                <button
                  className="jc-open"
                  aria-pressed={r.v.id === current.v.id}
                  onClick={() => pick(r)}
                >
                  <span className="jc-num">{r.index < d.done ? <Check size={15} /> : r.index + 1}</span>
                  <img src={photo(r.v)} alt="" />
                  <span>
                    <b>{r.p.name}</b>
                    <small>
                      {time(r.enter)} – {time(r.leave)}　·　{r.v.minutes} 分
                    </small>
                    {(r.conflict || r.index < d.done) && <em>{r.conflict || '已走訪'}</em>}
                  </span>
                </button>
                {r.index >= d.done && (
                  <button className="jc-edit" aria-label={'調整 ' + r.p.name} onClick={() => edit(r)}>
                    調整
                    <ChevronRight size={15} />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ol>
        <span className="jc-leg">
          {d.taxiBack ? <CarFront size={15} /> : <Footprints size={14} />}
          {back.mode} {back.mins} 分{d.returnDelay > 0 && ' · 延後 ' + d.returnDelay + ' 分'}
        </span>
        <div className="jc-origin">{time(end)}　回到嘉義車站</div>
        <button className="jc-submit" onClick={() => go('walk', day)}>
          開啟出發手冊
          <ArrowRight size={18} />
        </button>
      </section>
    </div>
  )
}
export function Walk(props: Props) {
  const { plan, day, go, show, save } = props
  const d = plan.days[day]
  const route = schedule(d),
    r = route.rows[d.done],
    rest = route.rows.slice(d.done + 1)
  if (!r)
    return (
      <section className="jc-finished">
        <h2>已走訪今天的 {d.done} 站</h2>
        <p>
          從{route.rows.at(-1)?.p.name}出發，{route.back.mode} {route.back.mins} 分
          {d.returnDelay > 0 && '，延後 ' + d.returnDelay + ' 分'}，預計 {time(route.end)}{' '}
          回到嘉義車站。
        </p>
        <p>
          當天花費 {money(route.total)}，共步行 {km(route.walked)}。
        </p>
        <button className="jc-submit" onClick={() => (day ? go('cost') : go('walk', 1))}>
          {day ? '查看總旅費' : '明日出發手冊'} <ArrowRight size={17} />
        </button>
      </section>
    )
  return (
    <>
      <section className="jc-walk">
        <img src={photo(r.v)} alt={r.p.name + ' 情境'} />
        <div className="jc-hand">
          <div className="jc-pair">
            <small>
              下一站　{two(d.done)} / {two(d.visits.length - 1)}
            </small>
            <button className="jc-link" onClick={() => show({ kind: 'edit', row: r })}>
              調整這一站
            </button>
          </div>
          <h1>{r.p.name}</h1>
          <p className="jc-from">
            {time(r.depart)} 從{r.from}出發 · {r.move.mode} {r.move.mins} 分
          </p>
          <p>
            約 {time(r.arrive)} 抵達{r.wait > 0 ? '，等候 ' + r.wait + ' 分鐘' : ''}，預計{' '}
            {time(r.leave)} 離開。
          </p>
          <small>
            開放 {range(r.p)}　·　此站含交通 {money(r.v.price + r.move.fee)}
          </small>
          <p className="jc-note">{r.p.note}</p>
          {r.conflict ? (
            <Conflicts {...props} />
          ) : (
            <div className="jc-buttons">
              <button className="jc-delay" onClick={() => save({ kind: 'delay', day, id: r.v.id })}>
                晚 15 分出發
              </button>
              <button className="jc-submit" onClick={() => save({ kind: 'finish', day, id: r.v.id })}>
                完成這站 <Check size={18} />
              </button>
            </div>
          )}
          {!rest.length && <p className="jc-later">回程　{time(route.end)} 嘉義車站</p>}
        </div>
      </section>
      {rest.length > 0 && (
        <section className="jc-later">
          <div className="jc-pair">
            <h2>接下來的行程</h2>
            <small>{time(route.end)} 回到車站</small>
          </div>
          <div>
            {rest.map((row) => (
              <button key={row.v.id} onClick={() => show({ kind: 'edit', row })}>
                <img src={photo(row.v)} alt="" />
                <span>
                  <small>
                    {time(row.enter)}　·　{row.move.mode} {row.move.mins} 分
                  </small>
                  <b>{row.p.name}</b>
                  {row.conflict && <em>{row.conflict}</em>}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
export function Accounting({
  plan,
  save,
  link,
  shared,
  show,
}: {
  plan: Plan
  save: Props['save']
  link: string
  shared: boolean
  show: Props['show']
}) {
  const { stops, travel, total } = budget(plan)
  const [room, amount] = useState(String(plan.room))
  const [copied, success] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      success('已複製分享網址')
    } catch {
      success('請選取下方網址複製')
    }
  }
  return (
    <section className="jc-accounts">
      <div className="jc-pair">
        <h1>
          {shared ? '分享的嘉義路書' : '兩日旅費'}
          <small>一人預估 · 新台幣</small>
        </h1>
        <strong>NT{money(total)}</strong>
      </div>
      <div className="jc-ledger">
        {plan.days.map((d, i) => {
          const day = schedule(d)
          return (
            <section key={i}>
              <div className="jc-pair">
                <h2>{dates[i]}</h2>
                <b>{money(day.total)}</b>
              </div>
              <small>{time(d.start)} 嘉義車站出發</small>
              {day.rows.map((r) => (
                <div className="jc-pair" key={r.v.id}>
                  <div>
                    {time(r.enter)}　{r.p.name}
                    <small>
                      {r.move.mode} {r.move.mins} 分
                      {r.move.fee ? ' · 車資另計 ' + money(r.move.fee) : ''}　·　停留 {r.v.minutes} 分
                    </small>
                    {r.conflict && <em>{r.conflict}</em>}
                  </div>
                  <span>{money(r.v.price)}</span>
                </div>
              ))}
              <small>
                {time(day.end)} 回到嘉義車站 · {day.back.mode} {day.back.mins} 分
                {d.returnDelay > 0 && ' · 延後 ' + d.returnDelay + ' 分'}
              </small>
              <div className="jc-pair">
                <span>當日車資合計</span>
                {money(day.travel)}
              </div>
            </section>
          )
        })}
      </div>
      <div className="jc-money">
        <p>
          餐食與景點 {money(stops)}　·　交通 {money(travel)}
        </p>
        {shared ? (
          <p>住宿 {money(plan.room)}</p>
        ) : (
          <div>
            <label>
              站前住宿一晚（元）
              <input
                type="number"
                inputMode="numeric"
                min="0"
                max="30000"
                value={room}
                onChange={(e) => amount(e.target.value)}
              />
            </label>
            <button
              className="jc-link"
              disabled={
                !room.trim() ||
                !Number.isInteger(Number(room)) ||
                Number(room) < 0 ||
                Number(room) > 30000 ||
                Number(room) === plan.room
              }
              onClick={() => save({ kind: 'room', cost: Number(room) })}
            >
              更新住宿
            </button>
          </div>
        )}
      </div>
      {!shared && Number(room) !== plan.room && (
        <small>請輸入 0 至 30,000 元並更新住宿，才會列入總計。</small>
      )}
      <div className="jc-buttons">
        <button className="jc-delay" onClick={() => window.print()}>
          <Printer size={17} />
          列印路書
        </button>
        {shared ? (
          <button className="jc-submit" onClick={() => show({ kind: 'import' })}>
            <Ticket size={17} />
            使用這份路書
          </button>
        ) : (
          <button className="jc-submit" onClick={copy}>
            <Copy size={17} />
            複製分享網址
          </button>
        )}
      </div>
      {!shared && (
        <>
          <p className="jc-link-note" role="status">
            {copied || '連結包含目前的安排、走訪進度和費用，開啟後可選擇套用。'}
          </p>
          <div className="jc-url">
            <input readOnly aria-label="分享網址" value={link} onFocus={(e) => e.target.select()} />
            <a href={link} target="_blank" rel="noreferrer">
              預覽 <ArrowUpRight size={15} />
            </a>
          </div>
        </>
      )}
    </section>
  )
}
export function Print({ plan }: { plan: Plan }) {
  return (
    <section className="jc-print" aria-hidden="true">
      <h1>嘉義散冊　／　2026 市區雙日行程</h1>
      {plan.days.map((d, i) => {
        const day = schedule(d)
        return (
          <section key={i}>
            <h2>
              {dates[i]}　·　{time(d.start)} 嘉義車站出發　·　{money(day.total)}
            </h2>
            {day.rows.map((r) => (
              <div key={r.v.id}>
                <b>
                  {time(r.enter)} – {time(r.leave)}　{r.p.name}
                </b>
                <span>
                  {r.move.mode} {r.move.mins} 分 · 停留 {r.v.minutes} 分 · 含交通{' '}
                  {money(r.v.price + r.move.fee)}
                </span>
                <p>
                  {r.p.area}　開放 {range(r.p)}　{r.conflict}
                  {r.wait ? ' · 等候 ' + r.wait + ' 分' : ''}
                  {r.v.delay ? ' · 延後 ' + r.v.delay + ' 分' : ''}
                  {r.index < d.done ? ' · 已走訪' : ''}
                </p>
              </div>
            ))}
            <p>
              {day.back.mode} {day.back.mins} 分
              {d.returnDelay > 0 && ' · 延後 ' + d.returnDelay + ' 分'}　{time(day.end)} 回到車站　車資{' '}
              {money(day.back.fee)}
            </p>
          </section>
        )
      })}
      <h2>
        住宿 {money(plan.room)}　／　全程合計 NT{money(budget(plan).total)}
      </h2>
      <p>開放時間、店家、交通與費用均為單人示範估算。實際請依現場公告。</p>
    </section>
  )
}
