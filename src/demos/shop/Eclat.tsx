import { studies } from './jewelStudies.ts'
import { Gallery } from './Gallery.tsx'
import { jewels } from './buyingNotes.ts'
import { useState } from 'react'
import { imagePath } from './catalog.tsx'
import { money } from './commerce.ts'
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
import './eclat.css'
const photo = (id: number | string) => imagePath('eclat', id)
function Collection({ s }: ShopProps) {
  const [limit, set] = useState(0)
  const rows = s.results.filter((p) => !limit || (s.priceRange(p)?.min ?? Infinity) <= limit)
  return (
    <section className="ec-gallery sh-list" id="shop-list" tabIndex={-1}>
      <Keyword s={s} />
      <h2>{s.group || '送給她的禮物'}</h2>
      <div className="ec-filters">
        <select aria-label="首飾分類" value={s.group} onChange={(e) => s.setGroup(e.target.value)}>
          <option value="">所有作品</option>
          {s.groups.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <select aria-label="送禮預算" value={limit} onChange={(e) => set(+e.target.value)}>
          <option value={0}>送禮預算</option>
          {[2000, 2500, 3000].map((k) => (
            <option key={k} value={k}>
              {money(k)} 內
            </option>
          ))}
        </select>
        <Sort s={s} />
      </div>
      <div className="ec-pieces">
        {rows.map((p) => (
          <article key={p.id}>
            <button aria-label={'查看 ' + p.name} onClick={() => s.view(p)}>
              <img src={photo(p.id)} alt="" loading="lazy" />
              <h3>{p.en}</h3>
              {p.name}
              <span className="sh-card-note">{jewels[p.id].summary}</span>
              <Price item={p} s={s} />
            </button>
            <Like item={p} s={s} />
          </article>
        ))}
      </div>
      {!rows.length && <Empty s={s} />}
    </section>
  )
}
export function Eclat({ s }: ShopProps) {
  return (
    <>
      <header className="sh-head">
        <nav>
          {s.groups.map((g) => (
            <button key={g} onClick={() => s.browse(g)}>
              {g}
            </button>
          ))}
        </nav>
        <Logo s={s}>ÉCLAT</Logo>
        <Actions s={s} />
      </header>
      <main>
        <section className="ec-hero">
          <img src={photo('cover')} alt="銀弧與淡水珍珠耳環配戴示意" />
          <div>
            <h1>Perle</h1>
            <p>晨露珍珠系列</p>
            <button onClick={() => s.browse()}>探索系列與禮物　↓</button>
          </div>
        </section>
        <Collection key={s.browseId} s={s} />
      </main>
    </>
  )
}
export function Jewel({ s, item }: ItemProps) {
  const c = useChoice(s, item)
  const notes = jewels[item.id]
  const study = studies[item.id]
  const size = parseInt(c.current.name)
  const ring = item.group === '戒指'
  const chain = item.group === '項鍊'
  return (
    <>
      <div className="ec-jewel">
        <Gallery shop="eclat" item={item} />
        <div>
          <div className="sh-overline">
            {item.group}
            <Like s={s} item={item} />
          </div>
          <h2>{item.en}</h2>
          <h3>
            {item.name}　{money(c.current.price)}
          </h3>
          <p>{item.description}</p>
          <div className="sh-label">
            {item.spec}
            {c.stock}
          </div>
          {c.options}
          {ring ? (
            <div className="ec-fit">
              <p>量一下現有戒指的內徑，選擇最接近的尺寸。</p>
              {item.variants.map((v, i) => (
                <button key={i} disabled={!s.stock(item, i)} aria-pressed={i === c.variant} onClick={() => c.choose(i)}>
                  Ø {(parseInt(v.name) / Math.PI).toFixed(1)} mm
                </button>
              ))}
            </div>
          ) : (
            <p className="ec-fit">
              {chain ? (
                '鍊長 ' + size + ' 公分，約落在' + (size <= 40 ? '頸根到鎖骨之間。' : '鎖骨下方。')
              ) : (
                <>
                  <i style={{ width: size * 2, height: size * 2 }} />
                  {size} mm　{item.id === 1 ? '珠徑' : '全長'}比例示意
                </>
              )}
            </p>
          )}
          <p className="sh-match" aria-live="polite">
            <b>{c.current.name}　</b>
            {notes.choices[c.variant]}
          </p>
          {c.buy}
          <p>購物袋內可選擇禮盒與祝福卡。</p>
        </div>
      </div>
      <article className="ec-book" aria-label="佩戴與收藏">
        <header>
          <div>
            <small>
              {item.en}　/　{item.group}
            </small>
            <h3>{study.title}</h3>
            <p>{study.portrait}</p>
            <p>{study.pairing}</p>
          </div>
          <img loading="lazy" src={photo('scene-' + item.id)} alt={item.name + '的佩戴比例'} />
        </header>
        <section className="ec-close">
          <figure>
            <img loading="lazy" src={photo('detail-' + item.id)} alt={notes.sections[0][0]} />
            <figcaption>{notes.sections[0][0]}</figcaption>
            <p>{notes.sections[0][1]}</p>
          </figure>
          <figure>
            <img loading="lazy" src={photo('extra-' + item.id)} alt={item.name + '靜物近照'} />
            <figcaption>{item.en}</figcaption>
            <p>{study.detail}</p>
          </figure>
        </section>
        <section className="ec-ruler">
          <div>
            <small>01　／　{item.spec}</small>
            <h4>{ring ? '戒圍與內徑' : chain ? '試出鍊長的落點' : '耳際的比例'}</h4>
            <p>{study.fitting}</p>
            <dl>
              {item.variants.map((v, i) => (
                <div key={v.name} aria-current={c.variant === i}>
                  <dt>
                    {v.name}
                    {ring && <small>Ø {(parseInt(v.name) / Math.PI).toFixed(1)} mm</small>}
                  </dt>
                  <dd>{notes.choices[i]}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            {notes.sections.slice(1).map(([h, p], i) => (
              <section key={h}>
                <small>
                  0{i + 2}　／　{i === 0 ? '佩戴' : '收藏'}
                </small>
                <h4>{h}</h4>
                <p>{p}</p>
              </section>
            ))}
          </div>
        </section>
      </article>
      <button className="sh-return-buy" onClick={returnToItem}>
        回到選購　↑
      </button>
    </>
  )
}
