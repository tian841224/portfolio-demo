import { useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronRight, Lock, Search, Truck } from 'lucide-react'
import {
  person,
  priority,
  stamp,
  status,
  waitText,
  tracking,
  period,
  type Ticket,
  type Service,
} from './service'
import { Conversation, Compose, Summary, Empty, type Props } from './ui'

type Mode = '公開回覆' | '內部筆記' | '安排收件'
function Reply({ s, t, confirm, run, go }: Props & { t: Ticket }) {
  const [mode, set] = useState<Mode>(t.stage === 'closed' ? '內部筆記' : '公開回覆')
  const [plan, offer] = useState<Service>('收回檢測')
  const [text, setText] = useState('')
  const [memo, setMemo] = useState('')
  const locked = t.stage === 'closed'
  const canOffer = t.stage === 'waiting' || t.stage === 'open'
  const note = mode === '內部筆記'
  const blocked = s.tickets
    .filter((x) => x.stage === 'booked' && (x.slot ?? 0) < (t.slot ?? 0))
    .sort((a, b) => a.slot! - b.slot!)[0]
  const choices: Mode[] = locked
    ? ['內部筆記']
    : canOffer
      ? ['公開回覆', '內部筆記', '安排收件']
      : ['公開回覆', '內部筆記']
  const send = (value: string) =>
    run({ op: note ? 'note' : 'reply', id: t.id, text: value }, () => {
      set(locked ? '內部筆記' : '公開回覆')
    })
  const collect = t.plan === '到府換貨' ? '模擬收回與換貨' : '模擬收件'
  return (
    <section className="yr-reply">
      {t.stage === 'offer' && (
        <button className="yr-link" onClick={() => go('ticket', t.id, t.user)}>
          待選時間，切換顧客端預約 <ArrowRight size={15} />
        </button>
      )}
      {t.stage === 'booked' &&
        (blocked ? (
          <button className="yr-link" onClick={() => go('desk', blocked.id)}>
            先處理較早預約 {blocked.id} <ArrowRight size={15} />
          </button>
        ) : (
          <button
            className="yr-primary"
            onClick={() =>
              confirm(
                collect,
                <p>
                  {tracking(t)}　{period(t.slot!)}
                  。展示時間會推進至收件時段，其他服務單的回覆期限也會一起更新。
                </p>,
                collect,
                () => run({ op: 'collect', id: t.id }),
              )
            }
          >
            <Truck size={16} />
            {collect}
          </button>
        ))}
      {t.stage === 'collected' && (
        <button
          className="yr-primary"
          onClick={() =>
            confirm(
              '模擬檢測完成',
              <p>完成檢測，按登錄地址寄回原機，等待顧客確認。</p>,
              '完成檢測並寄回',
              () => run({ op: 'send', id: t.id }),
            )
          }
        >
          完成檢測並寄回
        </button>
      )}
      <div className="yr-tabs">
        {choices.map((c) => (
          <button
            key={c}
            aria-pressed={mode === c}
            onClick={() => {
              set(c)
            }}
          >
            {c === '內部筆記' && <Lock size={13} />}
            {c}
          </button>
        ))}
      </div>
      {mode === '安排收件' ? (
        <>
          <div className="yr-service">
            {(['收回檢測', '到府換貨'] as Service[]).map((v) => (
              <button key={v} aria-pressed={plan === v} onClick={() => offer(v)}>
                <b>{v}</b>
                <small>{v === '收回檢測' ? '檢測後將原機寄回' : '現場收回並交付替換機'}</small>
              </button>
            ))}
          </div>
          <button
            className="yr-primary"
            onClick={() =>
              confirm(
                '提出' + plan,
                <p>
                  {person(t.user).name}　·　{person(t.user).unit}。顧客收到方案後，會在原單選擇時段。
                </p>,
                '送出方案',
                () => run({ op: 'offer', id: t.id, service: plan }),
              )
            }
          >
            送出方案
          </button>
        </>
      ) : (
        <>
          {note ? (
            <p className="yr-internal">只有客服能看到筆記，回覆期限不變。</p>
          ) : (
            <div className="yr-quick">
              <button
                onClick={() =>
                  setText(
                    t.risk
                      ? '請保持停用並遠離機器。如有危險請先聯絡 119。確認環境安全後，我們會安排專人協助。'
                      : '收到您的說明，請先停止使用。方便安排到府收件嗎？',
                  )
                }
              >
                帶入{t.risk ? '安全提醒' : '收件詢問'}
              </button>
            </div>
          )}
          <Compose
            privateNote={note}
            id="yr-reply"
            key={mode}
            label={note ? '儲存筆記' : '送出回覆'}
            draft={note ? { value: memo, change: setMemo } : { value: text, change: setText }}
            placeholder={note ? '僅限內部查閱…' : '顧客會收到這則訊息…'}
            send={send}
          />
        </>
      )}
    </section>
  )
}
function Panel(props: Props & { t: Ticket }) {
  const { s, t, go } = props
  const p = person(t.user)
  return (
    <article className="yr-panel">
      <div className="yr-topline">
        <button className="yr-back" onClick={() => go('desk')}>
          <ArrowLeft size={16} />
          收件匣
        </button>
        <button className="yr-link" onClick={() => go('ticket', t.id, t.user)}>
          查看顧客端 <ArrowRight size={15} />
        </button>
      </div>
      <div className="yr-caption">
        <span>
          {t.id}　·　{p.name}
        </span>
        <small>{stamp(t.messages[0].time)} 建立</small>
      </div>
      <h2>{t.topic}</h2>
      <p className="yr-record">
        {p.unit}　K1 義式咖啡機　·　保固至 {p.until}　·　{p.district}
      </p>
      <Summary t={t} s={s} agent />
      <Conversation thread={t} agent />
      <Reply {...props} key={t.stage} />
    </article>
  )
}

export default function Desk(props: Props) {
  const { s, selected, go } = props
  const [query, set] = useState('')
  const [filter, choose] = useState('全部')
  const list = [...s.tickets].sort(
    (a, b) => priority(a) - priority(b) || b.messages.at(-1)!.time - a.messages.at(-1)!.time,
  )
  const pending = list.filter((x) => x.due !== undefined)
  const visible = list.filter((t) => {
    const p = person(t.user)
    if (![t.id, t.topic, p.name, p.unit].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
      return false
    if (filter === '待回覆') return t.due !== undefined
    if (filter === '收件中')
      return t.stage === 'booked' || t.stage === 'collected' || t.stage === 'offer'
    return true
  })
  const t = selected ?? visible[0]
  return (
    <main className={'yr-desk ' + (selected ? 'yr-picked' : '')}>
      <section className="yr-list">
        <header>
          <span>周安　／　示範班次　{stamp(s.time)}</span>
          <h1>服務收件匣</h1>
          <p>
            {pending.length} 件待回覆　·　{pending.filter((t) => s.time >= t.due!).length} 件逾期
          </p>
        </header>
        <label className="yr-find">
          <Search size={15} />
          <input
            value={query}
            onChange={(e) => {
              set(e.target.value)
              if (selected) go('desk', undefined, undefined, true)
            }}
            placeholder="姓名、單號、主題或機身編號"
            aria-label="搜尋服務單"
          />
        </label>
        <div className="yr-tabs">
          {['全部', '待回覆', '收件中'].map((key) => (
            <button
              key={key}
              aria-pressed={filter === key}
              onClick={() => {
                choose(key)
                if (selected) go('desk', undefined, undefined, true)
              }}
            >
              {key}
            </button>
          ))}
        </div>
        {visible.map((x) => (
          <button
            key={x.id}
            className="yr-case"
            aria-pressed={t === x}
            onClick={() => go('desk', x.id)}
          >
            <span>
              <small>
                {x.id}　{person(x.user).name}
              </small>
              <small className={x.due && x.due <= s.time ? 'yr-danger' : ''}>
                {waitText(x, s.time)}
              </small>
            </span>
            <b>
              {x.topic}
              <ChevronRight size={16} />
            </b>
            <span>{x.due ? status(x) + '　' + stamp(x.due) + ' 前' : (x.plan ?? 'K1 義式咖啡機')}</span>
          </button>
        ))}
        {!visible.length && <Empty />}
      </section>
      {t ? (
        <Panel {...props} t={t} key={t.id} />
      ) : (
        <div className="yr-panel">
          <p>試試其他篩選條件。</p>
        </div>
      )}
    </main>
  )
}
