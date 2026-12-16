import { fieldTests } from './fieldTests.ts'
import { Gallery, photosFor } from './Gallery.tsx'
import { guides, deviceAdvice } from './deviceGuide.ts'
import { useState } from 'react'
import { imagePath } from './catalog.tsx'
import { money } from './commerce.ts'
import type { ShopProps } from './useShop.ts'
import { Actions, Logo, Price, Empty, Sort, Icon, useChoice, Like, Search, type ItemProps } from './Controls.tsx'
import type { Product } from './products.ts'
import './grid.css'
import { devices, specification } from './devices.ts'
const themes = ['桌面升級', '個人音訊', '隨身快充']
const kinds = ['鍵盤', '滑鼠', '耳機', '喇叭', '擴充座', '充電']
const photo = (id: number | string) => imagePath('grid', id)
function Specials({ s }: ShopProps) {
  const [active, set] = useState(0)
  const p = s.items.find((item) => item.id === [1, 3, 6][active])!
  return (
    <section aria-label="本期主打" className="gd-front">
      <nav>
        <strong>
          <Icon name="all" size={18} />
          商品分類
        </strong>
        {kinds.map((kind, i) => (
          <button key={kind} onClick={() => s.browse('', kind)}>
            <Icon name={i < 2 ? 'keyboard' : i < 4 ? 'audio' : 'power'} size={19} />
            {kind}
            <Icon name="next" size={14} />
          </button>
        ))}
      </nav>
      <div className={'gd-feature gd-tone' + active}>
        <div>
          <small>GRID　/　0{active + 1}　　精選特惠</small>
          <h1>{p.name}</h1>
          <p>{devices[p.id].feature}</p>
          <Price item={p} s={s} />
          <button onClick={() => s.view(p)}>
            查看商品 <Icon name="next" size={14} />
          </button>
        </div>
        <img key={active} src={photo('scene-' + p.id)} alt="" />
        <nav>
          {themes.map((name, i) => (
            <button key={name} aria-pressed={i === active} onClick={() => set(i)}>
              {name}
            </button>
          ))}
        </nav>
      </div>
      <aside>
        <strong>人氣熱銷榜</strong>
        {[9, 12, 14].map((id, i) => {
          const item = s.items.find((p) => p.id === id)!
          return (
            <button key={id} onClick={() => s.view(item)}>
              <i>{i + 1}</i>
              <img src={photo(id)} alt="" />
              <span>
                {item.name}
                <br />
                <Price item={item} s={s} />
              </span>
            </button>
          )
        })}
        <button onClick={() => s.setApplied(!s.applied)}>
          {s.applied ? '已領用 9 折券 · 取消' : '領取全館 9 折券　DEMO10'}
        </button>
      </aside>
    </section>
  )
}
const useCases = [
  ['小桌工作', '留出滑鼠移動空間，平板與筆電輪流使用。', [1, 2, 8]],
  ['影音剪輯', '用數字區輸入時間碼，接上讀卡機和監聽耳機。', [7, 5, 3]],
  ['遊戲桌面', '為快速移動、連續輸入和左右聲道挑選設備。', [10, 1, 4]],
  ['長途通勤', '比較入耳與耳罩的佩戴感，再挑適合的隨身電量。', [12, 11, 6]],
  ['外出簡報', '依投影需求選擴充座，再確認筆電供電瓦數。', [5, 15, 14]],
] as const
function Advisor({ s }: ShopProps) {
  const [active, change] = useState(0)
  const [, copy, ids] = useCases[active]
  return (
    <section className="gd-guide" aria-label="情境選購">
      <nav>
        <h2>情境選購</h2>
        {useCases.map(([name], i) => (
          <button key={name} aria-pressed={i === active} onClick={() => change(i)}>
            {name}
          </button>
        ))}
      </nav>
      <p aria-live="polite">{copy}</p>
      <div key={active}>
        {ids.map((id) => {
          const p = s.items.find((x) => x.id === id)!
          return (
            <button key={id} onClick={() => s.view(p)}>
              <img loading="lazy" src={photo('scene-' + id)} alt="" />
              <span>
                <small>{p.en}</small>
                <b>{guides[id].title} ↗</b>
                {devices[id].feature}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
function Stock({
  s,
  compare,
  update,
}: ShopProps & { compare: Map<number, number>; update: (v: Map<number, number>) => void }) {
  const [max, limit] = useState(0)
  const [selected, set] = useState<Record<number, number>>({})
  const [stock, only] = useState(false)
  function choices(item: Product) {
    return item.variants
      .map((_, i) => i)
      .filter(
        (i) => s.matches(item, i) && (!max || item.variants[i].price <= max) && (!stock || s.available(item, i) > 0),
      )
  }
  const rows = s.results.filter((p) => choices(p).length)
  const order = [1, 7, 8, 2, 9, 10, 3, 11, 12, 4, 13, 5, 15, 6, 14]
  if (!s.sort) rows.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
  function select(id: number, v: number) {
    set({ ...selected, [id]: v })
    if (compare.has(id)) update(new Map(compare).set(id, v))
  }
  return (
    <>
      <div className="gd-tools">
        <b>
          {s.query || '全館商品'}　{rows.length} 件
        </b>
        <label>
          <input type="checkbox" checked={stock} onChange={() => only(!stock)} /> 有現貨
        </label>
        <select aria-label="價格上限" value={max} onChange={(e) => limit(+e.target.value)}>
          <option value="0">不限價格</option>
          {[1000, 1500, 2000].map((x) => (
            <option key={x} value={x}>
              {money(x)} 以下
            </option>
          ))}
        </select>
        <Sort s={s} />
      </div>
      {!rows.length && <Empty s={s} />}
      <div className="gd-cards">
        {rows.map((item) => {
          const { id, variants } = item
          const opts = choices(item)
          const value = selected[id] ?? compare.get(id)
          const v =
            value !== undefined && opts.includes(value) ? value : (opts.find((i) => s.available(item, i)) ?? opts[0])
          const checked = compare.get(id) === v
          return (
            <article key={id}>
              <Like s={s} item={item} />
              <button aria-label={'查看 ' + item.name} onClick={() => s.view(item, v)}>
                <img src={photo(id)} loading="lazy" alt="" />
                <small>{devices[id].feature}</small>
                <h3>{item.name}</h3>
                <span className="sh-card-note">{guides[id].versions[v]}</span>
              </button>
              <select value={v} aria-label={item.spec} onChange={(e) => select(id, Number(e.target.value))}>
                {opts.map((i) => (
                  <option key={i} value={i} disabled={!s.stock(item, i)}>
                    {variants[i].name}
                    {!s.stock(item, i) && ' 售完'}
                  </option>
                ))}
              </select>
              <b>{money(variants[v].price)}</b>
              <div>
                <label>
                  <input
                    type="checkbox"
                    disabled={!compare.has(id) && compare.size >= 3}
                    checked={checked}
                    onChange={() => {
                      const copy = new Map(compare)
                      if (checked) copy.delete(id)
                      else copy.set(id, v)
                      update(copy)
                    }}
                  />{' '}
                  比較
                </label>
                <button disabled={!s.available(item, v)} onClick={() => s.add(item, v, 1)}>
                  {s.available(item, v) ? '快速加入' : s.stock(item, v) ? '已達上限' : '售完'}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}
export function Grid({ s }: ShopProps) {
  const [compare, update] = useState(new Map<number, number>())
  const [show, expand] = useState(false)
  const rows = Array.from(compare, ([id, v]) => ({ item: s.items.find((p) => p.id === id)!, v }))
  const keys = [...new Set(rows.flatMap(({ item }) => Object.keys(devices[item.id].specs)))]
  return (
    <>
      <header className="sh-head">
        <Logo s={s}>
          GRID <small>方格 3C</small>
        </Logo>
        <Search key={s.browseId} s={s} />
        <Actions s={s} />
      </header>
      <main>
        <nav className="gd-hot">
          <b>熱門搜尋</b>
          {['藍牙', '75%', '降噪', '滑鼠', 'USB-C', '65W'].map((k) => (
            <button key={k} onClick={() => s.browse('', k)}>
              {k}
            </button>
          ))}
        </nav>
        <Specials s={s} />
        {!s.query && !s.group && <Advisor s={s} />}
        <section className="sh-list" id="shop-list" tabIndex={-1}>
          <nav className="gd-cats">
            {['', ...kinds].map((k) => (
              <button key={k} aria-pressed={k === s.query} onClick={() => s.browse('', k)}>
                {k || '全部'}
              </button>
            ))}
          </nav>
          <Stock key={s.browseId} s={s} compare={compare} update={update} />
        </section>
        {!!rows.length && (
          <section className="gd-compare" aria-label="規格比較">
            <div>
              <b>已選 {rows.length} / 3</b>
              <button
                onClick={() => {
                  update(new Map())
                  expand(false)
                }}
              >
                清空
              </button>
              <button aria-expanded={show} onClick={() => expand(!show)}>
                {show ? '收合' : '比較規格'}
              </button>
            </div>
            {show && (
              <table>
                <thead>
                  <tr>
                    <th>機種</th>
                    {rows.map(({ item, v }) => (
                      <th key={item.id}>
                        <button onClick={() => s.view(item, v)}>
                          <img src={photo(item.id)} alt="" />
                          {item.name}
                          <br />
                          {item.variants[v].name}
                          <br />
                          {money(item.variants[v].price)} →
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {keys.map((key) => (
                    <tr key={key}>
                      <th>{key}</th>
                      {rows.map(({ item, v }) => (
                        <td key={item.id}>{specification(item, v, key)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}
      </main>
    </>
  )
}
export function Device({ s, item }: ItemProps) {
  const c = useChoice(s, item)
  const device = devices[item.id]
  const g = guides[item.id]
  const advice = deviceAdvice[item.id]
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ block: 'start' })
  return (
    <div className="gd-page">
      <div className="gd-device" id="gd-buy">
        <div>
          <Gallery shop="grid" item={item} />
        </div>
        <div>
          <div className="sh-overline">
            {device.kind}　/　{item.en}
            <Like item={item} s={s} />
          </div>
          <h2>{item.name}</h2>
          <p>{item.description}</p>
          <strong>網路價　{money(c.current.price)}</strong>
          <div className="sh-label">
            {item.spec}
            {c.stock}
          </div>
          {c.options}
          <p className="gd-advice sh-match" aria-live="polite">
            {g.versions[c.variant]}
          </p>
          {c.buy}
          <button
            className="sh-primary"
            disabled={!c.left}
            onClick={() => s.buyNow({ item, variant: c.variant, qty: c.amount })}
          >
            立即結帳
          </button>
        </div>
      </div>
      <nav className="gd-links">
        <button onClick={() => jump('gd-story')}>商品特色</button>
        <button onClick={() => jump('gd-spec')}>規格比較</button>
        <button onClick={() => jump('gd-box')}>連接與配件</button>
        <button onClick={() => jump('gd-buy')}>選購 ↑</button>
      </nav>
      <DeviceStory item={item} />
      <section id="gd-spec">
        <div className="gd-before">
          <h3>購買前先確認</h3>
          <p>{advice.check}</p>
        </div>
        <h3>版本怎麼選</h3>
        <div className="gd-versions">
          {item.variants.map((v, i) => (
            <button
              key={v.name}
              aria-label={'選擇版本 ' + v.name}
              aria-pressed={i === c.variant}
              disabled={!s.stock(item, i)}
              onClick={() => c.choose(i)}
            >
              <b>
                {v.name}　{money(v.price)}
              </b>
              {g.versions[i]}
              <small>{!s.stock(item, i) ? '缺貨' : i === c.variant ? '✓ 已選擇' : '選擇此款'}</small>
            </button>
          ))}
        </div>
        <h3>詳細規格　/　{c.current.name}</h3>
        <dl>
          {Object.keys(device.specs).map((k) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{specification(item, c.variant, k)}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section id="gd-box">
        <h3>連接與使用</h3>
        <p>{g.setup}</p>
        <h3>{advice.question}</h3>
        <p>{advice.answer}</p>
        <h3>盒內配件</h3>
        <p>{g.box}</p>
        <small>圖片為產品示意，展示標準配置。規格與配件依所選版本為準。</small>
        <button className="sh-primary" onClick={() => jump('gd-buy')}>
          回到選購　{money(c.current.price)} ↑
        </button>
      </section>
    </div>
  )
}

function DeviceStory({ item }: { item: Product }) {
  const { id } = item
  const story = fieldTests[id]
  const g = guides[id]
  const { kind, feature } = devices[id]
  const peripherals = kind === '鍵盤' || kind === '滑鼠'
  const audio = kind === '耳機' || kind === '喇叭'
  const kit = photosFor('grid', id).find(([prefix]) => prefix === 'kit-')
  const closeup = (
    <figure className="gd-macro">
      <img loading="lazy" src={photo('detail-' + id)} alt={item.en + ' 結構近照'} />
      <figcaption>
        <h4>{feature}</h4>
        <p>{g.detail}</p>
      </figcaption>
    </figure>
  )
  const fieldPhoto = (
    <figure className="gd-field">
      <img loading="lazy" src={photo('field-' + id)} alt={story.caption} />
      <figcaption>{story.caption}</figcaption>
    </figure>
  )

  return (
    <article id="gd-story" data-kind={kind}>
      {peripherals ? (
        <section className="gd-desk">
          <header>
            <small>{item.en}　/　桌面配置</small>
            <h3>{g.title}</h3>
            <p>{g.scene}</p>
          </header>
          <img src={photo('scene-' + id)} alt={item.en + ' 工作桌配置'} loading="lazy" />
          {closeup}
        </section>
      ) : audio ? (
        <section className="gd-audio">
          <img src={photo('scene-' + id)} alt={item.en + ' 聆聽情境'} loading="lazy" />
          <header>
            <small>
              {item.en}　/　{kind === '耳機' ? '個人聆聽' : '空間擺位'}
            </small>
            <h3>{g.title}</h3>
            <p>{g.scene}</p>
          </header>
          {fieldPhoto}
        </section>
      ) : (
        <section className="gd-power">
          <header>
            <small>
              {item.en}　/　{kind === '充電' ? '供電配置' : '裝置擴充'}
            </small>
            <h3>{g.title}</h3>
            <p>{g.scene}</p>
          </header>
          <div>
            <img loading="lazy" src={photo('scene-' + id)} alt={item.en + ' 連接示範'} />
            {closeup}
          </div>
        </section>
      )}
      <section className="gd-lab">
        {audio ? closeup : fieldPhoto}
        <div>
          <h3>{story.heading}</h3>
          <p>{story.method}</p>
          <p>{story.result}</p>
        </div>
      </section>
      <aside>
        {kit && <img loading="lazy" src={photo(kit[0] + id)} alt={item.en + kit[1]} />}
        <p>{story.takeaway}</p>
      </aside>
    </article>
  )
}
