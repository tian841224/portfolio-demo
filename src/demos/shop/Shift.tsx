import { streetNotes } from './streetNotes.ts'
import { Gallery } from './Gallery.tsx'
import { edits, pieces, fittingNotes } from './wardrobe.ts'
import { useState } from 'react'
import { imagePath } from './catalog.tsx'
import { money, delivery } from './commerce.ts'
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
import './shift.css'
const look = (id: number, wear = true) => imagePath('shift', (wear ? 'wear-' : '') + id)
const fit = [
  ['衣長', '胸寬', [64, 67, 70, 73], [56, 59, 62, 65], '身高 180 cm　穿著 L'],
  ['衣長', '胸寬', [47, 50, 53], [47, 50, 53], '身高 168 cm　穿著 M'],
  ['腰圍', '褲長', [71, 76, 81], [100, 103, 106], '身高 178 cm　穿著 30 吋'],
  ['腰圍', '褲長', [71, 76, 81], [101, 104, 107], '身高 173 cm　穿著 28 吋'],
  ['帽深', '帽簷', [10, 11], [7, 7.5], '頭圍 56 cm　配戴小碼'],
  ['鏡寬', '鏡腳', [14, 14.8], [13.5, 14], '配戴 140 mm'],
] as const
function Collection({ s }: ShopProps) {
  const [wear, mode] = useState(true),
    [list, layout] = useState(false),
    [size, pick] = useState('')
  const sizes = [...new Set(s.results.flatMap((p) => p.variants.map((v) => v.name)))]
  const rows = s.results.filter((p) => !size || p.variants.some((v, i) => v.name === size && s.available(p, i) > 0))
  return (
    <>
      <Keyword s={s} />
      <div className="sf-filter">
        <h1>
          {s.group || '新品上市'} <small>({rows.length})</small>
        </h1>
        <select value={size} aria-label="現貨尺寸" onChange={(e) => pick(e.target.value)}>
          <option value="">所有尺寸</option>
          {sizes.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <Sort s={s} />
        <div>
          <button aria-pressed={wear} onClick={() => mode(true)}>
            實穿
          </button>
          <button aria-pressed={!wear} onClick={() => mode(false)}>
            單品
          </button>
        </div>
        <button aria-label="清單陳列" aria-pressed={list} onClick={() => layout(!list)}>
          {list ? '▦' : '☰'}
        </button>
      </div>
      {!rows.length && <Empty s={s} />}
      <div className={'sf-items' + (list ? ' sf-rows' : '')}>
        {rows.map((p) => (
          <article key={p.id}>
            <button
              aria-label={'查看 ' + p.name}
              onClick={() => s.view(p, size ? p.variants.findIndex((v) => v.name === size) : undefined)}
            >
              <img src={look(p.id, wear)} alt={p.name} />
              <div>
                <small>{p.en}</small>
                <h2>{p.name}</h2>
                <span className="sh-card-note">{pieces[p.id].fabric}</span>
                <Price s={s} item={p} />
              </div>
            </button>
            <div className="sf-quick">
              {p.variants.map((v, i) => (
                <button
                  aria-label={'快速加入 ' + p.name + ' ' + v.name}
                  disabled={!s.available(p, i)}
                  key={v.name}
                  onClick={() => s.add(p, i, 1)}
                >
                  {v.name}
                </button>
              ))}
            </div>
            <Like s={s} item={p} />
          </article>
        ))}
      </div>
    </>
  )
}
function Lookbook({ s }: ShopProps) {
  const [page, open] = useState(0)
  const edit = edits[page]
  return (
    <section className="sf-campaign" aria-label="系列穿搭">
      <div className="sf-cover">
        <img src={imagePath('shift', 'cover')} alt="藍色滾邊風衣與短版騎士夾克街頭穿搭" />
        <h2>City Track</h2>
        <button onClick={() => s.browse()}>選購全系列 ↘</button>
      </div>
      <nav>
        {edits.map((e, i) => (
          <button key={e.title} aria-pressed={page === i} onClick={() => open(i)}>
            <i>0{i + 1}</i>
            {e.name}
          </button>
        ))}
      </nav>
      <div className="sf-spread" key={page}>
        <div aria-live="polite">
          <small>SHIFT　/　LOOK 0{page + 1}</small>
          <h3>{edit.title}</h3>
          <p>{edit.copy}</p>
          <p>{edit.tip}</p>
        </div>
        {edit.ids.map((id) => {
          const p = s.items.find((x) => x.id === id)!
          return (
            <button key={id} onClick={() => s.view(p)}>
              <img src={look(id)} alt="" />
              <img src={imagePath('shift', 'detail-' + id)} alt={pieces[id].fabric} />
              <b>{p.name} ↗</b>
              <small>{pieces[id].fabric}</small>
            </button>
          )
        })}
      </div>
    </section>
  )
}
export function Shift({ s }: ShopProps) {
  return (
    <>
      <header className="sh-head">
        <Logo s={s}>
          SH
          <br />
          IFT
        </Logo>
        <nav>
          {['', ...s.groups].map((k) => (
            <button key={k} aria-pressed={k === s.group} onClick={() => s.browse(k)}>
              {k || '全部商品'}
            </button>
          ))}
        </nav>
        <Actions s={s} />
      </header>
      {!s.group && !s.query && <Lookbook s={s} />}
      <main id="shop-list" className="sh-list" tabIndex={-1}>
        <div className="sf-notice">
          SHIFT　/　CITY TRACK　　<span>點選尺寸快速加入購物車</span>
        </div>
        <Collection s={s} key={s.browseId} />
      </main>
    </>
  )
}
export function Garment({ item, s }: ItemProps) {
  const [branch, set] = useState(s.checkout.shipping === 'store' ? s.checkout.place : 0)
  const c = useChoice(s, item)
  const piece = pieces[item.id]
  const notes = fittingNotes[item.id]
  const story = streetNotes[item.id]
  const edit = edits.find((e) => e.ids.includes(item.id))!
  const other = s.items.find((p) => edit.ids.includes(p.id) && p.id !== item.id)!
  const [one, two, a, b, note] = fit[item.id - 1]
  return (
    <>
      <div className="sf-fitting">
        <div>
          <Gallery shop="shift" item={item} />
          <p>{note}</p>
        </div>
        <div>
          <div className="sh-overline">
            {item.en}
            <Like s={s} item={item} />
          </div>
          <h2>{item.name}</h2>
          <b>{money(c.current.price)}</b>
          <p>{item.description}</p>
          <small>{piece.composition}</small>
          <div className="sh-label">
            {item.spec}
            {c.stock}
          </div>
          {c.options}
          <p className="sh-match" aria-live="polite">
            <b>{c.current.name}　</b>
            {notes.sizes[c.variant]}
          </p>
          <table>
            <caption>商品尺寸表　/　cm</caption>
            <thead>
              <tr>
                <th>標示</th>
                <th>{one}</th>
                <th>{two}</th>
              </tr>
            </thead>
            <tbody>
              {item.variants.map((v, i) => (
                <tr key={i} aria-current={i === c.variant}>
                  <td>{v.name}</td>
                  <td>{a[i]}</td>
                  <td>{b[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>{piece.measure}</p>
          {c.buy}
          <details>
            <summary>指定取貨門市</summary>
            <select aria-label="取貨店家" value={branch} onChange={(e) => set(+e.target.value)}>
              {delivery.store.places.map((p, i) => (
                <option key={p} value={i}>
                  {p}
                </option>
              ))}
            </select>
            <button
              className="sh-text"
              disabled={!c.left}
              onClick={() => s.addSet([{ item, variant: c.variant, qty: c.amount }], branch)}
            >
              加入並選用門市取貨
            </button>
          </details>
        </div>
      </div>
      <article className="sf-street" data-category={item.group} aria-label="街拍手記">
        <header>
          <small>
            SHIFT　/　{edit.name}　　0{item.id} — 06
          </small>
          <h3>{story.headline}</h3>
          <p>{story.scene}</p>
        </header>
        <img loading="lazy" src={imagePath('shift', 'street-' + item.id)} alt={item.name + '街拍造型'} />
        <figure>
          <img loading="lazy" src={imagePath('shift', 'back-' + item.id)} alt={item.name + '背面剪裁與結構'} />
          <figcaption>{story.profile}</figcaption>
        </figure>
        <section>
          <h4>{item.group === '配件' ? '配戴比例' : '試穿筆記'}</h4>
          <p>{story.comparison}</p>
          <p>{notes.test}</p>
        </section>
      </article>
      <section className="sf-textile">
        <figure>
          <img loading="lazy" src={imagePath('shift', 'detail-' + item.id)} alt={piece.fabric + '特寫'} />
          <figcaption>
            FABRIC &amp; FINISH<h3>{piece.fabric}</h3>
            {piece.composition}
          </figcaption>
        </figure>
        <div>
          {[
            ['用料與工藝', piece.finish + story.detail],
            ['版型與觸感', piece.cut],
            ['清潔保養', piece.care],
          ].map(([title, text], i) => (
            <div key={title}>
              <h3>
                <i>0{i + 1}</i>
                {title}
              </h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="sf-spread sf-pair">
        <div>
          <small>系列穿搭　/　{edit.name}</small>
          <h3>{edit.title}</h3>
          <p>{edit.copy}</p>
          <p>{edit.tip}</p>
          <h4>另一種穿法</h4>
          <p>{notes.style}</p>
        </div>
        <img loading="lazy" src={look(item.id)} alt={item.name + '造型'} />
        <button onClick={() => s.view(other)}>
          <img loading="lazy" src={look(other.id)} alt="" />
          <b>搭配單品　{other.name} ↗</b>
          <small>{pieces[other.id].fabric}</small>
        </button>
      </section>
      <button className="sh-return-buy" onClick={returnToItem}>
        回到選購　↑
      </button>
    </>
  )
}
