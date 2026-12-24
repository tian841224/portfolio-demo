import { useState } from 'react'
import { CalendarDays, Check, Plus, Scissors } from 'lucide-react'
import { money, totals } from '../../../features/pos.ts'
import type { Ctx } from '../admin/BackOffice.tsx'
import { Chip, Csv, Page, Panel, Summary, Switch } from '../admin/Widgets.tsx'
import {
  dateOf,
  hours,
  inactive,
  lengthOf,
  period,
  time,
  today,
  type Booking,
  type SalonModel,
  type Stylist,
} from './model.ts'

type Props = { c: Ctx; s: SalonModel }
const choices = hours.flatMap((n) => [n, n + 0.5]).concat(19)

function Person({ c, s }: Props) {
  const editing = s.designer
  const existing = editing === 'new' ? null : s.team[editing]
  const [name, write] = useState(existing?.name || '')
  const [specialty, skill] = useState(existing?.specialty || '')
  const [from, start] = useState(existing?.from || 10)
  const [to, end] = useState(existing?.to || 19)
  const [rate, share] = useState(String(existing?.rate ?? 40))
  const [active, enable] = useState(existing?.active ?? true)
  const [off, days] = useState(existing?.off || [])
  const [date, pick] = useState(s.date)
  const duplicate =
    !existing && c.r.access.staff.some(([n]) => n.toLowerCase() === name.toLowerCase().trim())
  const conflict = s.bookings.find(
    (b) =>
      editing === b.stylist &&
      !inactive(b) &&
      c.r.orders[b.id] &&
      (!active || off.includes(dateOf(b)) || b.start < from || b.start + lengthOf(b) > to),
  )
  const error = duplicate
    ? '人員姓名重複'
    : from >= to
      ? '下班時間須晚於上班時間'
      : conflict
        ? dateOf(conflict) + ' ' + period(conflict) + ' 尚有預約，請先改期或更換設計師。'
        : !rate || +rate < 0 || +rate > 100
          ? '抽成率須在 0 到 100 之間'
          : ''
  return (
    <Panel
      title={existing ? '編輯設計師' : '新增設計師'}
      actions={<Chip color={active ? 'green' : 'gray'}>{active ? '開放預約' : '暫停預約'}</Chip>}
    >
      <form
        className="op-fields"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim() || error) return
          const person: Stylist = {
            name: name.trim(),
            specialty: specialty.trim() || '髮型設計',
            from,
            to,
            rate: +rate,
            initialRate: existing?.initialRate ?? +rate,
            active,
            off,
          }
          if (editing === 'new') {
            s.setTeam([...s.team, person])
            s.selectDesigner(s.team.length)
            c.r.access.add(person.name)
            c.setMessage('已新增 ' + person.name + '，日程表與員工名冊已同步')
          } else {
            s.setTeam(s.team.map((p, i) => (i === editing ? person : p)))
            c.setMessage('已更新設計師班表與抽成')
          }
        }}
      >
        <label>
          設計師姓名
          <input
            required
            disabled={!!existing}
            placeholder="姓名或暱稱"
            maxLength={12}
            value={name}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <label>
          專長
          <input
            placeholder="例如 剪髮、燙染"
            maxLength={26}
            value={specialty}
            onChange={(e) => skill(e.target.value)}
          />
        </label>
        <div className="op-two">
          <label>
            上班時間
            <select value={from} onChange={(e) => start(+e.target.value)}>
              {choices.slice(0, -1).map((v) => (
                <option key={v} value={v}>
                  {time(v)}
                </option>
              ))}
            </select>
          </label>
          <label>
            下班時間
            <select value={to} onChange={(e) => end(+e.target.value)}>
              {choices.slice(1).map((v) => (
                <option key={v} value={v}>
                  {time(v)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          服務抽成（%）
          <input
            type="number"
            min="0"
            max="100"
            step="0.1"
            required
            value={rate}
            onChange={(e) => share(e.target.value)}
          />
        </label>
        <div className="op-pair">
          開放預約
          <Switch label="開放預約" value={active} toggle={enable} />
        </div>
        <div className="op-row ops-leave">
          <label className="op-flex">
            排休日期
            <input type="date" min={today()} value={date} onChange={(e) => pick(e.target.value)} />
          </label>
          <button
            type="button"
            className="op-btn"
            disabled={!date || off.includes(date)}
            onClick={() => days([...off, date])}
          >
            加入排休
          </button>
        </div>
        {!!off.length && (
          <div className="op-actions">
            {off.map((d) => (
              <button
                className="op-btn"
                type="button"
                aria-label={'移除排休 ' + d}
                key={d}
                onClick={() => days(off.filter((k) => k !== d))}
              >
                {d} ×
              </button>
            ))}
          </div>
        )}
        {error && (
          <p role="alert" className="adm-error">
            {error}
          </p>
        )}
        <button className="op-btn main" disabled={!name.trim() || !!error}>
          <Check size={16} />
          {existing ? '儲存變更' : '建立設計師'}
        </button>
      </form>
    </Panel>
  )
}

export function Designers({ c, s }: Props) {
  return (
    <Page
      title="設計師管理"
      note="設定個人班別、排休與抽成率。新增設計師後即可在日程表安排預約。"
      actions={
        <button className="op-btn main" onClick={() => s.selectDesigner('new')}>
          <Plus size={16} />
          新增設計師
        </button>
      }
    >
      <div className="op-split">
        <div className="op-stack">
          <Panel
            title={'設計團隊 · ' + s.team.length + ' 人'}
            actions={
              <button className="op-text" onClick={c.close}>
                回到日程表
              </button>
            }
          >
            {s.team.map((p, i) => {
              const on = p.active && !p.off.includes(s.date)
              return (
                <button
                  key={p.name}
                  className="lune-designer"
                  aria-pressed={s.designer === i}
                  onClick={() => s.selectDesigner(i)}
                >
                  <span className={'lune-person stylist-' + i}>{i > 2 && p.name[0]}</span>
                  <div className="op-flex">
                    <b>{p.name}</b>
                    <small>{p.specialty}</small>
                  </div>
                  <span>
                    {time(p.from)} – {time(p.to)}
                    <small>抽成 {p.rate}%</small>
                  </span>
                  <Chip color={on ? 'green' : 'gray'}>{on ? '可預約' : '休假'}</Chip>
                </button>
              )
            })}
          </Panel>
          <Panel
            title="當日排班"
            actions={
              <input
                aria-label="班表日期"
                type="date"
                value={s.date}
                min={today()}
                onChange={(e) => s.selectDay(e.target.value)}
              />
            }
          >
            <div className="lune-shifts">
              <span />
              {hours.map((h) => (
                <small key={h}>{h}</small>
              ))}
            </div>
            {s.team.map((p, i) => {
              const list = s.visible.filter((b) => b.stylist === i)
              return (
                <div className="lune-shifts" key={p.name}>
                  <b>{p.name}</b>
                  <div>
                    {p.active && !p.off.includes(s.date) && (
                      <i
                        style={{
                          left: ((p.from - 10) / 9) * 100 + '%',
                          width: ((p.to - p.from) / 9) * 100 + '%',
                        }}
                      />
                    )}
                    {list.map((b) => (
                      <span
                        key={b.id}
                        title={b.name + ' ' + period(b)}
                        style={{
                          left: ((b.start - 10) / 9) * 100 + '%',
                          width: (lengthOf(b) / 9) * 100 + '%',
                        }}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
            <small>深紫為已排預約，淡紫為可預約時段，灰色為休息。</small>
          </Panel>
        </div>
        <Person c={c} s={s} key={s.designer} />
      </div>
    </Page>
  )
}

export function Appointments({ s, c }: Props) {
  const [term, find] = useState('')
  const [filter, change] = useState('全部')
  const { r } = c
  const status = (b: Booking) =>
    inactive(b) ? b.status! : !r.orders[b.id] ? '已收款' : b.status || '已預約'
  const day = s.bookings.filter((b) => dateOf(b) === s.date)
  const list = day
    .filter(
      (b) =>
        (filter === '全部' || status(b) === filter) &&
        (s.customer(b) + (b.phone || '') + b.id).toLowerCase().includes(term.trim().toLowerCase()),
    )
    .sort((a, b) => a.start - b.start)
  const amount = (b: Booking) => {
    const bill = r.orders[b.id] || c.receipts.find((sale) => sale.ticket.number === b.id)?.ticket
    return bill ? totals(bill).total : 0
  }
  const rows = [
    ['日期', '時間', '預約編號', '顧客', '設計師', '服務項目', '金額', '狀態'],
    ...list.map((b) => [
      s.date,
      period(b),
      b.id,
      b.name,
      s.team[b.stylist].name,
      s.services[b.service].name,
      amount(b),
      status(b),
    ]),
  ]
  return (
    <Page
      title="預約管理"
      note="管理到店、改期、取消及未到店紀錄，點選服務單即可返回櫃檯收款。"
      actions={
        <>
          {r.access.can('export') && <Csv name="預約明細" rows={rows} />}
          <button className="op-btn main" onClick={() => s.open('new')}>
            <Plus size={16} />
            新增預約
          </button>
        </>
      }
    >
      <Summary
        data={[
          ['當日有效預約', s.visible.length + ' 筆'],
          ['待收款', money(s.pending.reduce((n, b) => n + amount(b), 0))],
          [
            '已收款',
            money(day.filter((b) => status(b) === '已收款').reduce((n, b) => n + amount(b), 0)),
          ],
          ['取消與未到店', day.filter(inactive).length + ' 筆'],
        ]}
      />
      <Panel
        title={
          <>
            <CalendarDays size={17} />
            預約清單
          </>
        }
        actions={
          <div className="op-toolbar">
            <input
              type="date"
              min={today()}
              aria-label="預約清單日期"
              value={s.date}
              onChange={(e) => s.selectDay(e.target.value)}
            />
            <select aria-label="預約狀態" value={filter} onChange={(e) => change(e.target.value)}>
              {['全部', '已預約', '已到店', '服務中', '已收款', '已取消', '未到店'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <input
              aria-label="搜尋預約"
              type="search"
              placeholder="顧客、電話、設計師"
              value={term}
              onChange={(e) => find(e.target.value)}
            />
          </div>
        }
      >
        {list.map((b) => (
          <div className="lune-appt op-bordered" key={b.id}>
            <div>
              <b>{period(b)}</b>
              <small>#{b.id}</small>
            </div>
            <div>
              <b>{b.name}</b>
              <small>{b.phone || '未留電話'}</small>
            </div>
            <div>
              {s.services[b.service].name}
              <small>
                {s.team[b.stylist].name} · {money(amount(b))}
              </small>
            </div>
            <Chip color={inactive(b) ? 'gray' : r.orders[b.id] ? 'blue' : 'green'}>{status(b)}</Chip>
            <div className="op-actions">
              {r.orders[b.id] && (
                <>
                  <button
                    className="op-text"
                    disabled={b.status === '服務中'}
                    onClick={() => s.open(b)}
                  >
                    改期
                  </button>
                  <button
                    disabled={!r.access.can('cancel') || b.status === '服務中'}
                    onClick={() => s.ask(b)}
                  >
                    取消
                  </button>
                  <button
                    className="op-btn"
                    onClick={() => {
                      r.select(b.id)
                      c.close()
                      r.openBasket(!!window.matchMedia?.('(max-width: 900px)').matches)
                    }}
                  >
                    服務單
                  </button>
                </>
              )}
              {status(b) === '已收款' && (
                <button
                  className="op-text"
                  onClick={() =>
                    r.show({
                      name: 'receipt',
                      receipt: c.receipts.find((v) => v.ticket.number === b.id)!,
                    })
                  }
                >
                  查看收據
                </button>
              )}
            </div>
          </div>
        ))}
        {!list.length && (
          <div className="op-blank">
            <CalendarDays />
            查無符合的預約
          </div>
        )}
      </Panel>
    </Page>
  )
}

export function Services({ s, c }: Props) {
  const [list, set] = useState(s.services)
  const [adding, show] = useState(false)
  const [name, write] = useState('')
  const [category, choose] = useState('剪髮')
  const [price, change] = useState('')
  const [length, duration] = useState(1)
  const exists = list.some((p) => p.name === name.trim())
  const valid =
    list.some((p) => !!p.length && p.enabled) &&
    list.every((p) => p.price > 0 && p.price <= 99999 && Number.isInteger(p.price))
  return (
    <Page
      title="服務項目"
      note="變更價格與預約時長只影響新開的服務單，已預約時段保留。"
      actions={
        <>
          <button className="op-btn" onClick={() => show(!adding)}>
            <Plus size={16} />
            新增服務
          </button>
          <button
            className="op-btn main"
            disabled={!valid}
            onClick={() => {
              s.saveServices(list)
              c.setMessage('服務項目已更新')
            }}
          >
            儲存服務
          </button>
        </>
      }
    >
      {adding && (
        <Panel title="新增服務">
          <form
            className="op-fields"
            onSubmit={(e) => {
              e.preventDefault()
              if (!name.trim() || exists || !valid) return
              const newList = [
                ...list,
                {
                  name: name.trim(),
                  category,
                  price: Number(price),
                  photo: list.length,
                  variants: [['單次', 0] as [string, number]],
                  length,
                  enabled: true,
                },
              ]
              set(newList)
              s.saveServices(newList)
              write('')
              change('')
              show(false)
              c.setMessage('已建立 ' + name.trim())
            }}
          >
            <div className="op-two">
              <label>
                服務名稱
                <input maxLength={18} required value={name} onChange={(e) => write(e.target.value)} />
              </label>
              <label>
                服務分類
                <select value={category} onChange={(e) => choose(e.target.value)}>
                  {['剪髮', '燙髮', '染髮', '護理', '造型'].map((cat) => (
                    <option key={cat}>{cat}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="op-two">
              <label>
                服務時間
                <select value={length} onChange={(e) => duration(+e.target.value)}>
                  {[0, 1, 1.5, 2, 2.5, 3, 3.5, 4].map((n) => (
                    <option key={n} value={n}>
                      {n ? n * 60 + ' 分鐘' : '加購項目'}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                服務價格
                <input
                  type="number"
                  required
                  min="1"
                  max="99999"
                  value={price}
                  onChange={(e) => change(e.target.value)}
                />
              </label>
            </div>
            {exists && (
              <p role="alert" className="adm-error">
                服務名稱重複
              </p>
            )}
            <button className="op-btn main" disabled={exists || !name.trim() || !valid}>
              建立並儲存服務
            </button>
          </form>
        </Panel>
      )}
      {[true, false].map((main) => (
        <Panel
          key={String(main)}
          title={
            <>
              <Scissors size={17} />
              {main ? '預約服務' : '加購項目'}
            </>
          }
        >
          {list.map(
            (p, i) =>
              !!p.length === main && (
                <div key={p.name} className="op-row op-bordered ops-item">
                  <div className="op-flex">
                    <b>{p.name}</b>
                    <small>{p.category}</small>
                  </div>
                  {main && (
                    <label>
                      時長
                      <select
                        aria-label={p.name + ' 時長'}
                        value={p.length}
                        onChange={(e) =>
                          set(list.map((v) => (v === p ? { ...v, length: +e.target.value } : v)))
                        }
                      >
                        {[1, 1.5, 2, 2.5, 3, 3.5, 4].map((n) => (
                          <option key={n} value={n}>
                            {n * 60} 分
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    售價
                    <input
                      aria-label={p.name + ' 售價'}
                      type="number"
                      value={p.price || ''}
                      onChange={(e) =>
                        set(list.map((v) => (v === p ? { ...v, price: +e.target.value } : v)))
                      }
                    />
                  </label>
                  <Switch
                    label={p.name + ' 啟用'}
                    value={p.enabled}
                    toggle={(enabled) => set(list.map((v) => (v === p ? { ...v, enabled } : v)))}
                  />
                </div>
              ),
          )}
        </Panel>
      ))}
      {!valid && <p role="alert">請保留至少一項預約服務，售價限 1 至 99999 元。</p>}
    </Page>
  )
}
