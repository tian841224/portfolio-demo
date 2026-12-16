import { packLists } from './packLists.ts'
import { Gallery } from './Gallery.tsx'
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
        <img src={photo(detail ? 'detail-' + item.id : item.id)} alt={item.name + (detail ? '細節' : '')} />
        <button onClick={() => flip(!detail)}>{detail ? '← 查看全貌' : '查看細節 ↗'}</button>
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
  const list = packLists[item.id]
  const isCase = item.id <= 3
  return (
    <>
      <div className="rv-product">
        <Gallery shop="rove" item={item} />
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
      <article className="rv-pack" aria-label="旅行指南">
        {isCase && (
          <section className="rv-scale">
            <h3>這趟要帶多大的箱子？</h3>
            <div>
              {info.map(([days, capacity, dims, weight], i) => {
                const sold = !s.stock(item, i)
                const name = item.variants[i].name
                return (
                  <button
                    key={name}
                    disabled={sold}
                    onClick={() => c.choose(i)}
                    aria-label={'比較選用 ' + name}
                    aria-pressed={i === c.variant}
                  >
                    <small>{days}</small>
                    <b>
                      {name}　/　{capacity}
                    </b>
                    {dims}　·　{weight}
                    <span>{sold ? '售完' : i === c.variant ? '✓ 目前選擇' : '選用此尺寸'}</span>
                  </button>
                )
              })}
            </div>
            <p aria-live="polite">
              {
                [
                  '以 7 kg 隨身行李額度試算，扣掉空箱後還能裝約 3.9 kg。若票價包含的額度需合併計算隨身包，記得一起秤重。實際上限與登機外徑依航班規定。',
                  '以 23 kg 託運額度試算，扣掉空箱還有約 18.8 kg。想帶書或瓶裝伴手禮回家，去程先秤一次整箱，記下回程能多帶的重量。',
                  '以 23 kg 託運額度試算，扣掉空箱還有約 18.1 kg。容量大，適合裝蓬鬆的冬衣。訂票前也要核對航空公司對箱體三邊總長的規定。',
                ][c.variant]
              }
            </p>
          </section>
        )}
        <section className="rv-inside">
          <div>
            <small>
              ROVE　/　{item.en}　＋　{c.current.name}
            </small>
            <h3>{list.trip}</h3>
            <p>{list.plan}</p>
            <img
              loading="lazy"
              src={photo('extra-' + item.id)}
              alt={item.name + (item.id === 5 ? '正反對照' : '裝載示範')}
            />
            <small>{item.id === 5 ? '正反面對照' : '收納示意'}　·　出貨內容依選項為準</small>
          </div>
          <ol>
            {list.contents.map(([heading, text], i) => (
              <li key={heading}>
                <span>0{i + 1}</span>
                <div>
                  <h4>{heading}</h4>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <div className="rv-journey">
          <figure>
            <img loading="lazy" src={photo('scene-' + item.id)} alt={list.field} />
            <figcaption>{list.field}</figcaption>
          </figure>
          <figure>
            <img loading="lazy" src={photo('detail-' + item.id)} alt={item.name + '結構近照'} />
            <figcaption>{list.closeup}</figcaption>
          </figure>
        </div>
        <dl>
          {notes.sections.map(([h, p]) => (
            <div key={h}>
              <dt>{h}</dt>
              <dd>{p}</dd>
            </div>
          ))}
        </dl>
      </article>
      <button className="sh-return-buy" onClick={returnToItem}>
        回到選購　↑
      </button>
    </>
  )
}
