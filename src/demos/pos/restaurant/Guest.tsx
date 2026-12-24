import { useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  MapPin,
  Moon,
  Sun,
  Users,
} from 'lucide-react'
import { DemoBar, Modal } from '../Common'
import { Dialogs } from '../Dialogs'
import { useTillState } from '../TillSession'
import type { Register } from '../useRegister'
import { minutes, type Booking } from '../admin/business'
import { Waves } from './Rooms'
import { areas, seats } from './menu'
import {
  available,
  change,
  clockAt,
  days,
  diner,
  duplicate,
  future,
  meal,
  pending,
  periods,
  submit,
  zone,
  zones,
  type Reception,
  type Search,
} from './reservations'
import photo from './interior.webp'

type GuestProps = {
  reception: Reception
  register: Register
  mine: boolean
  editId?: number
  save: (bookings: Booking[]) => void
  switchTo: (view: 'reserve' | 'mine', id?: number) => void
  host: () => void
  reset: () => void
}

const brief = (q: Search) => q.day + '　' + q.time + '　' + q.guests + ' 位'
const code = (b: Booking) => 'SM' + String(b.id).padStart(4, '0')
const ticketText = (b: Booking) =>
  b.status === '保留中'
    ? '座席已釋出！請於今天 ' + clockAt(b.until!) + ' 前接受，逾時將釋出座席。'
    : b.status === '候補中'
      ? '已登記候補。店家釋出席位後，請在此接受通知。'
      : b.status === '已確認'
        ? '請在訂位時間抵達，逾時 15 分鐘將釋出座席。'
        : b.status === '已入座'
          ? '您已入座，祝用餐愉快。'
          : b.status === '已結清'
            ? '本次用餐已結清，謝謝您的光臨。'
            : b.status === '未到店'
              ? '未於時間內報到，座席已釋出。'
              : b.status === '已失效'
                ? '已超過候補或保留時間，請重新訂位。'
                : ''
function dateLabel(value: string, day: string) {
  const date = new Date(value + 'T12:00:00')
  date.setDate(date.getDate() + days.indexOf(day))
  return date.getMonth() + 1 + ' / ' + date.getDate() + '　週' + '日一二三四五六'[date.getDay()]
}

export function Guest(props: GuestProps) {
  const { reception: s, register, mine, editId, host, reset, switchTo } = props
  const own = s.bookings.filter((b) => b.guestSite)
  const mineCount = own.filter((b) => pending(b) || b.status === '已入座').length
  const old = own.find((b) => b.id === editId && pending(b))
  const [value] = useTillState('sumiDate', () =>
    new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' }),
  )
  const date = (day: string) => dateLabel(value, day)
  const [notice, say] = useState('')
  const [revision, restart] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)
  const previous = useRef({ mine, editId })
  const top = () => {
    if (scroller.current) scroller.current.scrollTop = 0
  }
  useLayoutEffect(() => {
    if (previous.current.mine !== mine || previous.current.editId !== editId) top()
    previous.current = { mine, editId }
  }, [mine, editId])
  function navigate(v: 'mine' | 'reserve', id?: number, message = '') {
    say(message)
    if (!mine && v === 'reserve' && !id) {
      restart((n) => n + 1)
      top()
    }
    switchTo(v, id)
  }
  return (
    <div className="pos pos-restaurant su-view">
      <DemoBar register={register}>
        <button className="sm-guest-site" onClick={host}>
          {register.access.can('booking') ? '店家接待' : '店家桌位'}
          <ArrowRight size={13} />
        </button>
      </DemoBar>
      <div className="su-body" ref={scroller}>
        <aside className="su-photo" aria-label="澄川炭火料理">
          <img src={photo} alt="澄川信義店一樓窗邊的雙人木桌與炭火料理台" />
          <div>
            <Waves />
            <span>澄川</span>
            <small>炭火料理</small>
          </div>
          <footer>
            SUMI <i /> TAIPEI
          </footer>
        </aside>
        <main className="su-main">
          <header>
            <span>
              <MapPin size={15} />
              信義店
            </span>
            <nav aria-label="線上訂位導覽">
              <button
                aria-current={!mine && !editId ? 'page' : undefined}
                onClick={() => navigate('reserve')}
              >
                線上訂位
              </button>
              <button aria-current={mine ? 'page' : undefined} onClick={() => navigate('mine')}>
                我的訂位{mineCount > 0 && <b>{mineCount}</b>}
              </button>
            </nav>
          </header>
          {mine ? (
            <History {...props} date={date} own={own} navigate={navigate} say={say} notice={notice} />
          ) : editId && !old ? (
            <section className="su-sheet">
              <h1>這筆訂位已無法修改</h1>
              <button className="su-action" onClick={() => navigate('mine')}>
                回我的訂位
              </button>
            </section>
          ) : (
            <Choose
              key={revision + '-' + editId}
              {...props}
              old={old}
              navigate={navigate}
              top={top}
              date={date}
            />
          )}
        </main>
      </div>
      <Dialogs
        r={register}
        reset={() => {
          switchTo('reserve')
          reset()
        }}
      />
    </div>
  )
}
type Shared = GuestProps & {
  date: (day: string) => string
  navigate: (v: 'reserve' | 'mine', id?: number, message?: string) => void
}
function History({
  reception: s,
  save,
  own,
  date,
  navigate,
  say,
  notice,
  host,
}: Shared & { own: Booking[]; notice: string; say: (message: string) => void }) {
  const [cancel, ask] = useState<Booking>()
  function update(b: Booking, status: Booking['status']) {
    const next = change(s, b, status)
    ask(undefined)
    if (next === s.bookings) {
      say('狀態已改變，請重新查看訂位。')
      return
    }
    save(next)
    say(code(b) + (status === '已確認' ? ' 已接受候補，訂位成功。' : ' 已取消。'))
  }
  const score = (b: Booking) => (b.status === '保留中' ? 0 : pending(b) || b.status === '已入座' ? 1 : 2)
  return (
    <section className="su-sheet">
      <div className="su-title">
        <h1>我的訂位</h1>
        <span>
          <Clock3 size={15} />
          示範時間 {clockAt(s.now)}
        </span>
      </div>
      <p className="su-note" role="status">
        {notice || diner + ' · 示範顧客'}
      </p>
      {!own.length && (
        <div className="su-empty">
          <Waves />
          <p>尚無訂位紀錄</p>
        </div>
      )}
      {own
        .sort((a, b) => score(a) - score(b) || b.id - a.id)
        .map((b) => (
          <article key={b.id} className="su-ticket" data-old={score(b) === 2}>
            <div className="su-code">
              <strong>{b.status}</strong>
              {code(b)}　{diner}
            </div>
            <h2>
              {b.day} · {date(b.day)}
            </h2>
            <p className="su-hour">
              {b.time}
              <span> — {clockAt(minutes(b.time) + meal)}</span>
            </p>
            <div className="su-info">
              <Users size={16} />
              {b.guests} 位<i />
              {b.table ? zone(b.table) + '　' + b.table + ' 桌' : b.area}
            </div>
            {ticketText(b) && <p className="su-note">{ticketText(b)}</p>}
            {pending(b) && (
              <footer>
                <button className="su-text" onClick={() => ask(b)}>
                  {b.status === '候補中' ? '退出候補' : '取消訂位'}
                </button>
                {b.status === '保留中' ? (
                  <button className="su-action" onClick={() => update(b, '已確認')}>
                    接受候補
                  </button>
                ) : (
                  <button className="su-line" onClick={() => navigate('reserve', b.id)}>
                    修改訂位
                  </button>
                )}
              </footer>
            )}
          </article>
        ))}
      <div className="su-links">
        <button className="su-action" onClick={() => navigate('reserve')}>
          新增訂位
          <ArrowRight size={17} />
        </button>
        {own.length > 0 && (
          <button className="su-text" onClick={host}>
            切換店家視角 <ArrowRight size={15} />
          </button>
        )}
      </div>
      {cancel && (
        <Modal title={cancel.status === '候補中' ? '退出候補' : '取消訂位'} close={() => ask(undefined)}>
          <p className="su-confirm">
            {brief(cancel)}　{cancel.table || cancel.area}
          </p>
          <p>確認後將釋出名額。若只想改日期或人數，請返回修改。</p>
          <button className="pos-primary" onClick={() => update(cancel, '已取消')}>
            確認取消
          </button>
        </Modal>
      )}
    </section>
  )
}
function SeatMap({
  choices,
  selected,
  pick,
}: {
  choices: string[]
  selected: string
  pick: (t: string) => void
}) {
  const [level, changeFloor] = useState(areas[1].includes(selected) ? 1 : 0)
  return (
    <section className="su-map" aria-label="店內桌位圖">
      <header>
        {areas.map((a, i) => (
          <button key={i} aria-pressed={level === i} onClick={() => changeFloor(i)}>
            {i + 1}F {i ? '包廂' : '大廳'} · {a.filter((t) => choices.includes(t)).length} 桌
          </button>
        ))}
      </header>
      <div className="su-plan" data-floor={level}>
        <div className="su-plan-end">窗邊</div>
        {level === 0 && (
          <div className="su-grill">
            <Waves />
            炭火料理台
          </div>
        )}
        {areas[level].map((t) => (
          <button
            key={t}
            disabled={!choices.includes(t)}
            aria-pressed={selected === t}
            onClick={() => pick(t)}
          >
            <span>{t} 桌</span>
            <small>{seats(t)} 人座</small>
          </button>
        ))}
        <div className="su-plan-end">入口</div>
      </div>
      <small>淺灰桌為已保留或座位不足，換區將同步更新座席偏好。</small>
    </section>
  )
}
function Choose({
  reception: s,
  save,
  old,
  date,
  navigate,
  top,
}: Shared & { old?: Booking; top: () => void }) {
  const today = periods.flat().find((t) => future(s, days[0], t))
  const [day, selectDay] = useState(old?.day || (today ? days[0] : days[1]))
  const [guests, count] = useState(old?.guests || 2)
  const [area, zoneSelect] = useState(old?.area || zones[0])
  const [time, pickTime] = useState(old?.time || today || '12:30')
  const [preferred, pick] = useState(old?.table || '')
  const [map, toggle] = useState(false)
  const [review, reviewing] = useState(false)
  const mapToggle = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    if (map) mapToggle.current?.nextElementSibling?.scrollIntoView?.({ block: 'nearest' })
  }, [map])
  const [error, warn] = useState('')
  const q: Search = { day, guests, area, time, id: old?.id }
  const times = periods.flat().filter((t) => future(s, day, t))
  const availableNow = available(s, q)
  const all = available(s, { ...q, area: zones[0] })
  const table = availableNow.includes(preferred) ? preferred : availableNow[0]
  const conflict = duplicate(s, q)
  const canWait = !table && !conflict && !!times.length
  const seatInfo = table ? zone(table) + '　' + table + ' 桌' : area + ' 候補'
  function choose(t: string) {
    if (area !== zones[0] && area !== zone(t)) zoneSelect(zone(t))
    pick(t)
  }
  function chooseDay(d: string) {
    selectDay(d)
    if (!future(s, d, time)) pickTime(periods.flat().find((t) => future(s, d, t)) || '')
  }
  function enter(value: boolean) {
    reviewing(value)
    warn('')
    top()
  }
  function send() {
    const next = submit(s, q, table || '')
    if (next === s.bookings) return warn('此時段或座席已無法預訂，請返回重選。')
    save(next)
    navigate(
      'mine',
      undefined,
      table
        ? old
          ? '訂位已修改，原席已釋出。'
          : '訂位成功，已為您留席。'
        : '已登記候補，尚未取得座席。',
    )
  }
  const same =
    old &&
    old.guests === guests &&
    old.time === time &&
    old.day === day &&
    old.table === (table || '') &&
    old.area === area
  if (review)
    return (
      <section className="su-sheet">
        <button className="su-text" onClick={() => enter(false)}>
          <ArrowLeft size={16} />
          返回選位
        </button>
        <div className="su-title">
          <h1>{table ? '核對訂位' : '核對候補'}</h1>
        </div>
        <dl className="su-recap">
          <div>
            <dt>餐廳</dt>
            <dd>澄川炭火料理 · 信義店</dd>
          </div>
          <div>
            <dt>日期</dt>
            <dd>
              {day} · {date(day)}
            </dd>
          </div>
          <div>
            <dt>時間</dt>
            <dd>
              {time} — {clockAt(minutes(time) + meal)}
            </dd>
          </div>
          <div>
            <dt>人數</dt>
            <dd>{guests} 位</dd>
          </div>
          <div>
            <dt>座席</dt>
            <dd>{seatInfo}</dd>
          </div>
          <div>
            <dt>訂位人</dt>
            <dd>{diner}（示範顧客）</dd>
          </div>
        </dl>
        {old && <p className="su-note">將取代原訂位 {brief(old)}。</p>}
        <p className="su-note">
          {table
            ? '請於訂位時間抵達，座席保留 15 分鐘。'
            : '候補成功時請在「我的訂位」接受通知，保留 10 分鐘。'}
          此為模擬，無需提供個人資料。
        </p>
        {error && <p role="alert">{error}</p>}
        <button className="su-action" onClick={send}>
          {old ? '確認修改' : table ? '確認訂位' : '確認候補'}
          <Check size={17} />
        </button>
      </section>
    )
  return (
    <section className="su-sheet">
      <div className="su-title">
        <h1>{old ? '修改訂位' : '預約座席'}</h1>
        <span>
          <Clock3 size={15} />
          用餐 90 分鐘
        </span>
      </div>
      {old && (
        <button className="su-text" onClick={() => navigate('mine')}>
          <ArrowLeft size={14} />
          保留原訂位 · {brief(old)}
        </button>
      )}
      <fieldset>
        <legend>用餐人數</legend>
        <div className="su-choice su-party">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              aria-pressed={guests === n}
              onClick={() => {
                count(n)
                if (area === zones[1] && n > 4) zoneSelect(zones[0])
              }}
            >
              {n} 位
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>用餐日期</legend>
        <div className="su-choice su-days">
          {days.map((d) => (
            <button
              key={d}
              disabled={d === days[0] && !today}
              onClick={() => chooseDay(d)}
              aria-pressed={day === d}
            >
              {d}
              <small>{date(d)}</small>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>座席偏好</legend>
        <div className="su-choice su-zone">
          {zones.map((z) => (
            <button
              key={z}
              disabled={z === zones[1] && guests > 4}
              aria-pressed={area === z}
              onClick={() => {
                zoneSelect(z)
                toggle(false)
              }}
            >
              {z}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>
          入座時間<span>示範時間 {clockAt(s.now)}</span>
        </legend>
        {periods.map((row, i) => {
          const group = row.filter((t) => times.includes(t))
          if (!group.length) return null
          return (
            <div key={i} className="su-times">
              <span>
                {i ? <Moon size={15} /> : <Sun size={16} />}
                {i ? '晚餐' : '午餐'}
              </span>
              <div>
                {group.map((t) => {
                  const query = { ...q, time: t }
                  const cnt = available(s, query).length
                  const booked = !!duplicate(s, query)
                  return (
                    <button key={t} aria-pressed={time === t} onClick={() => pickTime(t)}>
                      {t}
                      <small>{booked ? '已預訂' : cnt ? cnt + ' 桌' : '候補'}</small>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </fieldset>
      {conflict ? (
        <div className="su-alternate">
          <p>您在 {conflict.time} 已有訂位或候補，請選擇其他時間。</p>
          <button className="su-text" onClick={() => navigate('mine')}>
            查看我的訂位
            <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <>
          {canWait && (
            <div className="su-alternate">
              <p>
                {time} {area === zones[0] ? '' : area}客滿。
                {old && old.table ? '選擇其他時間或區域才能改訂。' : '可登記候補。'}
              </p>
              {all.length > 0 && (
                <button className="su-text" onClick={() => choose(all[0])}>
                  改訂同時段 · {zone(all[0])} {all[0]}
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          )}
          {(table || all.length > 0) && (
            <button
              className="su-toggle"
              ref={mapToggle}
              aria-expanded={map}
              onClick={() => toggle(!map)}
            >
              <span aria-live="polite">{table ? seatInfo : '同時段還有 ' + all.length + ' 桌'}</span>
              <small>
                {map ? '收合' : '看平面選桌'} <ChevronDown size={15} />
              </small>
            </button>
          )}
          {map && all.length > 0 && (
            <SeatMap key={area + day + time + guests} choices={all} selected={table} pick={choose} />
          )}
        </>
      )}
      <div className="su-end">
        <button
          className="su-action"
          disabled={!!conflict || !!same || !!(old?.table && !table) || !time}
          onClick={() => enter(true)}
        >
          <span>{brief(q)}</span>
          {conflict
            ? '已有預約'
            : same
              ? '尚未修改'
              : table
                ? '核對訂位'
                : old?.table
                  ? '請改選座席'
                  : '加入候補'}
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  )
}
