import { useState, type ReactNode } from 'react'
import { ArrowRight, Check, Minus, Plus, ScanBarcode } from 'lucide-react'
import { box, item, products, type Command, type Warehouse } from './warehouse'
export type View = 'receive' | 'pick' | 'pack' | 'count' | 'stock'
export type Work = {
  draft?: string[]
  selectOrders: (list?: string[]) => void
  s: Warehouse
  target: string
  go: (v: View, target?: string) => void
  act: (c: Command, v?: View, target?: string) => void
  ask: (title: string, message: string, accept: () => void) => void
}
export type Step = { label: string; code: string; wrong: string }
export const goods = (sku: string): Step => ({
  label: '商品',
  code: sku,
  wrong: products.find((p) => p.code !== sku)!.code,
})
export const locationStep = (bin: string): Step => ({
  label: '儲位',
  code: bin,
  wrong: bin === 'A-01' ? 'A-02' : 'A-01',
})
export const boxStep = (id: string): Step => ({
  label: '出貨箱',
  code: box(id),
  wrong: id === 'SO-701' ? 'BX-702' : 'BX-701',
})

// Code 39 的每個字元由九段交替的條與空白組成。
const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-*'
const symbols = [
  0x034, 0x121, 0x061, 0x160, 0x031, 0x130, 0x070, 0x025, 0x124, 0x064, 0x109, 0x049, 0x148, 0x019,
  0x118, 0x058, 0x00d, 0x10c, 0x04c, 0x01c, 0x103, 0x043, 0x142, 0x013, 0x112, 0x052, 0x007, 0x106,
  0x046, 0x016, 0x181, 0x0c1, 0x1c0, 0x091, 0x190, 0x0d0, 0x085, 0x094,
]
export function Barcode({ code }: { code: string }) {
  let x = 0
  const bars = []
  for (const c of '*' + code + '*') {
    const bits = symbols[alphabet.indexOf(c)]
    for (let i = 0; i < 9; i++) {
      const width = bits & (1 << (8 - i)) ? 3 : 1
      if (i % 2 === 0) bars.push(<rect key={x} x={x} width={width} height={28} />)
      x += width
    }
    x++
  }
  return (
    <svg
      viewBox={'0 0 ' + x + ' 28'}
      aria-hidden="true"
      className="ln-barcode"
      preserveAspectRatio="none"
    >
      {bars}
    </svg>
  )
}
export function Station({ actor, tag, children }: { actor: string; tag: string; children: ReactNode }) {
  return (
    <section className="ln-station" aria-label={tag}>
      <div className="ln-terminal">
        <ScanBarcode size={20} />
        <b>{tag}</b>
        <span>{actor}</span>
      </div>
      <div className="ln-pad">{children}</div>
    </section>
  )
}
export function Scanner({
  steps,
  limit,
  blind,
  submit,
  label,
  actor,
  tag,
  info,
}: {
  steps: Step[]
  limit?: number
  blind?: boolean
  submit: (n: number) => void
  label: string
  actor: string
  tag: string
  info?: ReactNode
}) {
  const [pos, at] = useState(0),
    [raw, enter] = useState(''),
    [error, warn] = useState('')
  const [qty, setQty] = useState(blind ? '' : String(limit ?? 1))
  const current = steps[pos]
  const min = blind ? 0 : 1
  const n = Number(qty)
  const invalid = qty === '' || !Number.isSafeInteger(n) || n < min || n > (limit ?? 1)
  function scan(value: string) {
    const code = value.toUpperCase().trim()
    if (code !== current.code) {
      warn('掃到 ' + (code || '空白') + '，請改掃' + current.label + ' ' + current.code + '。')
      enter('')
      return
    }
    warn('')
    enter('')
    at(pos + 1)
  }
  return (
    <Station actor={actor} tag={tag}>
      {info}
      <div className="ln-progress">
        {steps.map((step, i) => (
          <span key={i} data-done={i < pos} data-active={i === pos}>
            {i < pos ? <Check size={14} /> : i + 1} {step.label}
          </span>
        ))}
        <span data-active={!current}>
          {steps.length + 1} {limit ? '數量' : '確認'}
        </span>
      </div>
      {current ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            scan(raw)
          }}
        >
          <h3>請掃描{current.label}</h3>
          <button type="button" className="ln-sample" onClick={() => scan(current.code)}>
            <Barcode code={current.code} />
            <b>{current.code}</b>
            <span>點擊模擬掃描</span>
          </button>
          <div className="ln-key">
            <input
              autoComplete="off"
              value={raw}
              aria-label="輸入條碼"
              placeholder="輸入條碼後按 Enter"
              maxLength={24}
              onChange={(e) => enter(e.target.value)}
            />
            <button aria-label="送出條碼">
              <ArrowRight size={21} />
            </button>
          </div>
          {error && (
            <p role="alert" className="ln-warn">
              {error}
            </p>
          )}
          <button type="button" className="ln-wrong" onClick={() => scan(current.wrong)}>
            試掃其他標籤 {current.wrong}
          </button>
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!invalid) submit(n)
          }}
        >
          <div className="ln-verified">
            {steps.map((step) => (
              <span key={step.label}>
                <Check size={15} />
                {step.code}
              </span>
            ))}
          </div>
          {limit !== undefined && (
            <>
              <label className="ln-qty-title" htmlFor="lane-units">
                {blind ? '實際箱數' : '本次箱數'}
                <span>{blind ? '含零庫存' : '最多 ' + limit + ' 箱'}</span>
              </label>
              <div className="ln-qty">
                <button
                  type="button"
                  disabled={n <= min}
                  aria-label="減少一箱"
                  onClick={() => setQty(String(n - 1))}
                >
                  <Minus />
                </button>
                <input
                  id="lane-units"
                  type="number"
                  min={min}
                  max={limit}
                  inputMode="numeric"
                  autoComplete="off"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
                <button
                  type="button"
                  aria-label="增加一箱"
                  disabled={n >= limit}
                  onClick={() => setQty(String(n + 1))}
                >
                  <Plus />
                </button>
              </div>
              {invalid && qty !== '' && (
                <p className="ln-warn" role="alert">
                  請輸入 {min} 到 {limit} 的整數。
                </p>
              )}
            </>
          )}
          <button disabled={invalid} className="ln-primary">
            {label}
            <ArrowRight size={18} />
          </button>
          <button
            type="button"
            className="ln-link"
            onClick={() => {
              at(0)
              warn('')
            }}
          >
            重新掃描
          </button>
        </form>
      )}
    </Station>
  )
}
export function Product({ sku, caption, number }: { sku: string; caption: string; number: string }) {
  return (
    <div className="ln-product">
      <div>
        <small>
          {sku}　{item(sku).spec}
        </small>
        <h2>{item(sku).name}</h2>
      </div>
      <div>
        <small>{caption}</small>
        <b>{number}</b>
      </div>
    </div>
  )
}
