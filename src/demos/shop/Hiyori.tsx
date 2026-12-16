import { homeNotes } from './buyingNotes.ts'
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
import './hiyori.css'
const picture = (id: number | string) => imagePath('hiyori', id)
const tips = [
  ['白磁、耐熱玻璃', '每次沖泡後用清水洗掉咖啡油脂，分享壺勿直火加熱。'],
  ['陶土、透明釉', '可放入洗碗機。釉面的細小斑點是陶土的自然紋理。'],
  ['手繪白瓷', '可用洗碗機，請勿直接從冷凍庫移入烤箱。'],
  ['亞麻 100%', '以冷水輕洗，掛在陰涼處自然晾乾。'],
  ['白橡木', '用微濕軟布擦拭，避免泡水或放進烘碗機。'],
  ['木、摺紙、LED', '拔掉電源後，以柔軟的乾刷順著摺痕除塵。'],
]
const points = [
  [69, 36],
  [56, 73],
  [86, 82],
  [28, 68],
]
function Table({ s }: ShopProps) {
  const [people, set] = useState(2),
    [skip, toggle] = useState<number[]>([])
  const rows = s.items
    .slice(0, 4)
    .map((item, i) => ({ item, variant: i === 0 && people === 4 ? 1 : 0, qty: i === 1 || i === 2 ? people : 1 }))
  const chosen = rows.filter((row) => !skip.includes(row.item.id))
  const ok = chosen.length && chosen.every((r) => s.available(r.item, r.variant) >= r.qty)
  return (
    <section className="hy-table">
      <div>
        <p>暮らしの道具　　季節選物　／　01</p>
        <h1>早餐，從磨豆開始。</h1>
        <div className="hy-scene">
          <img src={picture('cover')} alt="窗邊的手沖咖啡與早餐桌" />
          {points.map(([x, y], i) => (
            <button
              key={i}
              style={{ left: x + '%', top: y + '%' }}
              aria-label={'近看 ' + rows[i].item.name}
              onClick={() => s.view(rows[i].item, rows[i].variant)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <aside>
        <h2>一起上桌</h2>
        <div>
          {[1, 2, 4].map((n) => (
            <button key={n} onClick={() => set(n)} aria-pressed={people === n}>
              {n} 人份
            </button>
          ))}
        </div>
        {rows.map(({ item, variant, qty }) => {
          const { id, name, variants } = item
          const checked = !skip.includes(id)
          return (
            <label key={id}>
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(checked ? [...skip, id] : skip.filter((i) => i !== id))}
              />
              <span>
                {id}　{name}
                <small>
                  {variants[variant].name}　× {qty}
                  {s.available(item, variant) < qty && '　庫存不足'}
                </small>
              </span>
              {money(variants[variant].price * qty)}
            </label>
          )
        })}
        <button className="sh-primary" disabled={!ok} onClick={() => s.addSet(chosen)}>
          加入所選　{money(chosen.reduce((sum, row) => sum + lineAmount(row), 0))}
        </button>
      </aside>
    </section>
  )
}
export function Hiyori({ s }: ShopProps) {
  return (
    <>
      <header className="sh-head">
        <Logo s={s}>
          日和 <small>生活選物</small>
        </Logo>
        <nav>
          {s.groups.map((k) => (
            <button key={k} onClick={() => s.browse(k)}>
              {k}
            </button>
          ))}
        </nav>
        <Actions s={s} />
      </header>
      <main>
        <Table s={s} />
        <section className="sh-list hy-index" id="shop-list" tabIndex={-1}>
          <Keyword s={s} />
          <div>
            <h2>{s.group || '日用器物'}</h2>
            {s.group && <button onClick={() => s.browse()}>全部選物</button>}
            <Sort s={s} />
          </div>
          {!s.results.length && <Empty s={s} />}
          {s.results.map((p) => (
            <article key={p.id}>
              <button aria-label={'查看 ' + p.name} onClick={() => s.view(p)}>
                <img loading="lazy" src={picture(p.id)} alt="" />
                <div>
                  <small>{tips[p.id - 1][0]}</small>
                  <h3>{p.name}</h3>
                  <span className="sh-card-note">{homeNotes[p.id].summary}</span>
                  <Price s={s} item={p} />
                </div>
              </button>
              <Like item={p} s={s} />
            </article>
          ))}
        </section>
      </main>
    </>
  )
}
export function ObjectPage({ s, item }: ItemProps) {
  const c = useChoice(s, item)
  const notes = homeNotes[item.id]
  const [material, care] = tips[item.id - 1]
  return (
    <>
      <div className="hy-product">
        <img src={picture(item.id)} alt={item.name} />
        <div>
          <small>
            {item.en}　/　{material}
          </small>
          <h2>{item.name}</h2>
          <p>{item.description}</p>
          <h3>日常照料</h3>
          <p>{care}</p>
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
      <section className="hy-notebook" aria-label="日用手記">
        <header>
          <small>
            {item.en}　 /　 {material}
          </small>
          <h3>日用手記</h3>
        </header>
        {notes.sections.map(([h, p], i) => (
          <div key={h}>
            <h4>
              <i>0{i + 1}</i>
              {h}
            </h4>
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
