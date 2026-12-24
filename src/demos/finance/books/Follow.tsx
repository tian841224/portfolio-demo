import { useState } from 'react'
import { ChevronRight, Printer } from 'lucide-react'
import {
  bill,
  channels,
  client,
  clients,
  currency,
  date,
  intervals,
  lastCall,
  lateFor,
  newAmount,
  short,
  total,
} from './accounts'
import { Back, clientName, PrintHeader, Summary, type Props } from './shared'

function Letter({ s, refId, go, confirm }: Props) {
  const who = client(refId)
  const rows = lateFor(s, refId)
  const amount = total(rows)
  const calls = s.follows.filter((f) => f.party === refId).reverse()
  const [next, set] = useState(7)
  const [channel, choose] = useState(channels[0])
  const changed = newAmount(s, refId)
  return (
    <>
      <Back label="逾期追蹤" onClick={() => go('follow')} />
      <div className="kb-document">
        <section className="kb-paper">
          <PrintHeader title="到期款項提醒" />
          <h1>{who.name}</h1>
          <p>{who.contact} 您好，</p>
          {amount > 0 ? (
            <>
              <p>
                截至 {date(0)}，貴方「{who.project}
                」專案尚有以下到期款項。敬請協助核對並告知預計付款日期。若已匯款，請回覆入帳日期及款項用途，以便查核。
              </p>
              {rows.map((r) => {
                const b = bill(s, r.bill)
                return (
                  <button key={b.id} className="kb-row-link" onClick={() => go('claims', b.id)}>
                    <span>
                      {b.id}　{b.service}
                      <small>{date(b.due)} 到期</small>
                    </span>
                    <b>{currency(r.amount)}</b>
                    <ChevronRight size={16} />
                  </button>
                )
              })}
              <Summary lines={[['逾期未收合計', amount]]} />
              <p>
                謝謝您的協助。
                <br />
                嶼間室內設計　帳務組
              </p>
            </>
          ) : (
            <p>這位客戶已無逾期款。</p>
          )}
        </section>
        <aside>
          {amount > 0 && (
            <>
              <div className="kb-headline">
                <h2>追蹤安排</h2>
                <button className="kb-link" onClick={() => window.print()}>
                  <Printer size={16} />
                  列印提醒
                </button>
              </div>
              {changed ? (
                <>
                  <label>
                    方式
                    <select value={channel} onChange={(e) => choose(e.target.value)}>
                      {channels.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    下次追蹤
                    <select value={next} onChange={(e) => set(+e.target.value)}>
                      {intervals.map((i) => (
                        <option key={i} value={i}>
                          {i} 天後　{date(i)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p>只在這個分頁登記，不會寄出信件或聯絡客戶。</p>
                  <button
                    className="kb-solid"
                    onClick={() =>
                      confirm(
                        '登記追蹤',
                        <>
                          <p>
                            {who.name}　{channel}
                          </p>
                          <Summary
                            lines={[
                              ['逾期合計', amount],
                              ['下次追蹤', date(next)],
                            ]}
                          />
                        </>,
                        { op: 'follow', party: who.id, next, channel },
                      )
                    }
                  >
                    核對追蹤
                  </button>
                </>
              ) : (
                <p>這批款項已登記，預計 {date(calls[0].next)} 再次追蹤。</p>
              )}
            </>
          )}
          <h3>追蹤紀錄</h3>
          {!calls.length && <p>還沒有追蹤紀錄。</p>}
          {calls.map((f) => (
            <details key={f.id}>
              <summary>
                {f.id}　{f.channel}　{currency(total(f.lines))}
              </summary>
              <p>下次追蹤　{date(f.next)}</p>
              {f.lines.map((l) => (
                <div key={l.bill}>
                  {l.bill}　{currency(l.amount)}
                </div>
              ))}
            </details>
          ))}
        </aside>
      </div>
    </>
  )
}

export function Follow(props: Props) {
  const { s, refId, go } = props
  const list = clients.map((c) => ({ ...c, lines: lateFor(s, c.id), last: lastCall(s, c.id) }))
  const rows = list
    .filter((c) => c.lines.length || c.last)
    .sort((a, b) => total(b.lines) - total(a.lines))
  if (client(refId)) return <Letter {...props} />
  const late = rows.flatMap((c) => c.lines)
  return (
    <section>
      <header className="kb-heading">
        <div>
          <h1>逾期追蹤</h1>
          <p>只列出逾期未收的請款與已追蹤客戶。</p>
        </div>
        <b>
          {late.length} 張逾期　{currency(total(late))}
        </b>
      </header>
      <div className="kb-aging">
        {[
          [1, 7],
          [8, 30],
          [31, Infinity],
        ].map(([min, max]) => {
          const rows = late.filter((l) => {
            const days = -bill(s, l.bill).due
            return days >= min && days <= max
          })
          return (
            <div key={min}>
              <span>
                {min === 31 ? '31 天以上' : min + '–' + max + ' 天'}　{rows.length} 張
              </span>
              <strong>{currency(total(rows))}</strong>
              <i style={{ width: (100 * total(rows)) / (total(late) || 1) + '%' }} />
            </div>
          )
        })}
      </div>
      {rows.map((c) => (
        <button key={c.id} className="kb-row-follow" onClick={() => go('follow', c.id)}>
          <span>
            <b>{c.name}</b>
            <small>
              {c.contact}　·　{c.lines.length} 張逾期
            </small>
          </span>
          <span className="kb-late">
            {c.lines.length ? '最久 ' + -bill(s, c.lines[0].bill).due + ' 天' : '已清'}
          </span>
          <span>
            {!c.last ? '尚未追蹤' : newAmount(s, c.id) ? '餘額已變更' : '下次 ' + short(c.last.next)}
          </span>
          <b>{currency(total(c.lines))}</b>
          <ChevronRight size={17} />
        </button>
      ))}
      {!rows.length && <p>目前沒有逾期款項。</p>}
    </section>
  )
}

export function Journal({ s, go, refId }: Props) {
  const rows = [...s.journal].reverse().filter((j) => !refId || refId === j.party)
  return (
    <section>
      <header className="kb-heading">
        <div>
          <h1>作業日誌</h1>
          <p>依登記順序排列，撤回仍保留原始憑據。</p>
        </div>
        <select aria-label="選擇客戶" value={refId} onChange={(e) => go('journal', e.target.value)}>
          <option value="">所有客戶</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </header>
      {rows.map((j) => (
        <button
          className="kb-log"
          key={j.id}
          onClick={() => go(j.view, j.ref, j.view === 'bank' ? 'all' : '')}
        >
          <span>
            {short(j.day)}　{j.time}
            <small>{j.id}</small>
          </span>
          <span>
            {clientName(j.party)}　{j.kind}
            <small>{j.detail}</small>
          </span>
          <b>{currency(j.amount)}</b>
          <ChevronRight size={16} />
        </button>
      ))}
      {!rows.length && <p>這位客戶目前沒有操作紀錄。</p>}
    </section>
  )
}
