import { useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronRight, CookingPot, Plus } from 'lucide-react'
import { description, money, totals } from '../../../features/pos'
import { NoResults, Photo, SearchField } from '../Common'
import { stations } from '../admin/business'
import { current, turns } from './reservations'
import { areas, seats } from './menu'
import { courses, seatName, stationJobs, status } from './service'
import type { Desk, WithCheck } from './RestaurantPage'

export function Waves() {
  return (
    <svg viewBox="0 0 48 40" fill="none" aria-hidden="true">
      {[0, 7, 14].map((y) => (
        <path
          key={y}
          transform={'translate(0 ' + y + ')'}
          d="M3 15Q12 2 24 12T45 9"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}
export function Floor({ desk }: { desk: Desk }) {
  const { r, orders, ops, go, batches, admin } = desk
  const floor = areas[0].includes(r.active) ? 0 : 1
  const tables = areas[floor]
  const dining = tables.filter((id) => orders[id])
  const today = turns(desk.reception).filter((b) => tables.includes(b.table))
  const reservations = current(desk.reception).filter((b) => tables.includes(b.table))
  return (
    <>
      <div className="sumi-title">
        <h1>桌位總覽</h1>
        <div>
          {['1F 大廳', '2F 包廂'].map((name, i) => (
            <button
              key={name}
              aria-pressed={floor === i}
              onClick={() => go('floor', areas[i].find((id) => orders[id]) || areas[i][0])}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="sumi-legend">
        <span>
          空桌{' '}
          <b>{tables.filter((id) => !orders[id] && !reservations.some((b) => b.table === id)).length}</b>
        </span>
        <span>
          訂位{' '}
          <b>{tables.filter((id) => !orders[id] && reservations.some((b) => b.table === id)).length}</b>
        </span>
        <span>
          用餐 <b>{dining.length} 桌</b>
        </span>
        <p>{dining.reduce((sum, id) => sum + (orders[id].guests || 0), 0)} 位用餐</p>
      </div>
      <div className="sumi-plan-scroll">
        <div className={'sumi-plan plan-' + floor}>
          <div className="sumi-windows">窗 邊</div>
          {!floor && (
            <div className="sumi-bar">
              <Waves />
              炭火料理台
            </div>
          )}
          {tables.map((id) => {
            const check = orders[id],
              size = seats(id)
            const b = reservations.find((v) => v.table === id)
            const state = !check ? '空桌' : check.lines.length ? '用餐中' : '已開桌'
            const meta = check ? check.guests + ' 人 · ' + money(totals(check).total) : size + ' 人座'
            const waiting = check?.lines.filter((l) => !l.batch).length || 0
            const line = check?.parts
              ? '分帳中'
              : waiting
                ? '待送 ' + waiting
                : check?.lines.length
                  ? check.lines.every((l) => status(l, batches, ops.prepared) === '已出餐')
                    ? '已出餐'
                    : '製作中'
                  : check
                    ? '已開桌'
                    : b
                      ? b.time + (b.status === '保留中' || b.status === '候補中' ? ' 保留' : ' 訂位')
                      : ''
            return (
              <button
                key={id}
                aria-label={id + ' 桌，' + state}
                aria-describedby={'sm-' + id}
                aria-pressed={id === r.active}
                data-held={!check && !!b}
                data-status={state}
                className={'sumi-table seats-' + size}
                onClick={() =>
                  go(window.matchMedia?.('(max-width: 900px)').matches ? 'bill' : 'floor', id)
                }
              >
                <span className="sumi-chairs" aria-hidden="true">
                  {Array.from({ length: size }, (_, i) => (
                    <i key={i} />
                  ))}
                </span>
                <strong>{id}</strong>
                <span aria-hidden="true" data-meta={meta} />
                {line && <small aria-hidden="true" data-meta={line} />}
                {id === r.active && <Check size={15} />}
                <span hidden id={'sm-' + id}>
                  {meta} {line}
                </span>
              </button>
            )
          })}
          <div className="sumi-entrance">入 口</div>
        </div>
      </div>
      {!!today.length && (
        <button
          className="sm-reserved"
          disabled={!r.access.can('booking')}
          onClick={() => admin('bookings')}
        >
          <CalendarDays size={17} />
          <span>今日訂位</span>
          <span className="sm-next-tables">
            {today.map((b) => b.time + ' ' + b.name + ' ' + b.table).join('　・　')}
          </span>
          <ChevronRight size={17} />
        </button>
      )}
    </>
  )
}

export function Menu({ desk }: { desk: WithCheck }) {
  const { r, go, order, seat, pick, course, plan } = desk
  const [query, search] = useState('')
  const visible = r.products.filter(
    (item) => !r.hidden.includes(item.photo) && (item.name + item.category).includes(query.trim()),
  )
  return (
    <>
      <div className="sumi-title">
        <button onClick={() => go('floor')}>
          <ArrowLeft size={18} />
          桌位
        </button>
        <h1>
          {r.active} 桌 <ChevronRight size={16} />
          點餐
        </h1>
        <SearchField value={query} set={search} />
      </div>
      <div className="sm-entry">
        <label>
          席位
          <select value={seat} onChange={(e) => pick(+e.target.value)}>
            {Array.from({ length: (order.guests || 0) + 1 }, (_, i) => (
              <option key={i} value={i}>
                {seatName(i)}
              </option>
            ))}
          </select>
        </label>
        <label>
          出餐順序
          <select value={course} onChange={(e) => plan(e.target.value as typeof course)}>
            <option value="">依品項</option>
            {courses.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="sumi-menu">
        {visible.map((item) => (
          <button key={item.photo} onClick={() => desk.edit(item)}>
            <Photo item={item} />
            <span>
              {item.name}
              <small>{money(item.price)}</small>
            </span>
            <Plus size={18} />
          </button>
        ))}
        {!visible.length && <NoResults clear={() => search('')} />}
      </div>
    </>
  )
}

export function Kitchen({ desk }: { desk: Desk }) {
  const { r, ops, batches, go, admin } = desk
  const [done, toggle] = useState(false)
  const [station, choose] = useState('')
  const tickets = stationJobs(batches).filter((j) => !!ops.prepared[j.key] === done)
  const visible = tickets.filter((j) => !station || j.name === station)
  const online = r.online.filter((o) => o.stage === '製作中').length
  return (
    <main className="sm-kitchen">
      <div className="sm-khead">
        <h1>內場出餐</h1>
        <button onClick={() => admin('kitchen')}>
          含線上單 {online}　查看全部工作站
          <ArrowRight size={15} />
        </button>
      </div>
      <div className="sm-kfilters">
        {['', ...stations].map((s) => (
          <button key={s} aria-pressed={station === s} onClick={() => choose(s)}>
            {s || '全部'} {tickets.filter((t) => !s || t.name === s).length}
          </button>
        ))}
        <button aria-pressed={done} onClick={() => toggle(!done)}>
          {done ? '回到製作中' : '已出餐'}
        </button>
      </div>
      {!r.access.can('kitchen') ? (
        <p>目前角色沒有出餐權限，請由店長調整。</p>
      ) : !visible.length ? (
        <div className="sm-empty">
          <CookingPot size={35} />
          <h2>{done ? '尚未出餐' : '工作站目前沒有待製作餐點'}</h2>
          <button onClick={() => go('floor')}>
            返回外場桌位
            <ArrowRight size={17} />
          </button>
        </div>
      ) : (
        <div className="sm-jobs">
          {visible.map((job) => {
            const { batch, name, key } = job
            const current = r.orders[batch.service]?.number === batch.parent
            return (
              <article key={key}>
                <header>
                  <h2>{batch.service} 桌</h2>
                  <b>{name}</b>
                </header>
                <div>
                  #{batch.number}　{batch.course}
                  {!current ? '　已結帳' : ''}
                </div>
                {job.lines.map((line, i) => (
                  <p key={i}>
                    <span>
                      {line.item.name}
                      <small>
                        {seatName(line.seat)}　{description(line)}
                      </small>
                    </span>
                    <b>× {line.qty}</b>
                  </p>
                ))}
                {batch.note && <strong>{batch.note}</strong>}
                <footer>
                  {current && <button onClick={() => go('bill', batch.service)}>查看桌帳</button>}
                  {!done ? (
                    <button
                      className="pos-primary"
                      onClick={() => ops.prep((list) => ({ ...list, [key]: batch }))}
                    >
                      <Check size={16} />
                      完成出餐
                    </button>
                  ) : (
                    <span>已出餐</span>
                  )}
                </footer>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}
