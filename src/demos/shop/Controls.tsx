import { useState, type FormEvent } from 'react'
import { imagePath, stores } from './catalog.tsx'
import { money } from './commerce.ts'
import type { ShopProps } from './useShop.ts'
import type { Product } from './products.ts'

const icons = {
  bag: 'M4 7h16l1 14H3L4 7Zm4 2V6a4 4 0 0 1 8 0v3',
  heart: 'M12 21 3.4 12A5.7 5.7 0 0 1 12 4.7 5.7 5.7 0 0 1 20.6 12Z',
  search: 'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5L22 22',
  orders: 'M5 3h14v19l-3-2-4 2-4-2-3 2ZM9 8h6m-6 4h6m-6 4h3',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  back: 'M21 12H3m7-7-7 7 7 7',
  next: 'M10 5l7 7-7 7',
  close: 'm5 5 14 14M19 5 5 19',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  all: 'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
  keyboard: 'M2 5h20v14H2zM5 9h.3m3 0h.3m3 0h.3m3 0h.3m3 0h.3M6 12h.3m3 0h.3m3 0h.3m3 0h.3M8 15h8',
  audio: 'M3 14v-2a9 9 0 0 1 18 0v2M3 14h4v7H5a2 2 0 0 1-2-2Zm18 0h-4v7h2a2 2 0 0 0 2-2Z',
  power: 'M13 2 4 14h7l-1 8 10-13h-8Z',
  check: 'M4 12l5 5L20 6',
  bin: 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
}
export function Icon({ name, size = 22, filled = false }: { name: keyof typeof icons; size?: number; filled?: boolean }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} stroke="currentColor" fill={filled ? 'currentColor' : 'none'}
    strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.65"><path d={icons[name]} /></svg>
}

export function Search({ s }: ShopProps) {
  const [word, setWord] = useState(s.query)
  function submit(event: FormEvent) {
    event.preventDefault()
    s.browse('', word.trim())
  }
  return (
    <form className="sh-searchbox" role="search" onSubmit={submit}>
      <input type="search" aria-label="搜尋商品" autoComplete="off" value={word} onChange={e => setWord(e.target.value)}
        placeholder={s.shop === 'grid' ? '搜尋鍵盤、耳機、行動電源' : '輸入商品名稱或系列'} />
      <button aria-label="送出搜尋"><Icon name="search" /></button>
    </form>
  )
}

export function Masthead({ s }: ShopProps) {
  const { shop, setPanel, browse } = s
  return (
    <header className="sh-head">
      <button className="sh-logo" onClick={() => { s.setGroup(''); s.setQuery(''); s.setSort(''); window.scrollTo(0, 0) }} aria-label={stores[shop].name + ' 首頁'}>
        {shop === 'hiyori' && <svg viewBox="0 0 48 40" width="44" aria-hidden="true">
          <path d="M2 28a22 22 0 0 1 44 0M5 31h38v3H5z" fill="currentColor" />
          <path d="M1 21h46M4 25h40" stroke="var(--paper)" strokeWidth="2" />
        </svg>}
        {shop === 'grid' && <Icon name="all" size={27} filled />}
        {shop === 'rove' && <svg viewBox="0 0 40 30" width="36" aria-hidden="true"><path d="M1 28 18 2h9L10 28ZM16 28 29 8l10 20h-9l-3-6-4 6Z" fill="currentColor" /></svg>}
        <span>{stores[shop].mark}</span>
        {shop === 'hiyori' && <small>HIYORI</small>}{shop === 'grid' && <small>方格 3C</small>}
      </button>
      {shop === 'grid' ? <Search key={s.query} s={s} /> : (
        <nav aria-label="商品分類">
          <button onClick={() => browse()}>全部商品</button>
          {s.groups.map(group => <button key={group} onClick={() => browse(group)}>{group}</button>)}
        </nav>
      )}
      <div className="sh-actions">
        {shop !== 'grid' && <button aria-label="搜尋商品" title="搜尋商品" onClick={() => setPanel('search')}><Icon name="search" /></button>}
        <button aria-label="收藏清單" title="收藏清單" onClick={() => setPanel('saved')}><Icon name="heart" filled={!!s.saved.length} /></button>
        <button aria-label="我的訂單" title="我的訂單" onClick={() => setPanel('orders')}><Icon name="orders" /></button>
        <button title="購物車" aria-label={'購物車，' + s.count + ' 件'} onClick={() => setPanel('bag')}><Icon name="bag" /><span aria-live="polite">{s.count}</span></button>
      </div>
    </header>
  )
}

type ItemProps = ShopProps & { item: Product }
export function Like({ s, item }: ItemProps) {
  const liked = s.saved.includes(item.id)
  return <button className="sh-like" aria-pressed={liked} aria-label={'收藏 ' + item.name} onClick={() => s.save(item.id)}>
    <Icon name="heart" filled={liked} size={20} />
  </button>
}

export function Card({ s, item }: ItemProps) {
  const range = s.priceRange(item)
  return (
    <article className="sh-card">
      <button className="sh-open" onClick={() => s.view(item)} aria-label={'查看 ' + item.name}>
        <span className="sh-picture"><img loading="lazy" src={imagePath(s.shop, item.id)} alt={item.name} /></span>
        <small>{item.en}</small>
        <h3>{item.name}</h3>
        <span className="sh-price">{range ? money(range.min) + (range.min !== range.max ? ' 起' : '') : '已售完'}</span>
      </button>
      <Like s={s} item={item} />
      {s.shop === 'grid' && <button className="sh-quick" disabled={!s.available(item, 0)} onClick={() => s.add(item, 0, 1)}>
        <Icon name="plus" size={16} /> {item.variants[0].name}・{s.available(item, 0) ? '快速加入' : s.stock(item, 0) ? '已達上限' : '已售完'}
      </button>}
    </article>
  )
}

export function Quantity({ value, max, change }: { value: number; max: number; change: (qty: number) => void }) {
  return (
    <div className="sh-qty" role="group" aria-label="數量">
      <button aria-label="減少數量" disabled={value <= 1} onClick={() => change(value - 1)}><Icon name="minus" size={16} /></button>
      <output>{value}</output>
      <button aria-label="增加數量" disabled={value >= max} onClick={() => change(value + 1)}><Icon name="plus" size={16} /></button>
    </div>
  )
}

export function ProductDetail({ s, item, inline = false }: ItemProps & { inline?: boolean }) {
  const [variant, setVariant] = useState(() => Math.max(0, item.variants.findIndex((_, i) => s.available(item, i) > 0)))
  const [qty, setQty] = useState(1)
  const left = s.available(item, variant)
  const amount = Math.min(qty, left)
  const current = item.variants[variant]
  return (
    <div className="sh-purchase">
      <div className="sh-overline">{item.en}<Like s={s} item={item} /></div>
      <h2>{item.name}</h2>
      <div className="sh-price">{money(current.price)}</div>
      <p>{item.description}</p>
      {s.shop === 'rove' && item.group === '行李箱' &&
        <div className="sh-options" role="group" aria-label="箱體顏色">
          {s.items.filter(p => p.group === '行李箱').map(p =>
            <button aria-pressed={p === item} key={p.id} onClick={() => inline ? s.setCaseColor(p) : s.view(p)}>
              <i className={'sh-swatch sw-' + p.id} />{p.name.split('・')[1]}
            </button>)}
        </div>}
      <div className="sh-label"><b>{item.spec}</b><span aria-live="polite">{left ? '可再加入 ' + left + ' 件' : s.stock(item, variant) ? '已達購買上限' : '已售完'}</span></div>
      <div className="sh-options" role="group" aria-label={item.spec}>
        {item.variants.map((option, index) => {
          const sold = s.stock(item, index) === 0
          return <button key={option.name} disabled={sold} aria-pressed={index === variant} onClick={() => { setVariant(index); setQty(1) }}>
            {option.name}{sold && ' 售完'}
          </button>
        })}
      </div>
      <div className="sh-buy">
        <Quantity value={amount} max={left} change={setQty} />
        <button className="sh-primary" disabled={!left} onClick={() => s.add(item, variant, amount)}>加入購物車{left > 0 && ' · ' + money(current.price * amount)}</button>
      </div>
      {left === 0 && s.count > 0 && <button className="sh-text" onClick={() => s.setPanel('bag')}>查看購物車</button>}
    </div>
  )
}
