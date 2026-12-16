import { travelNotes } from './buyingNotes.ts'
import { useState } from 'react'
import { imagePath } from './catalog.tsx'
import { money, lineAmount } from './commerce.ts'
import type { ShopProps } from './useShop.ts'
import {
  returnToItem,
  Actions,
  Logo,
  Keyword,
  Price,
  Empty,
  Sort,
  useChoice,
  Like,
  type ItemProps,
} from './Controls.tsx'
import type { Product } from './products.ts'
import './rove.css'
const photo = (id: number | string) => imagePath('rove', id)
const colors = ['#213e33', '#f2ebdc', '#202c42']
const info = [
  ['週末 1–3 天', '36 L', '55 × 36 × 23 cm', '3.1 kg'],
  ['一週 4–7 天', '72 L', '69 × 46 × 29 cm', '4.2 kg'],
  ['長途 8 天以上', '98 L', '78 × 51 × 31 cm', '4.9 kg'],
]
function Colors({ s, item, pick }: ItemProps & { pick: (p: Product) => void }) {
  return (
    <div className="rv-colors">
      {s.items.slice(0, 3).map((p, i) => (
        <button
          key={p.id}
          style={{ background: colors[i] }}
          aria-pressed={p.id === item.id}
          aria-label={p.name.split('・')[1]}
          onClick={() => pick(p)}
        />
      ))}
      {item.name.split('・')[1]}
    </div>
  )
}
function Specs({ index }: { index: number }) {
  const [days, capacity, measure, weight] = info[index]
  return (
    <div aria-live="polite" className="rv-stats">
      <div>
        <b>{capacity}</b>容量
      </div>
      <div>
        <b>{weight}</b>淨重
      </div>
      <div>
        <b>{measure}</b>含輪外徑
      </div>
      <p>
        {days}　／　{index === 0 ? '登機請先確認航空公司限制' : '託運行李'}
      </p>
    </div>
  )
}
function Configure({ s }: ShopProps) {
  const [item, pick] = useState(s.items[0]),
    [size, set] = useState(0),
    [detail, flip] = useState(false)
  const [extras, toggle] = useState<Product[]>([])
  const rows = [{ item, variant: size, qty: 1 }, ...extras.map((p) => ({ item: p, variant: 0, qty: 1 }))]
  const ok = rows.every((r) => s.available(r.item, r.variant))
  return (
    <section className="rv-set">
      <div className="rv-gallery">
        <img src={photo(detail ? 'detail' : item.id)} alt={detail ? '深松綠款提把與拉鍊特寫' : item.name} />
        <button onClick={() => flip(!detail)}>{detail ? '← 查看全貌' : '提把細節 · 深松綠 ↗'}</button>
      </div>
      <aside>
        <small>ROVE　/　HARDSHELL LUGGAGE</small>
        <h1>Transit 01</h1>
        <Colors
          s={s}
          item={item}
          pick={(p) => {
            pick(p)
            flip(false)
          }}
        />
        <h2>這趟旅程有多長？</h2>
        <div className="rv-days">
          {info.map(([day], i) => (
            <button key={day} aria-pressed={size === i} onClick={() => set(i)}>
              {day}
              <b>{item.variants[i].name}</b>
            </button>
          ))}
        </div>
        <Specs index={size} />
        <p className="rv-trip" aria-live="polite">
          {travelNotes[item.id].choices[size]}
        </p>
        <details>
          <summary>加購旅行配件　＋{extras.length || ''}</summary>
          {s.items.slice(3).map((p) => (
            <label key={p.id}>
              <input
                type="checkbox"
                checked={extras.includes(p)}
                disabled={!extras.includes(p) && !s.available(p, 0)}
                onChange={() => toggle(extras.includes(p) ? extras.filter((x) => x !== p) : [...extras, p])}
              />
              <img src={photo(p.id)} alt="" />
              <span>
                {p.name}
                <small>{p.variants[0].name}</small>
              </span>
              {money(p.variants[0].price)}
            </label>
          ))}
        </details>
        <button className="sh-primary" disabled={!ok} onClick={() => s.addSet(rows)}>
          {ok
            ? '整組加入購物車　' + money(rows.reduce((n, r) => n + lineAmount(r), 0))
            : '此組合庫存不足，請調整尺寸或配件'}
        </button>
        <button className="sh-text" onClick={() => s.view(item, size)}>
          查看箱體與輪組說明
        </button>
      </aside>
    </section>
  )
}
export function Rove({ s }: ShopProps) {
  return (
    <>
      <header className="sh-head">
        <Logo s={s}>ROVE.</Logo>
        <nav>
          {s.groups.map((g) => (
            <button key={g} onClick={() => s.browse(g)}>
              {g}
            </button>
          ))}
        </nav>
        <Actions s={s} />
      </header>
      <main>
        <Configure s={s} />
        <section id="shop-list" tabIndex={-1} className="rv-range sh-list">
          <Keyword s={s} />
          <div>
            <h2>{s.group || '旅行裝備'}</h2>
            {s.group && <button onClick={() => s.browse()}>全部商品</button>}
            <Sort s={s} />
          </div>
          {!s.results.length && <Empty s={s} />}
          {s.results.map((p) => (
            <article key={p.id}>
              <button aria-label={'查看 ' + p.name} onClick={() => s.view(p)}>
                <img loading="lazy" src={photo(p.id)} alt="" />
                <h3>{p.name}</h3>
                <span className="sh-card-note">{travelNotes[p.id].summary}</span>
                <Price item={p} s={s} />
              </button>
              <Like item={p} s={s} />
            </article>
          ))}
        </section>
      </main>
    </>
  )
}
export function Gear({ s, item }: ItemProps) {
  const c = useChoice(s, item)
  const notes = travelNotes[item.id]
  return (
    <>
      <div className="rv-product">
        <img src={photo(item.id)} alt={item.name} />
        <div>
          <h2>{item.name}</h2>
          <p>{item.description}</p>
          {item.id <= 3 && (
            <>
              <Colors s={s} item={item} pick={(p) => s.view(p, c.variant)} />
              <Specs index={c.variant} />
            </>
          )}
          <div className="sh-label">
            {item.spec}
            {c.stock}
          </div>
          {c.options}
          <p className="sh-match" aria-live="polite">
            <b>{c.current.name}　</b>
            {notes.choices[c.variant]}
          </p>
          {c.buy}
        </div>
      </div>
      <section className="rv-pack" aria-label="旅行指南">
        <header>
          <small>
            {item.en}　 /　 {c.current.name}
          </small>
          <h3>{item.id <= 3 ? '從出發到回家' : '旅行指南'}</h3>
        </header>
        {notes.sections.map(([h, p]) => (
          <div key={h}>
            <h4>{h}</h4>
            <p>{p}</p>
          </div>
        ))}
      </section>
      <button className="sh-return-buy" onClick={returnToItem}>
        回到選購　↑
      </button>
    </>
  )
}
