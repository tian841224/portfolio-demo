import { useState } from 'react'
import { imagePath } from './catalog.tsx'
import { Icon, Like, type ItemProps } from './Controls.tsx'
import { money } from './commerce.ts'
import type { ShopProps } from './useShop.ts'

function Photo({ s, item }: ItemProps) {
  return <span className="sh-picture"><img loading="lazy" src={imagePath(s.shop, item.id)} alt="" /></span>
}

function Price({ s, item }: ItemProps) {
  const range = s.priceRange(item)
  return <span className="sh-price">{range ? money(range.min) + (range.min !== range.max ? ' 起' : '') : '已售完'}</span>
}

function Device({ s, item }: ItemProps) {
  const first = item.variants.findIndex((_, i) => s.available(item, i) > 0)
  const terms = s.query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const matched = item.variants.findIndex(v => terms.some(term => v.name.toLowerCase().includes(term)))
  const [choice, setChoice] = useState<number | null>(null)
  const suggested = matched >= 0 ? matched : Math.max(0, first)
  const index = choice !== null && s.stock(item, choice) ? choice : suggested
  const variant = item.variants[index]
  const left = s.available(item, index)
  return <>
    <button className="sh-open" aria-label={'查看 ' + item.name} onClick={() => s.view(item, index)}>
      <Photo s={s} item={item} />
      <span className="gd-summary">
        <small>{item.en}</small>
        <strong>{item.name}</strong>
        <span>{item.description.split('。')[0]}</span>
      </span>
    </button>
    <div className="gd-order">
      <span className="sh-price" aria-live="polite">{s.stock(item, index) ? money(variant.price) : '已售完'}</span>
      <select value={index} aria-label={item.name + ' ' + item.spec} onChange={e => setChoice(Number(e.target.value))}>
        {item.variants.map((v, i) => <option key={v.name} value={i} disabled={!s.stock(item, i)}>
          {v.name}{!s.stock(item, i) && ' 售完'}
        </option>)}
      </select>
      <button className="sh-quick" disabled={!left} onClick={() => s.add(item, index, 1)}>
        <Icon name="plus" size={16} />{left ? '快速加入' : s.stock(item, index) ? '已達上限' : '已售完'}
      </button>
    </div>
  </>
}

function Apparel({ s, item }: ItemProps) {
  return <>
    <button className="sh-open" aria-label={'查看 ' + item.name} onClick={() => s.view(item)}>
      <Photo s={s} item={item} />
      <strong>{item.en}</strong>
      <span>{item.name}</span>
      <Price s={s} item={item} />
    </button>
    <div className="sf-sizes" role="group" aria-label={item.name + ' 選尺寸快速加入'}>
      {item.variants.map((v, i) =>
        <button key={v.name} disabled={!s.available(item,i)} aria-label={'快速加入 ' + item.name + ' ' + v.name}
          onClick={() => s.add(item,i,1)}>{v.name}</button>)}
    </div>
  </>
}

function ObjectEntry({ s, item }: ItemProps) {
  return <button className="sh-open" aria-label={'查看 ' + item.name} onClick={() => s.view(item)}>
    <Photo s={s} item={item} />
    <span className="hy-note">
      <small>0{item.id}　／　{item.group}</small>
      <strong>{item.name}</strong>
      <span>{item.description.split('。')[0]}。</span>
      <Price s={s} item={item} />
    </span>
  </button>
}

function Jewel({ s, item }: ItemProps) {
  return <button className="sh-open" aria-label={'查看 ' + item.name} onClick={() => s.view(item)}>
    <Photo s={s} item={item} />
    <em>{item.en}</em>
    <span>{item.name}</span>
    <Price s={s} item={item} />
  </button>
}

function Gear({ s, item }: ItemProps) {
  return <button className="sh-open" aria-label={'查看 ' + item.name} onClick={() => s.view(item)}>
    <Photo s={s} item={item} />
    <strong>{item.name}</strong>
    <span className="rv-spec">{item.variants.filter((_, i) => s.stock(item, i)).map(v => v.name).join('　/　')}</span>
    <Price s={s} item={item} /><Icon name="arrow" size={18} />
  </button>
}

const cards = { hiyori: ObjectEntry, shift: Apparel, eclat: Jewel, grid: Device, rove: Gear }

export function Card({ s, item }: ItemProps) {
  const Content = cards[s.shop]
  return <article className="sh-card">
    <Content s={s} item={item} />
    <Like s={s} item={item} />
  </article>
}

function Filters({ s }: ShopProps) {
  const symbols = ['all', 'keyboard', 'audio', 'power'] as const
  return <div className="sh-filters" role="group" aria-label="篩選商品">
    {['', ...s.groups].map((group, index) =>
      <button key={group} aria-pressed={s.group === group} onClick={() => s.setGroup(group)}>
        {s.shop === 'grid' && <Icon name={symbols[index]} size={19} />}
        {group || '全部'}
        {s.shop === 'grid' && <small>{group ? s.items.filter(item => item.group === group).length : s.items.length}</small>}
      </button>)}
  </div>
}

function Sort({ s }: ShopProps) {
  return <select aria-label="商品排序" value={s.sort} onChange={e => s.setSort(e.target.value)}>
    <option value="">推薦排序</option>
    <option value="low">價格由低到高</option>
    <option value="high">價格由高到低</option>
  </select>
}

function Results({ s }: ShopProps) {
  return <>
    {s.query && <div className="sh-keyword">搜尋「{s.query}」　
      <button className="sh-text" onClick={() => s.setQuery('')}>清除搜尋</button>
    </div>}
    {s.results.length > 0 ? <div className="sh-grid">
      {s.results.map(item => <Card key={s.query + '/' + item.id} item={item} s={s} />)}
    </div> : <div className="sh-empty"><h3>沒有符合的商品</h3>
      <button className="sh-link" onClick={() => s.browse()}>顯示所有商品 <Icon name="arrow" /></button></div>}
  </>
}

function DeviceCatalog({ s }: ShopProps) {
  return <>
    <aside>
      <h2>商品分類</h2>
      <Filters s={s} />
      <p>輸入 <b>DEMO10</b> 享九折<br />滿 NT$2,000 宅配免運</p>
    </aside>
    <div>
      <div className="sh-title">
        <h2>{s.group || '全部商品'} <small aria-live="polite">({s.results.length})</small></h2>
        <Sort s={s} />
      </div>
      <Results s={s} />
    </div>
  </>
}

function Drop({ s }: ShopProps) {
  const [rows, setRows] = useState(false)
  return <div className={rows ? 'sf-rows' : 'sf-tiles'}>
    <div className="sh-title">
      <h2>NEW DROP</h2>
      <div className="sf-mode">
        <button aria-label="格狀陳列" aria-pressed={!rows} onClick={() => setRows(false)}><Icon name="all" size={17} /></button>
        <button aria-label="清單陳列" aria-pressed={rows} onClick={() => setRows(true)}><i /></button>
      </div>
    </div>
    <div className="sf-tools"><Filters s={s} /><Sort s={s} /></div>
    <p>點選尺寸即可加入購物車</p>
    <Results s={s} />
  </div>
}

function Journal({ s }: ShopProps) {
  return <>
    <div className="sh-title"><h2>{s.group || '日常選物'}</h2><Sort s={s} /></div>
    <Filters s={s} />
    <Results s={s} />
  </>
}

function Collection({ s }: ShopProps) {
  return <>
    <div className="sh-title"><div><h2>珠寶系列</h2><small>THE COLLECTION</small></div><Sort s={s} /></div>
    <Filters s={s} />
    <Results s={s} />
    <p className="ec-offer">輸入 DEMO10 享全館九折　／　滿 NT$2,000 宅配免運</p>
  </>
}

function TravelShop({ s }: ShopProps) {
  return <>
    <div className="rv-intro">
      <div><small>TRAVEL SHOP</small><h2>為旅程打包。</h2></div>
      <p>全館九折　<b>DEMO10</b><br />滿 NT$2,000 宅配免運</p>
    </div>
    <div className="sh-title"><Filters s={s} /><Sort s={s} /></div>
    <Results s={s} />
  </>
}

const catalogs = { grid: DeviceCatalog, shift: Drop, hiyori: Journal, eclat: Collection, rove: TravelShop }

export function Catalog({ s }: ShopProps) {
  const Content = catalogs[s.shop]
  return <section id="shop-list" tabIndex={-1} aria-label="商品列表" className="sh-list">
    <Content s={s} />
  </section>
}
