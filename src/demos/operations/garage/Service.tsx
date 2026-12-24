import { useState, type ReactNode } from 'react'
import { ArrowRight, Check, ChevronRight, Plus, Smartphone } from 'lucide-react'
import type { Scope } from './Garage'
import {
  available,
  batch,
  bays,
  cash,
  catalog,
  causes,
  cost,
  invoiceBlock,
  price,
  statuses,
  total,
  usingBay,
  vehicles,
  type Line,
} from './orders'
import { Condition } from './Intake'

function Item({ id, children, full = false }: { id: number; children?: ReactNode; full?: boolean }) {
  const item = catalog[id]
  return (
    <div className="la-item">
      <img src={item.photo} alt="" />
      <div>
        <b className="la-name">{item.name}</b>
        <p>
          {item.part}　{item.qty} {item.unit} × {cash(item.cost)}
        </p>
        <p>
          工資 {item.minutes} 分鐘　{cash(item.minutes * 20)}
          {full && '　｜　' + item.cover}
        </p>
      </div>
      <strong>{cash(price(id))}</strong>
      {children}
    </div>
  )
}
export function Estimate({ s, j, go, apply }: Scope) {
  const next = batch(j) + 1
  const remaining = catalog.map((_, i) => i).filter((id) => !j.lines.some((l) => l.id === id))
  return (
    <>
      <div className="la-title">
        <h1>{j.lines.length ? '追加估價' : '維修估價'}</h1>
        <small>工資每小時 $1,200　／　含稅</small>
      </div>
      <div className="la-split">
        <section>
          {j.billed ? (
            <p>帳單已核定，不能再追加。</p>
          ) : (
            <>
              <p className="la-muted">選擇要送交車主的工項。車身記號只作為接車憑證。</p>
              <div className="la-items">
                {remaining.map((id) => {
                  const chosen = j.draft.includes(id)
                  return (
                    <button
                      key={id}
                      className="la-pick"
                      aria-pressed={chosen}
                      onClick={() => apply({ job: j.id, type: 'toggle', part: id })}
                    >
                      <Item id={id}>
                        <span>{chosen ? <Check size={19} /> : <Plus size={19} />}</span>
                      </Item>
                    </button>
                  )
                })}
              </div>
              {!remaining.length && <p>所有可用工項都已經送出。</p>}
            </>
          )}
          {!!j.lines.length && (
            <div className="la-sent">
              <h2>已發送估價</h2>
              {j.lines.map((l) => (
                <div key={l.id}>
                  <span>
                    第 {l.batch} 批　{catalog[l.id].name}
                  </span>
                  <b>{statuses[l.status]}</b>
                </div>
              ))}
              <button onClick={() => go('owner')}>
                查看車主回覆
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </section>
        <aside>
          <h2>{j.billed ? '車主同意項目' : '第 ' + next + ' 批草稿'}</h2>
          {!j.billed && (
            <>
              {j.draft.map((i) => (
                <div className="la-cost" key={i}>
                  <span>
                    {catalog[i].name}
                    <small>
                      {available(s, i) < catalog[i].qty ? '需叫料' : '有庫存'}　／　{catalog[i].cover}
                    </small>
                  </span>
                  <b>{cash(price(i))}</b>
                </div>
              ))}
              <div className="la-sum">
                <span>本批估價</span>
                <strong>{cash(total(j.draft))}</strong>
              </div>
              <p>僅計入本批項目，車主同意後才可開工。</p>
              <button
                className="la-action"
                disabled={!j.draft.length}
                onClick={() => apply({ job: j.id, type: 'send' }) && go('owner')}
              >
                <Smartphone size={17} />
                {next === 1 ? '發送估價' : '發送追加估價'}
              </button>
            </>
          )}
          {!!j.lines.length && (
            <>
              <p>先前已同意　{cash(cost(j))}</p>
              <button className="la-light" onClick={() => go(j.billed ? 'bill' : 'work')}>
                回工單
                <ChevronRight size={18} />
              </button>
            </>
          )}
        </aside>
      </div>
    </>
  )
}
export function Owner({ j, go, apply }: Scope) {
  const pending = j.lines.filter((l) => l.status === 'pending')
  const draft = pending.filter((l) => l.choice !== null)
  const extra = total(draft.filter((l) => l.choice === 'yes').map((l) => l.id))
  const [saved, confirm] = useState(false)
  const [done, report] = useState('')
  return (
    <>
      <div className="la-title">
        <h1>車主確認</h1>
        <span>
          {vehicles[j.car].name}　／　預計 {j.intake.due} 交車
        </span>
      </div>
      <details className="la-fold">
        <summary>查看接車照片與紀錄　{j.marks.length} 處</summary>
        <p>
          里程 {j.intake.km} km　油量 {j.intake.fuel}/8
        </p>
        <p>{j.intake.note}</p>
        <Condition j={j} />
      </details>
      {!j.lines.length ? (
        <button className="la-action" onClick={() => go('estimate')}>
          先發送估價
          <ArrowRight size={18} />
        </button>
      ) : (
        <div className="la-split">
          <section>
            {!!pending.length && (
              <p className="la-muted">可先回覆部分工項。保留的項目暫不施作，送出後無法更改已回覆的決定。</p>
            )}
            {Array.from({ length: batch(j) }, (_, i) => batch(j) - i).map((n) => (
              <div key={n} className="la-batch">
                <h2>
                  第 {n} 批{n === 1 ? '估價' : '追加估價'}
                </h2>
                {j.lines
                  .filter((l) => l.batch === n)
                  .map((l) => {
                    const item = catalog[l.id]
                    return (
                      <div key={l.id} className="la-line">
                        <Item id={l.id} full />
                        <p>{item.reason}</p>
                        {l.status === 'pending' ? (
                          <div role="group" className="la-vote" aria-label={item.name}>
                            {(['yes', 'no', null] as const).map((choice, k) => (
                              <button
                                key={k}
                                disabled={saved}
                                aria-pressed={l.choice === choice}
                                onClick={() => {
                                  apply({ job: j.id, type: 'decide', part: l.id, choice })
                                  report('')
                                }}
                              >
                                {['同意', '不同意', '保留'][k]}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <strong className="la-result">
                            {l.status === 'rejected' ? '不同意・不收費' : '已同意　／　' + statuses[l.status]}
                          </strong>
                        )}
                      </div>
                    )
                  })}
              </div>
            ))}
          </section>
          <aside>
            <h2>授權明細</h2>
            <div className="la-cost">
              <span>先前已同意</span>
              <b>{cash(cost(j))}</b>
            </div>
            <div className="la-cost">
              <span>這次選擇同意</span>
              <b>{cash(extra)}</b>
            </div>
            <div className="la-sum">
              <span>合計</span>
              <strong>{cash(cost(j) + extra)}</strong>
            </div>
            <p>
              已選 {draft.length} 項回覆，仍保留 {pending.length - draft.length} 項。金額含工資、零件與稅額。
            </p>
            {done && <p role="status">{done}</p>}
            {saved ? (
              <div className="la-confirm">
                <p>確認這 {draft.length} 項決定？車坊可立即為同意的項目備料。</p>
                <button
                  className="la-action"
                  onClick={() => {
                    if (apply({ job: j.id, type: 'accept' })) {
                      confirm(false)
                      report('已回覆 ' + draft.length + ' 項。其餘保留項目可稍後決定。')
                    }
                  }}
                >
                  確認授權
                </button>
                <button onClick={() => confirm(false)}>繼續編輯</button>
              </div>
            ) : (
              !!pending.length && (
                <button disabled={!draft.length} className="la-action" onClick={() => confirm(true)}>
                  送出回覆
                  <ArrowRight size={17} />
                </button>
              )
            )}
            {!saved && (
              <button className="la-light" onClick={() => go(j.billed ? 'bill' : 'work')}>
                {j.billed ? '檢視帳單' : '切換到維修工位'}
                <ChevronRight size={16} />
              </button>
            )}
          </aside>
        </div>
      )}
    </>
  )
}
function Task({ j, s, l, apply, go }: Scope & { l: Line }) {
  const [reason, set] = useState(0)
  const item = catalog[l.id]
  const missing = item.qty - l.reserved
  const busy = j.lines.some((t) => t.status === 'working')
  const ids = { job: j.id, part: l.id }
  const returned = l.status === 'returned'
  return (
    <div className="la-task">
      <div>
        <img src={item.photo} alt="" />
        <div>
          <h2 className="la-name">{item.name}</h2>
          <span>
            {item.code}　{item.qty} {item.unit}　／　{item.minutes} 分
          </span>
        </div>
        <b>{statuses[l.status]}</b>
      </div>
      {l.issues.map((v, i) => (
        <p key={i} className="la-defect">
          第 {i + 1} 次退回　{v}
        </p>
      ))}
      {l.status === 'pending' && (
        <button className="la-light" onClick={() => go('owner')}>
          由車主決定
          <ChevronRight size={16} />
        </button>
      )}
      {l.status === 'parts' && (
        <>
          <p>
            已保留 {l.reserved} {item.unit}，尚缺 {missing} {item.unit}，到貨後才能開工。
          </p>
          <button className="la-action" onClick={() => apply({ ...ids, type: 'order' })}>
            叫料 {missing} {item.unit}
          </button>
        </>
      )}
      {l.status === 'ordered' && (
        <button className="la-action" onClick={() => apply({ ...ids, type: 'arrive' })}>
          驗收入庫 {missing} {item.unit}
        </button>
      )}
      {(l.status === 'ready' || returned) && (
        <>
          <p>
            {busy
              ? '此車已有施工項目，請先完工送驗。'
              : returned
                ? '重作沿用原零件，不再次扣料。'
                : '已保留 ' + l.reserved + ' ' + item.unit + '。選擇工位，領料後開始施工。'}
          </p>
          <div className="la-buttons">
            {bays.map((name, bay) => {
              const used = usingBay(s, bay)
              return (
                <button
                  key={bay}
                  className="la-light"
                  disabled={busy || !!used}
                  onClick={() => apply({ ...ids, type: 'start', bay })}
                >
                  {name}　{used ? '使用中' : returned ? '重作' : '開工'}
                </button>
              )
            })}
          </div>
        </>
      )}
      {l.status === 'working' && (
        <>
          <p>
            {bays[l.bay]}　已領用 {l.used} {item.unit}
          </p>
          <button className="la-action" onClick={() => apply({ ...ids, type: 'complete' })}>
            完工送驗
            <ArrowRight size={16} />
          </button>
        </>
      )}
      {l.status === 'review' && (
        <div className="la-check">
          <button className="la-action" onClick={() => apply({ ...ids, type: 'pass' })}>
            <Check size={16} />
            覆核通過
          </button>
          <div>
            <select
              aria-label={item.name + '退回原因'}
              value={reason}
              onChange={(e) => set(Number(e.target.value))}
            >
              {causes.map((option, i) => (
                <option value={i} key={i}>
                  {option}
                </option>
              ))}
            </select>
            <button onClick={() => apply({ ...ids, type: 'fail', reason })}>退回重作</button>
          </div>
        </div>
      )}
      {l.status === 'done' && (
        <p>
          {bays[l.bay]}　實際領用 {l.used} {item.unit}
        </p>
      )}
    </div>
  )
}
export function Workshop(props: Scope) {
  const { j, s, go } = props
  const blocked = invoiceBlock(j)
  return (
    <>
      <div className="la-title">
        <h1>維修工位</h1>
        {!j.billed && (
          <button className="la-light" onClick={() => go('estimate')}>
            <Plus size={16} />
            追加估價
          </button>
        )}
      </div>
      <div className="la-split">
        <section>
          <div className="la-bays">
            {bays.map((b, i) => {
              const job = usingBay(s, i)
              return (
                <button key={i} disabled={!job} onClick={() => job && go('work', job.id)}>
                  <span>{b}</span>
                  <b>{job ? vehicles[job.car].plate : '可用'}</b>
                </button>
              )
            })}
          </div>
          {!j.lines.length && (
            <button onClick={() => go('estimate')}>
              此工單尚無估價，前往估價
              <ChevronRight />
            </button>
          )}
          {j.lines.map((l) => (
            <Task key={l.id} {...props} l={l} />
          ))}
        </section>
        <aside>
          <h2>材料與工資</h2>
          {j.lines
            .filter((l) => l.status !== 'rejected' && l.status !== 'pending')
            .map((l) => {
              const item = catalog[l.id]
              return (
                <div key={l.id} className="la-cost">
                  <span>
                    {item.part}
                    <small>
                      已保留 {l.reserved}　領用 {l.used}　庫存可用 {available(s, l.id)}
                    </small>
                  </span>
                  <b>{cash(price(l.id))}</b>
                </div>
              )
            })}
          <div className="la-sum">
            <span>同意總額</span>
            <strong>{cash(cost(j))}</strong>
          </div>
          {blocked && <p>{blocked}</p>}
          <button className="la-action" disabled={!!blocked} onClick={() => go('bill')}>
            核對帳單
            <ArrowRight size={16} />
          </button>
          {j.lines.some((l) => l.status === 'pending') && (
            <button className="la-light" onClick={() => go('owner')}>
              查看待回覆項目
            </button>
          )}
        </aside>
      </div>
    </>
  )
}
