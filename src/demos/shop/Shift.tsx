import { useState } from 'react'
import { imagePath } from './catalog.tsx'
import { money, delivery } from './commerce.ts'
import type { ShopProps } from './useShop.ts'
import { Actions, Logo, Keyword, Price, Empty, Sort, useChoice, Like, type ItemProps } from './Controls.tsx'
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
  const [wear, mode] = useState(true)
  const [branch, set] = useState(s.checkout.shipping === 'store' ? s.checkout.place : 0)
  const c = useChoice(s, item)
  const [one, two, a, b, note] = fit[item.id - 1]
  return (
    <div className="sf-fitting">
      <div>
        <img src={look(item.id, wear)} alt={item.name} />
        <button onClick={() => mode(!wear)}>切換{wear ? '單品' : '實穿'}照 ↗</button>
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
        <div className="sh-label">
          {item.spec}
          {c.stock}
        </div>
        {c.options}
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
  )
}
