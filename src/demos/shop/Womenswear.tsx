import { useState } from 'react'
import { Actions, Logo, Search, Icon, Empty, Like, Keyword, Price, Sort, type ItemProps } from './Controls.tsx'
import type { ShopProps } from './useShop.ts'
import { imagePath } from './catalog.tsx'
import { coupon, money } from './commerce.ts'
import { photoId, pieces, sizes } from './women.ts'
import { scrollTo } from '../shared.tsx'

function Categories({ s }: ShopProps) {
  return (
    <nav aria-label="商品分類">
      {['', ...s.groups].map((group) => (
        <button key={group} aria-pressed={s.group === group && !s.query} onClick={() => s.browse(group)}>
          {group || '全部商品'}
        </button>
      ))}
    </nav>
  )
}

function MoriCard({ s, item, size }: ItemProps & { size: string }) {
  const piece = pieces.mori[item.id - 1]
  const options = sizes.mori
  const start = options.indexOf(size)
  const find = (color: number) =>
    item.variants.findIndex(
      (_, i) =>
        Math.floor(i / options.length) === color &&
        (start < 0 || i % options.length === start) &&
        s.matches(item, i) &&
        s.stock(item, i) > 0,
    )
  const [preferred, prefer] = useState(0)
  const color = find(preferred) >= 0 || find(1 - preferred) < 0 ? preferred : 1 - preferred
  const index = find(color)
  const chosen =
    index >= 0
      ? index
      : Math.max(
          0,
          item.variants.findIndex((_, i) => s.matches(item, i)),
        )
  return (
    <article className="mo-card">
      <button className="wm-card" aria-label={'查看 ' + item.name} onClick={() => s.view(item, chosen)}>
        <img loading="lazy" src={imagePath('mori', photoId('mori', item.id, chosen))} alt="" />
        <span>{item.name}</span>
        <Price s={s} item={item} />
      </button>
      <Like s={s} item={item} />
      <div>
        {piece.colors.map((name, i) => (
          <button
            key={name}
            aria-label={item.name + ' ' + name}
            aria-pressed={i === Math.floor(chosen / options.length)}
            disabled={find(i) < 0}
            onClick={() => prefer(i)}
          >
            <img loading="lazy" src={imagePath('mori', photoId('mori', item.id, i * options.length))} alt="" />
            {name}
          </button>
        ))}
      </div>
    </article>
  )
}

function MoriList({ s }: ShopProps) {
  const [size, setSize] = useState('')
  const items = s.results.filter(
    (item) =>
      !size ||
      item.variants.some(
        (_, i) => sizes.mori[i % sizes.mori.length] === size && s.matches(item, i) && s.stock(item, i) > 0,
      ),
  )
  return (
    <main tabIndex={-1} id="shop-list" className="sh-list mo-list">
      <Keyword s={s} />
      <div className="mo-tools">
        <h2>
          {s.group || '日常選品'} <small>{items.length} 款</small>
        </h2>
        <div role="group" aria-label="現貨尺寸">
          <span>現貨尺寸</span>
          {['', ...sizes.mori].map((n) => (
            <button key={n} aria-pressed={size === n} onClick={() => setSize(n)}>
              {n || '全部'}
            </button>
          ))}
        </div>
        <Sort s={s} />
      </div>
      <div className="mo-items">
        {items.map((item) => (
          <MoriCard key={item.id} s={s} item={item} size={size} />
        ))}
      </div>
      {!items.length && <Empty s={s} />}
    </main>
  )
}

export function Mori({ s }: ShopProps) {
  return (
    <>
      <div className="mo-notice">全館滿 NT$2,000 免運　・　門市取貨免運費</div>
      <header className="sh-head mo-head">
        <div>
          <Logo s={s}>
            MORI <span>晴日</span>
          </Logo>
          <Search key={s.query} s={s} />
          <Actions s={s} />
        </div>
        <Categories s={s} />
      </header>
      <section className="mo-cover">
        <img src={imagePath('mori', 'cover')} alt="穿霧紫落肩毛衣的女子在晨間花攤選花" />
        <div>
          <em>Soft mornings</em>
          <h1>晴日，輕輕穿</h1>
          <p>
            從柔軟針織到一件式洋裝
            <br />
            兩種配色　／　S – 3XL
          </p>
          <button onClick={() => s.browse()}>
            逛本季新品 <Icon name="arrow" size={19} />
          </button>
        </div>
      </section>
      <MoriList key={s.browseId} s={s} />
    </>
  )
}

const ranking = [3, 1, 6, 4, 2, 5]
function FridayList({ s }: ShopProps) {
  const [mode, setMode] = useState('本週新品')
  const items =
    mode === '人氣排行'
      ? [...s.results].sort((a, b) => ranking.indexOf(a.id) - ranking.indexOf(b.id))
      : mode === '千元以下'
        ? s.results.filter((p) => p.variants[0].price < 1000)
        : s.results
  return (
    <main id="shop-list" tabIndex={-1} className="sh-list fc-list">
      <Keyword s={s} />
      <div className="fc-filter">
        {['本週新品', '人氣排行', '千元以下'].map((v) => (
          <button key={v} aria-pressed={v === mode} onClick={() => setMode(v)}>
            {v}
          </button>
        ))}
        <small>點尺寸直接加入購物車　↓</small>
      </div>
      <div className="fc-items">
        {items.map((item, index) => (
          <article key={item.id}>
            <button className="wm-card" aria-label={'查看 ' + item.name} onClick={() => s.view(item)}>
              <img loading="lazy" alt="" src={imagePath('friday', item.id)} />
              <span>{item.name}</span>
              <Price s={s} item={item} />
            </button>
            <b>{mode === '人氣排行' ? '#0' + (index + 1) : item.en}</b>
            <Like s={s} item={item} />
            <div role="group" aria-label={item.name + ' 快速加入'}>
              {item.variants.map((v, i) => (
                <button
                  key={v.name}
                  disabled={!s.available(item, i)}
                  aria-label={'加入 ' + item.name + ' ' + v.name}
                  onClick={() => s.add(item, i, 1)}
                >
                  {v.name} <Icon name="plus" size={13} />
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
      {!items.length && <Empty s={s} />}
    </main>
  )
}

export function Friday({ s }: ShopProps) {
  return (
    <>
      <header className="sh-head fc-head">
        <Logo s={s}>FRIDAY CLUB</Logo>
        <Categories s={s} />
        <Actions s={s} />
      </header>
      <section className="fc-feature">
        <div>
          <img src={imagePath('friday', 'cover')} alt="穿雙線紅球衣和寬版牛仔褲的女子躍起上籃" />
          <span>TAIPEI　/　DROP 01</span>
          <h1>
            OFF THE
            <br />
            CLOCK
          </h1>
          <button onClick={() => s.browse()}>
            逛本週新品 <Icon name="arrow" />
          </button>
        </div>
        <aside>
          <h2>
            TOP 3 <small>本週人氣單品</small>
          </h2>
          {ranking.slice(0, 3).map((id, i) => {
            const item = s.items[id - 1]
            return (
              <button key={id} onClick={() => s.view(item)}>
                <b>0{i + 1}</b>
                <img src={imagePath('friday', 'flat-' + id)} alt="" />
                <span>
                  {item.name}
                  <Price s={s} item={item} />
                </span>
                <Icon name="next" size={16} />
              </button>
            )
          })}
          <p>
            結帳輸入 <strong>{coupon}</strong>　全單 9 折
          </p>
        </aside>
      </section>
      <FridayList key={s.browseId} s={s} />
    </>
  )
}

const looks = [
  ['Matin', '晨間微光', '珍珠白的飄帶落在深咖啡緞面上，領口只輕輕打一個結。'],
  ['Midi', '午後剪影', '同一匹燕麥色亞麻，背心刻出腰身，長褲從腰間向外展開。'],
  ['Soir', '入夜之後', '寬肩西裝罩住柔軟銀緞，走動時，光從兩片門襟之間流過。'],
]
function Ensemble({ s, look }: { look: number } & ShopProps) {
  const [selected, choose] = useState<[number, number]>([0, 0])
  const lines = s.items.slice(look * 2, look * 2 + 2).map((item, i) => {
    const wanted = selected[i]
    const variant = s.available(item, wanted)
      ? wanted
      : item.variants.findIndex((_, index) => s.available(item, index) > 0)
    return { item, variant, qty: 1 }
  })
  const complete = lines.every((l) => l.variant >= 0)
  const [en, title, note] = looks[look]
  return (
    <div className="se-edit">
      <img
        className="se-main"
        src={imagePath('serie', look === 0 ? 'cover' : 'look' + (look + 1))}
        alt={title + '・' + lines.map((l) => l.item.name).join('與')}
      />
      <section>
        <small>ÉDITION　/　0{look + 1}</small>
        <h1>
          {en} <span>{title}</span>
        </h1>
        <p>{note}</p>
        {lines.map(({ item, variant }, i) => (
          <div className="se-line" key={item.id}>
            <button onClick={() => s.view(item, variant < 0 ? undefined : variant)}>
              <img src={imagePath('serie', 'flat-' + item.id)} alt="" />
              <span>
                {item.name} ↗ <Price s={s} item={item} />
              </span>
            </button>
            <div role="group" aria-label={item.name + ' 尺寸'}>
              {item.variants.map((v, j) => (
                <button
                  key={v.name}
                  disabled={!s.available(item, j)}
                  aria-pressed={variant === j}
                  onClick={() => choose(i === 0 ? [j, selected[1]] : [selected[0], j])}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </div>
        ))}
        <button className="sh-primary" disabled={!complete} onClick={() => s.addSet(lines)}>
          {complete
            ? '整套加入購物車　' + money(lines.reduce((sum, l) => sum + l.item.variants[l.variant].price, 0))
            : '部分尺寸已售完，請分開選購'}
        </button>
        <button className="sh-text" onClick={() => s.browse()}>
          單件選購　↓
        </button>
      </section>
    </div>
  )
}

export function Serie({ s }: ShopProps) {
  const [look, setLook] = useState(0)
  return (
    <div className="se-page">
      <header>
        <Logo s={s}>SÉRIE</Logo>
        <Actions s={s} />
        <div className="se-looks">
          <small>造型選集</small>
          {looks.map(([name, title], i) => (
            <button
              key={name}
              aria-pressed={look === i}
              onClick={() => {
                setLook(i)
                scrollTo('se-stage')
              }}
            >
              0{i + 1}　{title}
            </button>
          ))}
        </div>
        <Categories s={s} />
      </header>
      <div id="se-stage">
        <Ensemble key={look} s={s} look={look} />
        <main id="shop-list" className="sh-list se-list" tabIndex={-1}>
          <Keyword s={s} />
          <div>
            <h2>
              {s.group || '全部單品'} <em>Pièces</em>
            </h2>
            <Sort s={s} />
          </div>
          <section>
            {s.results.map((item) => (
              <article key={item.id}>
                <button className="wm-card" aria-label={'查看 ' + item.name} onClick={() => s.view(item)}>
                  <img loading="lazy" alt="" src={imagePath('serie', item.id)} />
                  <em>{item.en}</em>
                  <span>{item.name}</span>
                  <Price s={s} item={item} />
                </button>
                <Like s={s} item={item} />
              </article>
            ))}
          </section>
          {!s.results.length && <Empty s={s} />}
        </main>
      </div>
    </div>
  )
}
