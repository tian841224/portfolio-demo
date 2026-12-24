import { useState } from 'react'
import { money } from '../../../features/pos.ts'
import { Modal } from '../Common.tsx'
import type { Register } from '../useRegister.ts'
import { baseLength, dateOf, lengthOf, period, time, today, type SalonModel } from './model.ts'

export function BookingEditor({
  s,
  r,
  admin,
  onSave,
}: {
  s: SalonModel
  r: Register
  admin: boolean
  onSave?: (id: string, date: string) => void
}) {
  const previous = typeof s.editor === 'object' ? s.editor : null
  const walk = s.editor === 'walk'
  const [name, write] = useState(previous?.name || '')
  const [member, identify] = useState(previous?.member || '')
  const [phone, contact] = useState(previous?.phone || '')
  const [date, pick] = useState(previous ? dateOf(previous) : walk ? today() : s.date)
  const [stylist, choose] = useState(
    previous?.stylist ?? s.suggestion?.stylist ?? s.team.findIndex((p) => p.active),
  )
  const [service, select] = useState(
    previous?.service ??
      s.suggestion?.service ??
      s.services.findIndex((p) => p.enabled && p.length > 0),
  )
  const [start, chooseStart] = useState(previous?.start || s.suggestion?.start || 0)
  const item = s.services[service]
  const len =
    (previous?.service === service ? baseLength(previous) : item?.length || 1) +
    (previous?.extension || 0)
  const available = s.slots(date, stylist, len, previous?.id)
  const selected = available.includes(start) ? start : available[0]
  const conflict = s.memberBusy(member, date, selected, len, previous?.id)
  const cancel = s.cancel
  if (cancel)
    return (
      <Modal title="取消預約" close={() => s.ask(null)}>
        <p className="pos-explain">
          {s.customer(cancel)} · {dateOf(cancel)} {period(cancel)}。取消後會釋出時段並保留預約紀錄。
        </p>
        <button className="pos-primary" onClick={() => s.status(cancel, '已取消')}>
          確認取消預約
        </button>
        <button
          className="lune-absent"
          disabled={dateOf(cancel) !== today() || cancel.status === '已到店'}
          onClick={() => s.status(cancel, '未到店')}
        >
          標記未到店
        </button>
      </Modal>
    )
  return (
    <Modal title={previous ? '修改預約' : walk ? '現場開單' : '新增預約'} close={() => s.open(null)}>
      <form
        className="lune-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (!selected || !date || conflict || (!walk && !name.trim())) return
          const id = s.save(
            {
              origin: previous?.origin ?? (walk ? '現場開單' : '櫃檯'),
              name: name.trim() || '現場客',
              member: member || undefined,
              phone,
              date,
              start: selected,
              service,
              stylist,
              length: len,
              status: previous?.status || (walk ? '已到店' : '已預約'),
            },
            previous || undefined,
          )
          if (!id) return
          if (!admin) onSave?.(id, date)
          if (!admin) r.openBasket(!!window.matchMedia?.('(max-width: 900px)').matches)
        }}
      >
        <label>
          會員資料
          <select
            value={member}
            onChange={(e) => {
              identify(e.target.value)
              write(r.members.find((m) => m.id === e.target.value)?.name || '')
            }}
          >
            <option value="">一般顧客</option>
            {r.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} · {m.id}
              </option>
            ))}
          </select>
        </label>
        <div className="lune-fields">
          <label>
            顧客稱呼
            <input
              value={name}
              required={!walk}
              placeholder={walk ? '現場客' : '姓名或暱稱'}
              maxLength={12}
              onChange={(e) => {
                write(e.target.value)
                identify('')
              }}
            />
          </label>
          <label>
            聯絡電話
            <input
              type="tel"
              placeholder="選填，請用示範資料"
              value={phone}
              maxLength={16}
              onChange={(e) => contact(e.target.value)}
            />
          </label>
        </div>
        <div className="lune-fields">
          <label>
            預約日期
            <input
              type="date"
              required
              readOnly={walk}
              value={date}
              min={today()}
              onChange={(e) => pick(e.target.value)}
            />
          </label>
          <label>
            設計師
            <select value={stylist} onChange={(e) => choose(+e.target.value)}>
              {s.team.map((p, i) => (
                <option key={p.name} value={i} disabled={!p.active || p.off.includes(date)}>
                  {p.name}
                  {!p.active || p.off.includes(date) ? '（休假）' : ''}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          主要服務
          <select value={service} onChange={(e) => select(+e.target.value)}>
            {s.services.map(
              (p, i) =>
                p.length > 0 && (
                  <option key={p.name} disabled={!p.enabled && previous?.service !== i} value={i}>
                    {p.name} · {(previous?.service === i ? baseLength(previous) : p.length) * 60} 分 ·{' '}
                    {money(
                      previous?.service === i ? r.orders[previous.id].lines[0].item.price : p.price,
                    )}
                  </option>
                ),
            )}
          </select>
        </label>
        {!!previous?.extension && <p>加購服務另占 {previous.extension * 60} 分鐘，已計入時段。</p>}
        <label>
          {date === today() ? '今日空檔' : '可預約時段'}
          <select
            value={selected || ''}
            disabled={!selected}
            onChange={(e) => chooseStart(+e.target.value)}
          >
            {!selected && (
              <option value="">
                {walk ? '今日無空檔，請改選設計師' : '沒有足夠空檔，請改選日期或設計師'}
              </option>
            )}
            {available.map((h) => (
              <option key={h} value={h}>
                {time(h)} – {time(h + len)}
              </option>
            ))}
          </select>
        </label>
        {conflict && <p role="alert">這位會員在此時段已有預約，請選其他時間。</p>}
        <button
          type="submit"
          disabled={!selected || !item || conflict || (!walk && !name.trim())}
          className="pos-primary"
        >
          {previous ? '儲存預約' : walk ? '建立服務單' : '確認預約'}
        </button>
      </form>
    </Modal>
  )
}
