import { ArrowLeft, ArrowRight, Check, Download, Pencil } from 'lucide-react'
import { useState } from 'react'
import type { Scope } from './Linmu'
import { photos, numberOf } from './photos'
import {
  blocker,
  commit,
  estimate,
  finalClips,
  idLabel,
  pinLabel,
  purposes,
  sameRecord,
  summary,
  tw,
  type Brief,
  type Clip,
  type RecordPage,
} from './studio'

function Invoice({ b }: { b: Brief }) {
  const q = estimate(b)
  return (
    <div className="lm-invoice" aria-live="polite">
      <h2>
        估價<small>新台幣</small>
      </h2>
      <dl>
        <div>
          <dt>拍攝 {b.hours} 小時</dt>
          <dd>{tw(q.base)}</dd>
        </div>
        <div>
          <dt>含 {q.included} 張精修</dt>
          <dd>已含</dd>
        </div>
        <div>
          <dt>加修 {q.extra} 張 × 1,600</dt>
          <dd>{tw(q.retouch)}</dd>
        </div>
        <div>
          <dt>趕件</dt>
          <dd>{tw(q.rush)}</dd>
        </div>
        <div className="lm-sum">
          <dt>預估總額</dt>
          <dd>{tw(q.total)}</dd>
        </div>
        {q.gap !== null && (
          <>
            <div>
              <dt>預算</dt>
              <dd>{tw(Number(b.budget))}</dd>
            </div>
            <div>
              <dt>{q.gap < 0 ? '超出預算' : '剩餘預算'}</dt>
              <dd>{tw(Math.abs(q.gap))}</dd>
            </div>
          </>
        )}
      </dl>
      <p>模擬報價不含模特兒、場租、交通及商業授權，細節另議。</p>
    </div>
  )
}
function References({ clips }: { clips: Clip[] }) {
  return (
    <ul>
      {clips.map((c) => {
        const p = photos[c.id]
        return (
          <li key={c.id}>
            <div className="lm-detail">
              <img src={p.src} alt={p.alt} />
              {c.pin && <i className="lm-spot" style={{ left: c.pin[0] + '%', top: c.pin[1] + '%' }} />}
            </div>
            <div>
              <strong>
                {numberOf(p)}　{p.title}
              </strong>
              <small>
                {p.project.name}　／　{c.usage}
              </small>
              {c.note && <p>{c.note}</p>}
              {c.pin && <small>{pinLabel(c.pin)}</small>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
export function Commission({ d, set, go }: Scope) {
  const b = d.brief
  const patch = (p: Partial<Brief>) => set({ ...d, brief: { ...b, ...p } })
  const clips = finalClips(d)
  const error = blocker(d)
  return (
    <section className="lm-page">
      <div className="lm-bar">
        <h1>拍攝委託</h1>
        {d.parent && <button onClick={() => go('records', d.parent!)}>沿用 {idLabel(d.parent)}</button>}
      </div>
      <p className="lm-help">以選片說明新案的拍攝方向，預算按新案的交件張數估算。請勿輸入個人資料。</p>
      <div className="lm-layout">
        <div className="lm-form">
          <div className="lm-pair">
            <label>
              拍攝用途
              <select value={b.purpose} onChange={(e) => patch({ purpose: e.target.value })}>
                {purposes.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label>
              拍攝時數
              <select value={b.hours} onChange={(e) => patch({ hours: e.target.value === '4' ? 4 : 8 })}>
                <option value="4">半日・4 小時</option>
                <option value="8">全日・8 小時</option>
              </select>
            </label>
            <label>
              精修交件數量
              <select value={b.quantity} onChange={(e) => patch({ quantity: Number(e.target.value) })}>
                {Array.from({ length: 15 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1} 張
                  </option>
                ))}
              </select>
            </label>
            <label>
              交期
              <select value={Number(b.fast)} onChange={(e) => patch({ fast: e.target.value === '1' })}>
                <option value="0">一般・10 個工作日</option>
                <option value="1">趕件・3 個工作日</option>
              </select>
            </label>
          </div>
          <label>
            預算上限（NT$）
            <input
              inputMode="numeric"
              autoComplete="off"
              maxLength={7}
              value={b.budget}
              onChange={(e) => patch({ budget: e.target.value })}
            />
          </label>
          <label>
            拍攝構想（選填）
            <textarea
              value={b.idea}
              placeholder="希望的氛圍、場地、版面需求"
              maxLength={400}
              onChange={(e) => patch({ idea: e.target.value })}
            />
          </label>
          <div className="lm-bar">
            <h2>參考選片　{clips.length} 張</h2>
            <button onClick={() => go('picks')}>
              <Pencil size={15} />
              編輯選片
            </button>
          </div>
          {!!d.picks.length && (
            <label className="lm-checkbox">
              <input type="checkbox" checked={b.omit} onChange={(e) => patch({ omit: e.target.checked })} />
              此次不附圖
            </label>
          )}
          {!d.picks.length && <p>此案可以先不附圖，或回到印樣挑幾張參考照。</p>}
          <References clips={clips} />
        </div>
        <aside>
          <Invoice b={b} />
          {error && (
            <p className="lm-alert" role="alert">
              {error}
            </p>
          )}
          <button className="lm-action" disabled={!!error} onClick={() => go('review')}>
            預覽委託內容
            <ArrowRight size={17} />
          </button>
        </aside>
      </div>
    </section>
  )
}
function Details({ clips, b }: { clips: Clip[]; b: Brief }) {
  return (
    <div className="lm-brief">
      <h2>{b.purpose}</h2>
      <p>
        {b.hours} 小時拍攝　／　精修 {b.quantity} 張　／　{b.fast ? 3 : 10} 個工作日
      </p>
      {b.idea && <p>{b.idea}</p>}
      <h2>定稿參考　{clips.length} 張</h2>
      {!clips.length && <p>此次不附參考圖。</p>}
      <References clips={clips} />
    </div>
  )
}
export function Review({ d, set, go }: Scope) {
  const error = blocker(d)
  const exists = d.records.find((r) => !r.cancelled && sameRecord(r, d))
  function issue() {
    const next = commit(d)
    if (next !== d) {
      set(next)
      go('records', next.records[0].id)
    }
  }
  return (
    <section className="lm-page">
      <div className="lm-bar">
        <h1>委託預覽</h1>
        <button onClick={() => go('brief')}>
          <ArrowLeft size={16} />
          返回編輯
        </button>
      </div>
      <p className="lm-help">請核對用途、交期及參考圖上的註記。確認後只會在此分頁保留紀錄，沒有寄出郵件。</p>
      <div className="lm-layout">
        <Details b={d.brief} clips={finalClips(d)} />
        <aside>
          <Invoice b={d.brief} />
          {error ? (
            <>
              <p role="alert">{error}</p>
              <button className="lm-action" onClick={() => go('brief')}>
                調整需求
              </button>
            </>
          ) : exists ? (
            <>
              <p>相同內容已經確認過。</p>
              <button className="lm-action" onClick={() => go('records', exists.id)}>
                檢視 {idLabel(exists.id)}
              </button>
            </>
          ) : (
            <button className="lm-action" onClick={issue}>
              確認模擬委託
              <Check size={17} />
            </button>
          )}
        </aside>
      </div>
    </section>
  )
}
function download(r: RecordPage) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([summary(r)], { type: 'text/plain;charset=utf-8' }))
  link.download = 'LINMU-' + r.id + '.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 2000)
}
export function History({ d, set, go, id }: Scope & { id: number }) {
  const [action, ask] = useState<'cancel' | 'reuse'>()
  const r = d.records.find((row) => row.id === id)
  if (!r)
    return (
      <section className="lm-page">
        <div className="lm-bar">
          <h1>委託紀錄</h1>
          <button onClick={() => go('brief')}>
            編輯需求
            <ArrowRight size={16} />
          </button>
        </div>
        <p className="lm-help">
          {id ? '找不到這份委託。' : ''}紀錄只保存在此分頁。示範過程不寄信、不保留檔期。
        </p>
        {!d.records.length && <p>尚未確認委託。</p>}
        {d.records.map((r) => (
          <button key={r.id} className="lm-history" onClick={() => go('records', r.id)}>
            <b>{idLabel(r.id)}</b>
            <span>
              {r.brief.purpose}　／　{r.brief.quantity} 張
            </span>
            <span>{tw(estimate(r.brief).total)}</span>
            <span>{r.cancelled ? '已撤回' : '已確認'}</span>
            <ArrowRight size={17} />
          </button>
        ))}
      </section>
    )
  function confirm() {
    if (!r) return
    if (action === 'cancel')
      set({ ...d, records: d.records.map((a) => (a.id === r.id ? { ...a, cancelled: true } : a)) })
    if (action === 'reuse') {
      const groups =
        d.picks.length && !d.groups.some((g) => JSON.stringify(g) === JSON.stringify(d.picks))
          ? [...d.groups, d.picks]
          : d.groups
      set({ ...d, parent: r.id, brief: r.brief, picks: r.clips, previous: d.picks, groups })
      go('brief')
    }
    ask(undefined)
  }
  return (
    <section className="lm-page">
      <div className="lm-bar">
        <h1>
          {idLabel(r.id)}　{r.cancelled ? '已撤回' : '已確認'}
        </h1>
        <button onClick={() => go('records')}>
          全部紀錄
          <ArrowRight size={15} />
        </button>
      </div>
      <p className="lm-help">
        {r.parent ? '沿用 ' + idLabel(r.parent) + ' 修訂。' : ''}
        模擬委託已儲存在此分頁，沒有寄出郵件或保留檔期。
      </p>
      <div className="lm-layout">
        <Details b={r.brief} clips={r.clips} />
        <aside>
          <Invoice b={r.brief} />
          <button className="lm-action" onClick={() => download(r)}>
            下載委託摘要
            <Download size={17} />
          </button>
          {action ? (
            <div className="lm-confirm">
              <p>
                {action === 'cancel'
                  ? '撤回後仍可查閱這次委託。'
                  : '將替換目前的拍攝需求，原本的選片另存成組。舊委託仍會保留。'}
              </p>
              <button onClick={() => ask(undefined)}>返回</button>
              <button onClick={confirm}>{action === 'cancel' ? '確認撤回' : '套用為新版本'}</button>
            </div>
          ) : (
            <div className="lm-buttons">
              <button onClick={() => ask('reuse')}>沿用此版本</button>
              {!r.cancelled && <button onClick={() => ask('cancel')}>撤回委託</button>}
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}
