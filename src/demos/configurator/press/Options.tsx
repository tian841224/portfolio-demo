import { useState } from 'react'
import { ArrowRight, Check, Minus, Plus } from 'lucide-react'
import {
  check,
  currency,
  dimensions,
  estimate,
  processes,
  quantities,
  stocks,
  variants,
  type Draft,
} from './studio'
import { photographs } from './artwork'
import type { Scope } from './Press'

type Settings = { v: Draft; patch: (p: Partial<Draft>) => void }
function NumberControl({
  value,
  name,
  min,
  max,
  set,
}: {
  value: number
  name: string
  min: number
  max: number
  set: (n: number) => void
}) {
  const [draft, write] = useState<string | null>(null)
  const bad = draft !== null && (!Number.isInteger(Number(draft)) || +draft < min || +draft > max)
  return (
    <div>
      <label>
        {name}
        <input
          type="number"
          aria-invalid={bad}
          aria-label={name + '（mm）'}
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          value={draft ?? value}
          onChange={(e) => {
            const t = e.target.value
            write(t)
            if (Number.isInteger(+t) && +t >= min && +t <= max) set(+t)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
          }}
          onBlur={() => write(null)}
        />
      </label>
      <div>
        <button aria-label={name + '減少 1 mm'} disabled={value === min} onClick={() => set(value - 1)}>
          <Minus size={16} />
        </button>
        <button aria-label={name + '增加 1 mm'} disabled={value === max} onClick={() => set(value + 1)}>
          <Plus size={16} />
        </button>
      </div>
      <small>
        {min}–{max}
      </small>
      {bad && <p role="alert">請輸入範圍內整數，離開時還原。</p>}
    </div>
  )
}
function Structure({ v, patch }: Settings) {
  return (
    <>
      <div className="prx-line">
        <h3>盒身尺寸</h3>
        <small>毫米 mm</small>
      </div>
      <div className="prx-inputs">
        {dimensions.map(([key, name, min, max]) => (
          <NumberControl
            key={key}
            value={v[key]}
            min={min}
            max={max}
            name={name}
            set={(n) => patch({ [key]: n })}
          />
        ))}
      </div>
      <h3>印製數量</h3>
      <div className="prx-choice">
        {quantities.map((n) => (
          <button key={n} aria-pressed={v.quantity === n} onClick={() => patch({ quantity: n })}>
            {n}
          </button>
        ))}
      </div>
      <p>上蓋與底蓋反向插合，附四片防塵翼。可拖曳下方刻度查看折盒順序。</p>
    </>
  )
}
function Printing({ v, patch }: Settings) {
  return (
    <>
      <h3>紙張</h3>
      {stocks.map((s, i) => (
        <button
          key={i}
          className="prx-stock"
          aria-pressed={v.paper === i}
          onClick={() => patch({ paper: i })}
        >
          <span style={{ backgroundColor: s.field }} />
          <span>
            <b>{s.name}</b>　{s.weight} g/m²<small>{s.note}</small>
          </span>
          {v.paper === i && <Check size={17} />}
        </button>
      ))}
      <h3>印刷方式</h3>
      <div className="prx-choice">
        {processes.map((label, i) => (
          <button key={i} aria-pressed={v.process === i} onClick={() => patch({ process: i })}>
            {label}
          </button>
        ))}
      </div>
      <p>單面印刷，內側保留紙色。預覽為螢幕模擬，實際色彩依印樣為準。</p>
    </>
  )
}
function Graphic({ v, patch }: Settings) {
  return (
    <>
      <h3>正面圖案</h3>
      <div className="prx-fruit">
        {variants.map((t, i) => (
          <button key={i} aria-pressed={v.fruit === i} onClick={() => patch({ fruit: i, name: t.name })}>
            <img alt="" src={photographs[i]} />
            {t.name}
          </button>
        ))}
      </div>
      <div className="prx-texts">
        <label>
          品牌字樣
          <input maxLength={9} value={v.brand} onChange={(e) => patch({ brand: e.target.value })} />
        </label>
        <label>
          茶品名稱
          <input maxLength={12} value={v.name} onChange={(e) => patch({ name: e.target.value })} />
        </label>
      </div>
      {(
        [
          ['scale', '圖案比例', 65, 140],
          ['x', '左右位移', -16, 16],
          ['y', '上下位移', -16, 16],
        ] as const
      ).map(([key, name, min, max]) => (
        <label className="prx-scale" key={key}>
          {name}
          <input
            type="range"
            min={min}
            max={max}
            value={v[key]}
            aria-label={name}
            onChange={(e) => patch({ [key]: +e.target.value })}
          />
          <span>
            {v[key]}
            {key === 'scale' ? '%' : ' mm'}
          </span>
        </label>
      ))}
      <button className="prx-link" onClick={() => patch({ x: 0, y: 0, scale: 100 })}>
        還原圖案大小與位置
      </button>
    </>
  )
}
export function Options({ s, act, go, tab, select }: Scope & { tab: number; select: (n: number) => void }) {
  const p = s.proofs.at(-1)
  const v = s.draft
  const params: Settings = { v, patch: (d) => act({ type: 'edit', draft: { ...v, ...d } }) }
  const q = estimate(v)
  const alerts = check(v)
  return (
    <section className="prx-options">
      <div className="prx-line">
        <h2>反向插舌盒</h2>
        <small>{s.editable ? '編輯中' : 'V' + p?.version + '・' + p?.status}</small>
      </div>
      {p?.status === '退回修改' && (
        <button className="prx-feedback" onClick={() => go('proof', p.version)}>
          上版待修・{p.message}
          <ArrowRight size={15} />
        </button>
      )}
      {s.editable ? (
        <>
          <div className="prx-tabs">
            {['尺寸', '圖文', '紙材印刷'].map((name, i) => (
              <button key={name} aria-pressed={i === tab} onClick={() => select(i)}>
                {name}
              </button>
            ))}
          </div>
          <div className="prx-controls" key={tab}>
            {tab === 0 ? (
              <Structure {...params} />
            ) : tab === 1 ? (
              <Graphic {...params} />
            ) : (
              <Printing {...params} />
            )}
          </div>
          {alerts.length > 0 && (
            <div className="prx-warning" role="alert">
              {alerts.map((t) => (
                <p key={t}>{t}</p>
              ))}
              {tab !== 1 && (
                <button className="prx-link" onClick={() => select(1)}>
                  調整圖文
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          <p>
            {p?.status === '待校對'
              ? '送校後樣稿會鎖定，請至校樣室回覆或撤回。'
              : '本版已核可，後續編輯將保留此版本。'}
          </p>
          <div className="prx-locked">
            {v.brand}　{v.name}
            <br />
            {v.w} × {v.d} × {v.h} mm
            <br />
            {stocks[v.paper].name}・{processes[v.process]}
          </div>
          {p?.status === '已核可' && (
            <button className="prx-outline" onClick={() => act({ type: 'next' })}>
              以此版建立新稿
            </button>
          )}
        </>
      )}
      <div className="prx-total">
        <div className="prx-line">
          <span>{v.quantity} 盒・含稅</span>
          <strong>NT{currency(q.total)}</strong>
        </div>
        <button className="prx-fill" onClick={() => (s.editable ? go('quote') : go('proof', p?.version))}>
          {s.editable ? '檢查與估價' : '前往校樣室'}
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  )
}
