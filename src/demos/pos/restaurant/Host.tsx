import { useContext, useState } from 'react'
import { ArrowUpRight, BellRing, Clock3, Plus, Users } from 'lucide-react'
import type { Ctx } from '../admin/BackOffice'
import { activeChannel, minutes, type Booking } from '../admin/business'
import { Chip, Page, Panel } from '../admin/Widgets'
import { seats } from './menu'
import { ReceptionContext } from './Reception'
import {
  advanceTo,
  available,
  canSeat,
  change,
  clockAt,
  days,
  duplicate,
  end,
  exists,
  future,
  nextId,
  offer,
  pending,
  periods,
  type Reception,
  zone,
} from './reservations'

type Host = { c: Ctx; s: Reception }
const aliases = ['蔡先生', '葉小姐', '魏先生', '蕭小姐']

function Create({ c, s, day }: { day: string } & Host) {
  const { r, ops } = c
  const [name, write] = useState(aliases[0])
  const [member, identify] = useState('')
  const [channel, choose] = useState('訂餐網站')
  const [time, setTime] = useState('18:00')
  const [guests, count] = useState(2)
  const [table, pick] = useState('')
  const source = activeChannel(channel, r.devices) ? channel : '電話'
  const person = r.members.find((m) => m.id === member)
  const open =
    periods.some((times) => time >= times[0] && time <= times[times.length - 1]) && future(s, day, time)
  const conflict = person && duplicate(s, { day, time, guests }, person.id)
  const choices = open && !conflict ? available(s, { day, time, guests }) : []
  const selected = choices.includes(table) ? table : choices[0]
  return (
    <Panel title="新增訂位">
      <form
        className="op-fields"
        onSubmit={(e) => {
          e.preventDefault()
          if (!selected || !r.access.can('booking')) return
          ops.reserve([
            ...s.bookings,
            {
              id: nextId(s),
              day,
              source,
              name: person?.name || name,
              time,
              table: selected,
              guests,
              status: '待確認',
              member: person?.id,
            },
          ])
          identify('')
          c.setMessage('已新增 ' + day + ' ' + time + ' 訂位')
        }}
      >
        <label>
          來源
          <select value={source} onChange={(e) => choose(e.target.value)}>
            {['訂餐網站', 'Google', 'LINE OA', '電話']
              .filter((ch) => activeChannel(ch, r.devices))
              .map((ch) => (
                <option key={ch}>{ch}</option>
              ))}
          </select>
        </label>
        <label>
          帶入會員
          <select value={member} onChange={(e) => identify(e.target.value)}>
            <option value="">非會員</option>
            {r.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          訂位人
          <select
            disabled={!!person}
            value={person?.name || name}
            onChange={(e) => write(e.target.value)}
          >
            {(person ? [person.name] : aliases).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <div className="op-two">
          <label>
            {day}入座時間
            <input required type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </label>
          <label>
            人數
            <select value={guests} onChange={(e) => count(+e.target.value)}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} 位
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          可選桌位
          <select disabled={!selected} value={selected || ''} onChange={(e) => pick(e.target.value)}>
            {choices.map((t) => (
              <option key={t} value={t}>
                {t} 桌 · {seats(t)} 人座 · {zone(t)}
              </option>
            ))}
          </select>
        </label>
        {!open ? (
          <small role="alert">請選尚未過去的餐期，午間 11:30 至 13:30、晚間 17:30 至 20:00。</small>
        ) : conflict ? (
          <small role="alert">這位會員在 {conflict.time} 已有訂位，請先確認預約。</small>
        ) : (
          !selected && <small role="alert">這個時段已滿，請調整人數或時間。</small>
        )}
        <button className="op-btn main" disabled={!selected}>
          <Plus size={16} />
          新增訂位
        </button>
      </form>
    </Panel>
  )
}
function Entry({ c, s, b, jump }: { b: Booking; jump: (n: number) => void } & Host) {
  const [action, ask] = useState<'cancel' | 'move'>()
  const [table, pick] = useState('')
  const { r, ops } = c
  const ready = offer(s, b)
  const today = b.day === days[0]
  const live = today && minutes(b.time) <= s.now
  const busy = live && b.table in s.occupied
  const choices = available(s, {
    id: b.id,
    guests: b.guests,
    day: b.day,
    time: live ? clockAt(s.now) : b.time,
  }).filter((t) => t !== b.table)
  const selected = choices.includes(table) ? table : choices[0]
  const update = (status: Booking['status']) => {
    if (!r.access.can('booking')) return
    const list = change(s, b, status)
    if (list === s.bookings) return
    ops.reserve(list)
    ask(undefined)
    if (status === '已入座') {
      r.seat(b.table, b.guests, b.member)
      c.close()
    }
    if (status === '保留中') c.setMessage('已發出候補通知，請切換至顧客端接受。')
  }
  return (
    <article className="su-entry op-bordered" aria-label={b.time + ' ' + b.name}>
      <div className="su-identity">
        <strong>{b.time}</strong>
        <div>
          <b>
            {b.name} · {b.guests} 位
          </b>
          <small>
            {b.source}　{b.table ? b.table + ' 桌' : b.area}
          </small>
        </div>
        <Chip
          color={
            b.status === '已確認'
              ? 'green'
              : b.status === '待確認' || b.status === '候補中'
                ? 'orange'
                : b.status === '保留中' || b.status === '已入座'
                  ? 'blue'
                  : 'gray'
          }
        >
          {b.status}
        </Chip>
      </div>
      {action === 'cancel' && pending(b) ? (
        <div className="op-actions">
          <span>
            取消{b.name}的{b.status === '候補中' ? '候補' : '訂位'}？
          </span>
          <button className="op-text" onClick={() => ask(undefined)}>
            返回
          </button>
          <button className="op-btn red" onClick={() => update('已取消')}>
            確認取消
          </button>
        </div>
      ) : action === 'move' && exists(b) ? (
        <div className="op-actions">
          <select aria-label="調整桌號" value={selected || ''} onChange={(e) => pick(e.target.value)}>
            {choices.map((t) => (
              <option key={t} value={t}>
                {t} · {zone(t)}
              </option>
            ))}
          </select>
          <button className="op-text" onClick={() => ask(undefined)}>
            返回
          </button>
          <button
            className="op-btn main"
            disabled={!selected}
            onClick={() => {
              if (!r.access.can('booking') || !selected) return
              ops.reserve(
                s.bookings.map((v) =>
                  v.id === b.id ? { ...v, table: selected, area: zone(selected) } : v,
                ),
              )
              ask(undefined)
            }}
          >
            確認換桌
          </button>
        </div>
      ) : (
        pending(b) && (
          <div className="op-actions">
            <button className="op-text" onClick={() => ask('cancel')}>
              取消
            </button>
            {b.status === '候補中' &&
              (ready ? (
                <button className="op-btn main" onClick={() => update('保留中')}>
                  <BellRing size={15} />
                  通知候補 · {ready}
                </button>
              ) : (
                <small>待釋位</small>
              ))}
            {b.status === '保留中' && (
              <button className="op-btn" onClick={s.guest}>
                保留至 {clockAt(b.until!)} · 查看通知
              </button>
            )}
            {b.status === '待確認' && (
              <button className="op-btn" onClick={() => update('已確認')}>
                確認訂位
              </button>
            )}
            {b.status === '已確認' && (
              <>
                {choices.length > 0 && (
                  <button className="op-text" onClick={() => ask('move')}>
                    換桌
                  </button>
                )}
                {today &&
                  (live ? (
                    <button
                      className="op-btn main"
                      disabled={!canSeat(s, b)}
                      onClick={() => update('已入座')}
                    >
                      {busy ? '前桌未結清' : '入座開桌'}
                    </button>
                  ) : (
                    <button className="op-btn" onClick={() => jump(minutes(b.time))}>
                      快轉至 {b.time}
                    </button>
                  ))}
              </>
            )}
          </div>
        )
      )}
    </article>
  )
}

export function Reservations({ c }: { c: Ctx }) {
  const s = useContext(ReceptionContext)
  const [day, select] = useState(days[0])
  const [jump, ask] = useState<number>()
  if (!s || !c.r.access.can('booking')) return null
  const today = s.bookings.filter((b) => b.day === day).sort((a, b) => a.time.localeCompare(b.time))
  const active = today.filter((b) => exists(b) || b.status === '已入座')
  const upcoming = today.filter(pending)
  const remaining = today.filter((b) => !pending(b))
  const affected = jump
    ? advanceTo(s.bookings, jump).filter((b, i) => b.status !== s.bookings[i].status)
    : []
  return (
    <Page
      title="訂位管理"
      note="每桌用餐 90 分鐘，逾時 15 分鐘視為未到。候補通知保留 10 分鐘。"
      actions={
        <button className="op-btn" onClick={s.guest}>
          查看顧客端
          <ArrowUpRight size={16} />
        </button>
      }
    >
      <div className="su-host">
        <div className="op-tabs">
          {days.map((d) => (
            <button
              key={d}
              aria-pressed={d === day}
              onClick={() => {
                ask(undefined)
                select(d)
              }}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="op-actions">
          <Clock3 size={16} />
          示範時間 <b>{clockAt(s.now)}</b>
          <button
            className="op-btn"
            disabled={s.now >= end}
            onClick={() => ask(Math.min(s.now + 10, end))}
          >
            快轉 10 分
          </button>
        </div>
      </div>
      {jump && (
        <Panel
          className="su-jump"
          title={'快轉至今天 ' + clockAt(jump) + '？'}
          actions={
            <>
              <button className="op-text" onClick={() => ask(undefined)}>
                返回
              </button>
              <button
                className="op-btn main"
                onClick={() => {
                  s.advance(jump)
                  ask(undefined)
                }}
              >
                確認快轉
              </button>
            </>
          }
        >
          {affected.length > 0 ? (
            <p>
              {affected.map((b) => b.name + ' ' + b.time + ' 將變更為「' + b.status + '」').join('，')}。
            </p>
          ) : (
            <p>已開桌的客人仍需結清，示範時間無法倒退。</p>
          )}
        </Panel>
      )}
      <div className="op-split">
        <Panel
          title={day + ' · ' + active.length + ' 組訂位'}
          actions={
            <span className="op-row">
              <Users size={16} />
              {active.reduce((sum, b) => sum + b.guests, 0)} 位
            </span>
          }
        >
          {[...upcoming, ...remaining].map((b) => (
            <Entry
              key={b.id}
              b={b}
              c={c}
              s={s}
              jump={(n) => {
                ask(n)
                document.querySelector('.su-host')?.scrollIntoView?.({ block: 'start' })
              }}
            />
          ))}
          {!today.length && (
            <div className="op-blank">
              <Users />
              尚無訂位
            </div>
          )}
        </Panel>
        <Create c={c} s={s} day={day} />
      </div>
    </Page>
  )
}
