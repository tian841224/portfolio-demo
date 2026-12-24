import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Download } from 'lucide-react'
import { trim } from './carton'
import {
  average,
  check,
  currency,
  estimate,
  faces,
  processes,
  same,
  stocks,
  type Draft,
  type Proof,
} from './studio'
import { specification, template } from './output'
import type { Scope } from './Press'

function Price({ v }: { v: Draft }) {
  const q = estimate(v)
  const paper = stocks[v.paper]
  const lines = [
    ['紙張 ' + q.totalSheets + ' 張 × ' + currency(paper.unitCents / 100), q.board],
    ['開版及' + processes[v.process], q.press],
    ['刀模製作', q.die],
    ['模切及糊盒', q.finish],
    ['營業稅 5%', q.tax],
  ] as const
  return (
    <div className="prx-costs">
      {lines.map(([a, b]) => (
        <div className="prx-line" key={a}>
          <span>{a}</span>
          <span>{currency(b)}</span>
        </div>
      ))}
      <div className="prx-line">
        <b>{v.quantity} 盒・含稅</b>
        <strong>NT{currency(q.total)}</strong>
      </div>
      <small>平均每盒 NT${average(q.total, v.quantity)}</small>
      <details>
        <summary>拼版與估價依據</summary>
        <p>
          單盒含出血 {q.width} × {q.height} mm。可印區 630 × 470 mm，採{q.turned ? '旋轉 90°' : '正向'}
          排列，每張 {q.capacity} 盒。用紙 {q.count} 張，另加 5% 損耗，最低 20 張。
        </p>
        <p>
          {v.process ? '單色開版 $690，每張 $1.8。' : '四色開版 $1,620，每張 $4.3。'}刀模基本費
          $1,150，按含出血長寬和每 mm 加 $1.45。模切糊盒基本費 $460，每盒加
          $1.25。各項費用進位至整元，稅額四捨五入。
        </p>
      </details>
    </div>
  )
}
function Description({ v }: { v: Draft }) {
  return (
    <div className="prx-description">
      <b>
        {v.brand}　{v.name}
      </b>
      <p>
        反向插舌盒　{v.w} × {v.d} × {v.h} mm
      </p>
      <p>
        {stocks[v.paper].name} {stocks[v.paper].weight} g/m²　{processes[v.process]}
      </p>
    </div>
  )
}
export function Quote({ s, go, act, previewError }: Scope) {
  const p = s.proofs.at(-1)
  const v = s.draft
  const t = trim(v)
  const errors = check(v)
  const repeat = p && p.status !== '已撤回' && same(p.sample, v)
  return (
    <section className="prx-options">
      <div className="prx-line">
        <h2>印前檢查與估價</h2>
        <button className="prx-link" onClick={() => go('desk')}>
          <ArrowLeft size={15} />
          回編輯室
        </button>
      </div>
      <Description v={v} />
      {errors.length ? (
        <div role="alert" className="prx-warning">
          {errors.map((t) => (
            <p key={t}>{t}</p>
          ))}
          <button className="prx-link" onClick={() => go('desk', undefined, 1)}>
            修正圖文
          </button>
        </div>
      ) : (
        <div className="prx-safe">
          <Check size={17} />
          展開 {t.w} × {t.h} mm，四周出血 3 mm
          <br />
          正面圖文在 4 mm 安全區內
        </div>
      )}
      <Price v={v} />
      {s.editable ? (
        <>
          {repeat && <p role="alert">稿件與前版相同，請調整後再送校。</p>}
          <button
            className="prx-fill"
            disabled={previewError || !!errors.length || !!repeat}
            onClick={() => {
              if (act({ type: 'submit' })) go('proof', s.proofs.length + 1)
            }}
          >
            送出 V{s.proofs.length + 1} 校樣
            <ArrowRight size={17} />
          </button>
          <small>僅建立本機示範校樣，可切換客戶身份檢視。</small>
        </>
      ) : (
        <button className="prx-fill" onClick={() => go('proof', p?.version)}>
          查看校樣
        </button>
      )}
    </section>
  )
}
function Difference({ v, old }: { v: Draft; old: Draft }) {
  const changes: (keyof Draft)[] = [
    'brand',
    'name',
    'w',
    'd',
    'h',
    'paper',
    'process',
    'quantity',
    'scale',
    'x',
    'y',
    'fruit',
  ]
  const labels = [
    '品牌',
    '品名',
    '面寬',
    '側深',
    '高度',
    '紙材',
    '印刷',
    '印量',
    '圖案比例',
    '水平位移',
    '上下位移',
    '圖案',
  ]
  const value = (field: keyof Draft, v: Draft) =>
    field === 'paper'
      ? stocks[v.paper].name
      : field === 'process'
        ? processes[v.process]
        : field === 'fruit'
          ? ['香橙', '水蜜桃', '青檸'][v.fruit]
          : v[field]
  return (
    <>
      {changes.map(
        (k, i) =>
          old[k] !== v[k] && (
            <p key={k}>
              {labels[i]}　{value(k, old)} → {value(k, v)}
            </p>
          ),
      )}
      <p>
        含稅總額　{currency(estimate(old).total)} → {currency(estimate(v).total)}
      </p>
    </>
  )
}
function Downloads({ p }: { p: Proof }) {
  const [state, set] = useState('')
  return (
    <div className="prx-download">
      <button className="prx-link" onClick={() => specification(p)}>
        <Download size={16} />
        示範規格 TXT
      </button>
      <button
        className="prx-link"
        disabled={state === '準備中'}
        onClick={() => {
          set('準備中')
          template(p, (ok) => set(ok ? '' : '圖片載入失敗，請重試。'))
        }}
      >
        <Download size={16} />
        示範刀模 SVG
      </button>
      {state && <small role="status">{state}</small>}
    </div>
  )
}
function Decision({ p, act, go, lookAt, previewError }: Scope & { p: Proof }) {
  const [view, select] = useState<'main' | 'edit' | 'ok' | 'cancel'>('main')
  const [message, note] = useState('')
  const [face, onFace] = useState(0)
  const [checked, sign] = useState(false)
  const { version } = p
  return (
    <div>
      {view === 'main' ? (
        <>
          <p>客戶校稿　／　請核對設計、印量與總額。</p>
          <div className="prx-buttons">
            <button
              className="prx-outline"
              onClick={() => {
                lookAt(face)
                select('edit')
              }}
            >
              退回修改
            </button>
            <button className="prx-fill" onClick={() => select('ok')}>
              核可樣稿
            </button>
          </div>
          <button className="prx-link" onClick={() => select('cancel')}>
            設計端撤回送校
          </button>
        </>
      ) : (
        <>
          {view === 'edit' && (
            <>
              <label>
                修改位置
                <select
                  value={face}
                  onChange={(e) => {
                    onFace(+e.target.value)
                    lookAt(+e.target.value)
                  }}
                >
                  {faces.map((f, i) => (
                    <option key={i} value={i}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                修改意見
                <textarea
                  rows={3}
                  value={message}
                  maxLength={180}
                  placeholder="例如主圖希望再小一點。"
                  onChange={(e) => note(e.target.value)}
                />
              </label>
              <button
                className="prx-fill"
                disabled={!message.trim()}
                onClick={() => act({ type: 'return', version, message, face })}
              >
                送出修改意見
              </button>
            </>
          )}
          {view === 'ok' && (
            <>
              <label className="prx-check">
                <input type="checkbox" checked={checked} onChange={(e) => sign(e.target.checked)} />
                確認版本 V{version} 的圖文、尺寸和含稅金額。
              </label>
              <button
                disabled={!checked || previewError}
                className="prx-fill"
                onClick={() => act({ type: 'approve', version })}
              >
                確認核可 V{version}
              </button>
            </>
          )}
          {view === 'cancel' && (
            <>
              <p>撤回後將保留本版紀錄，可重新編輯及送校。</p>
              <button
                className="prx-outline"
                onClick={() => {
                  if (act({ type: 'withdraw', version })) go('desk')
                }}
              >
                確認撤回
              </button>
            </>
          )}
          <button className="prx-link" onClick={() => select('main')}>
            取消
          </button>
        </>
      )}
    </div>
  )
}
export function Proofing(props: Scope & { p?: Proof }) {
  const { p, s, act, go } = props
  if (!p)
    return (
      <section className="prx-options">
        <h2>校樣室</h2>
        <p>尚未送出任何校樣。先確認印前檢查與估價。</p>
        <button className="prx-fill" onClick={() => go('quote')}>
          檢查與估價
        </button>
      </section>
    )
  const i = p.version - 1
  const old = s.proofs[i - 1]
  const latest = s.proofs.at(-1)
  const v = p.sample
  const isLatest = latest === p
  const approved = [...s.proofs].reverse().find((p) => p.status === '已核可')
  return (
    <section className="prx-options">
      <div className="prx-line">
        <h2>校樣室</h2>
        <select aria-label="查看版本" value={p.version} onChange={(e) => go('proof', +e.target.value)}>
          {[...s.proofs].reverse().map((r) => (
            <option key={r.version} value={r.version}>
              V{r.version}・{r.status}
            </option>
          ))}
        </select>
      </div>
      <Description v={v} />
      {old && (
        <details open>
          <summary>與 V{old.version} 的差異</summary>
          {old.message && (
            <p>
              前版意見・{faces[old.face]}　{old.message}
            </p>
          )}
          <Difference v={v} old={old.sample} />
        </details>
      )}
      <details>
        <summary>
          估價明細　{v.quantity} 盒・NT{currency(estimate(v).total)}
        </summary>
        <Price v={v} />
      </details>
      {p.status === '待校對' ? (
        <Decision {...props} p={p} />
      ) : (
        <>
          <div className="prx-status" role="status">
            <b>
              V{p.version}　{p.status}
              {p.status === '已核可' && (approved === p ? '・目前核可版' : '・已由新版取代')}
            </b>
            {p.message && (
              <>
                <p>
                  {faces[p.face]}　{p.message}
                </p>
                <button className="prx-link" onClick={() => props.lookAt(p.face)}>
                  查看修改位置
                  <ArrowRight size={15} />
                </button>
              </>
            )}
          </div>
          {isLatest ? (
            <button
              className="prx-fill"
              onClick={() => {
                if (!s.editable) act({ type: 'next' })
                go('desk', undefined, p.face >= 4 ? 0 : 1)
              }}
            >
              {s.editable ? '回編輯室修改' : '以此版建立新稿'}
              <ArrowRight size={16} />
            </button>
          ) : (
            <button className="prx-link" onClick={() => go('proof', latest?.version)}>
              回到最新版本
              <ArrowRight size={15} />
            </button>
          )}
        </>
      )}
      <Downloads p={p} />
      <small>校樣與核可只在本機模擬，不會送印或扣款。</small>
    </section>
  )
}
