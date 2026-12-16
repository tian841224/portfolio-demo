import { scrollTo } from '../shared.tsx'
import { streetNotes } from './streetNotes.ts'
import { Gallery } from './Gallery.tsx'
import { edits, pieces, fittingNotes, measurements } from './wardrobe.ts'
import { useState, useRef, useEffect } from 'react'
import { imagePath } from './catalog.tsx'
import { money, delivery } from './commerce.ts'
import type { Product } from './products.ts'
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

// 依常用的穿搭順序排列圖像入口，每類選一件顯示單品照。
const sections = [8, 9, 11, 13, 1, 3, 15, 18, 5]
const firstNewItem = 7
const fibers = ['棉', '羊毛', '聚酯纖維', '尼龍', '合成皮', '丹寧']
function inMaterial(id: number, term: string) {
  const { composition, fabric } = pieces[id]
  return (fabric + composition).includes(term)
}

function Collection({ s }: ShopProps) {
  const [wear, mode] = useState(true),
    [list, layout] = useState(false),
    [size, pick] = useState(''),
    [material, setMaterial] = useState('')
  const materials = fibers.filter((term) => s.results.some((item) => inMaterial(item.id, term)))
  const matched = s.results.filter((p) => inMaterial(p.id, material))
  const paired = Boolean(s.group) && !list
  const sizes = [...new Set(matched.flatMap((p) => p.variants.map((v) => v.name)))]
  const sequence = ['XS', 'S', 'M', 'L', 'XL']
  const rank = (name: string) => (sequence.includes(name) ? sequence.indexOf(name) : sequence.length)
  sizes.sort((a, b) => rank(a) - rank(b))
  const rows = matched.filter((p) => !size || p.variants.some((v, i) => v.name === size && s.available(p, i) > 0))
  if (!s.sort) rows.sort((a, b) => Number(b.id >= firstNewItem) - Number(a.id >= firstNewItem))
  return (
    <>
      <Keyword s={s} />
      <div className="sf-filter">
        <h1>
          {s.group || (s.query ? '搜尋結果' : '全部商品')} <small>({rows.length})</small>
        </h1>
        {materials.length > 0 && (
          <select
            aria-label="布料材質"
            value={material}
            onChange={(e) => {
              setMaterial(e.target.value)
              pick('')
            }}
          >
            <option value="">所有材質</option>
            {materials.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        )}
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
      <div className={'sf-items' + (list ? ' sf-rows' : paired ? ' sf-duo' : '')}>
        {rows.map((p) => (
          <article key={p.id}>
            <button
              aria-label={'查看 ' + p.name}
              onClick={() => s.view(p, size ? p.variants.findIndex((v) => v.name === size) : undefined)}
            >
              {paired ? (
                <div className="sf-duo-photos">
                  <img loading="lazy" src={look(p.id, wear)} alt={p.name} />
                  <img
                    loading="lazy"
                    src={imagePath('shift', (wear ? 'street-' : 'back-') + p.id)}
                    alt={wear ? '街拍' : '背面'}
                  />
                </div>
              ) : (
                <img loading="lazy" className={wear ? undefined : 'sf-flat'} src={look(p.id, wear)} alt={p.name} />
              )}
              <div>
                <small>{p.en}</small>
                <h2>{p.name}</h2>
                <span className="sh-card-note">
                  {pieces[p.id].fabric}
                  {paired && '　 /　' + pieces[p.id].composition}
                </span>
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
function Outfit({ s, page }: ShopProps & { page: number }) {
  const edit = edits[page]
  const items = edit.ids.map((id) => s.items.find((item) => item.id === id)!)
  const [selections, select] = useState(() =>
    items.map((item) =>
      Math.max(
        0,
        item.variants.findIndex((_, i) => s.available(item, i) > 0),
      ),
    ),
  )
  const lines = items.map((item, i) => ({ item, variant: selections[i], qty: 1 }))
  const total = lines.reduce((sum, row) => sum + row.item.variants[row.variant].price, 0)
  const ready = lines.every((row) => s.available(row.item, row.variant) > 0)
  return (
    <div className="sf-spread sf-outfit">
      <div aria-live="polite">
        <small>SHOP THE LOOK　 /　 {String(page + 1).padStart(2, '0')}</small>
        <h3>{edit.title}</h3>
        <p>{edit.copy}</p>
        <p>{edit.tip}</p>
      </div>
      {lines.map(({ item, variant }, index) => (
        <section key={item.id}>
          <button className="sf-pick" onClick={() => s.view(item, variant)}>
            <img loading="lazy" src={look(item.id)} alt="" />
            <img loading="lazy" src={imagePath('shift', 'detail-' + item.id)} alt={pieces[item.id].fabric} />
            <b>{item.name} ↗</b>
            <small>{money(item.variants[variant].price)}</small>
          </button>
          <select
            aria-label={item.name + ' 尺寸'}
            value={variant}
            onChange={(e) => select(selections.map((v, i) => (i === index ? Number(e.target.value) : v)))}
          >
            {item.variants.map((v, i) => (
              <option key={v.name} value={i} disabled={!s.available(item, i)}>
                {v.name}
                {!s.available(item, i) ? ' · 無可用庫存' : ''}
              </option>
            ))}
          </select>
        </section>
      ))}
      <button className="sf-together" disabled={!ready} onClick={() => s.addSet(lines)}>
        {ready ? '整套加入購物車　' + money(total) : '請改選有庫存的尺寸'}
      </button>
    </div>
  )
}

function Lookbook({ s, covers }: ShopProps & { covers: Product[] }) {
  const [page, open] = useState(0)
  const lookMenu = useRef<HTMLElement>(null)
  function jumpToLook(i: number) {
    open(i)
    if (lookMenu.current) lookMenu.current.scrollLeft = 0
    const target = document.getElementById('sf-looks')
    target?.focus({ preventScroll: true })
    scrollTo('sf-looks')
  }
  return (
    <section className="sf-campaign" aria-label="系列穿搭">
      <div className="sf-cover">
        <img
          src={imagePath('shift', 'campaign')}
          alt="莓紅開襟衫配炭灰百褶裙，橄欖綠開領襯衫內搭白色短袖"
          fetchPriority="high"
        />
        <div>
          <small>SHIFT　 /　日常穿搭系列</small>
          <h2>
            Daily
            <br />
            Layers
          </h2>
          <button onClick={() => s.browse()}>選購全系列　↘</button>
        </div>
        {[0, 1].map((i) => (
          <button
            key={i}
            className={'sf-spot sf-spot-' + i}
            aria-label={'選購' + edits[i].name + '穿搭'}
            onClick={() => jumpToLook(i)}
          >
            <span>＋</span>
            <small>{edits[i].name}</small>
          </button>
        ))}
      </div>
      <nav className="sf-categories" aria-label="依品類選購">
        {covers.map((p) => (
          <button key={p.id} onClick={() => s.browse(p.group)} aria-label={'選購' + p.group}>
            <img src={look(p.id, false)} alt="" />
            {p.group}
          </button>
        ))}
        <button className="sf-all" onClick={() => s.browse()} aria-label="選購全部商品">
          <span>↘</span>全部
        </button>
      </nav>
      <div id="sf-looks" tabIndex={-1}>
        <nav ref={lookMenu} className="sf-looks" aria-label="穿搭提案">
          {edits.map((e, i) => (
            <button key={e.title} aria-pressed={page === i} onClick={() => open(i)}>
              <i>0{i + 1}</i>
              {e.name}
            </button>
          ))}
        </nav>
        <Outfit s={s} page={page} key={page} />
      </div>
    </section>
  )
}
export function Shift({ s }: ShopProps) {
  const covers = sections.map((id) => s.items.find((item) => item.id === id)!)
  const menu = useRef<HTMLElement>(null)
  useEffect(() => {
    const nav = menu.current
    const active = nav?.querySelector<HTMLButtonElement>('[aria-pressed=true]')
    if (nav && active && nav.scrollWidth > nav.clientWidth) {
      nav.scrollLeft = active.offsetLeft + (active.offsetWidth - nav.clientWidth) / 2
    }
  }, [s.group, s.query])
  return (
    <>
      <header className="sh-head">
        <Logo s={s}>
          SH
          <br />
          IFT
        </Logo>
        <nav ref={menu} aria-label="商品分類">
          {['', ...covers.map((item) => item.group)].map((k) => (
            <button key={k} aria-pressed={k === s.group && !s.query} onClick={() => s.browse(k)}>
              {k || '全部商品'}
            </button>
          ))}
        </nav>
        <Actions s={s} />
      </header>
      {!s.group && !s.query && <Lookbook s={s} covers={covers} />}
      <main id="shop-list" className="sh-list" tabIndex={-1}>
        <div className="sf-notice">
          SHIFT　/　DAILY LAYERS　　<span>點選尺寸快速加入購物車</span>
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
  const [one, two, a, b, note] = measurements[item.id]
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
            SHIFT　/　{edit.name}　　{String(item.id).padStart(2, '0')} — {s.items.length}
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
