import { useState, type FormEvent } from 'react'
import { imagePath, stores } from './catalog.tsx'
import { money } from './commerce.ts'
import type { ReactNode } from 'react'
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
export function Icon({
  name,
  size = 22,
  filled = false,
}: {
  name: keyof typeof icons
  size?: number
  filled?: boolean
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      stroke="currentColor"
      fill={filled ? 'currentColor' : 'none'}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.65"
    >
      <path d={icons[name]} />
    </svg>
  )
}

export function Search({ s }: ShopProps) {
  const [word, setWord] = useState(s.query)
  function submit(event: FormEvent) {
    event.preventDefault()
    s.browse('', word.trim())
  }
  return (
    <form className="sh-searchbox" role="search" onSubmit={submit}>
      <input
        type="search"
        aria-label="搜尋商品"
        autoComplete="off"
        value={word}
        onChange={(e) => setWord(e.target.value)}
        placeholder={s.shop === 'grid' ? '搜尋鍵盤、耳機、行動電源' : '輸入商品名稱或系列'}
      />
      <button aria-label="送出搜尋">
        <Icon name="search" />
      </button>
    </form>
  )
}

export type ItemProps = ShopProps & { item: Product }
export function Like({ s, item }: ItemProps) {
  const liked = s.saved.includes(item.id)
  return (
    <button className="sh-like" aria-pressed={liked} aria-label={'收藏 ' + item.name} onClick={() => s.save(item.id)}>
      <Icon name="heart" filled={liked} size={20} />
    </button>
  )
}

export function Quantity({ value, max, change }: { value: number; max: number; change: (qty: number) => void }) {
  return (
    <div className="sh-qty" role="group" aria-label="數量">
      <button aria-label="減少數量" disabled={value <= 1} onClick={() => change(value - 1)}>
        <Icon name="minus" size={16} />
      </button>
      <output>{value}</output>
      <button aria-label="增加數量" disabled={value >= max} onClick={() => change(value + 1)}>
        <Icon name="plus" size={16} />
      </button>
    </div>
  )
}

export function Logo({ s, children }: { children: ReactNode } & ShopProps) {
  return (
    <button
      className="sh-logo"
      aria-label={stores[s.shop].name + ' 首頁'}
      onClick={() => {
        s.setSort('')
        s.browse('', '', true)
      }}
    >
      {children}
    </button>
  )
}
export function Actions({ s }: ShopProps) {
  return (
    <div className="sh-actions">
      {s.shop !== 'grid' && s.shop !== 'mori' && (
        <button aria-label="搜尋商品" title="搜尋商品" onClick={() => s.setPanel('search')}>
          <Icon name="search" />
        </button>
      )}
      <button aria-label="收藏清單" title="收藏清單" onClick={() => s.setPanel('saved')}>
        <Icon name="heart" filled={!!s.saved.length} />
        <span className="sh-action-name">收藏</span>
      </button>
      <button aria-label="我的訂單" title="我的訂單" onClick={() => s.setPanel('orders')}>
        <Icon name="orders" />
        <span className="sh-action-name">訂單</span>
      </button>
      <button aria-label={'購物車，' + s.count + ' 件'} onClick={() => s.setPanel('bag')}>
        <Icon name="bag" />
        <span className="sh-action-name">{s.shop === 'eclat' ? '購物袋' : '購物車'}</span>
        <span aria-live="polite">{s.count}</span>
      </button>
    </div>
  )
}
export function Sort({ s }: ShopProps) {
  return (
    <select aria-label="商品排序" value={s.sort} onChange={(e) => s.setSort(e.target.value)}>
      <option value="">推薦排序</option>
      <option value="low">價格由低到高</option>
      <option value="high">價格由高到低</option>
    </select>
  )
}
export function Price({ s, item }: ItemProps) {
  const price = s.priceRange(item)
  return (
    <span className="sh-price">{price ? money(price.min) + (price.min === price.max ? '' : ' 起') : '已售完'}</span>
  )
}
export function Empty({ s }: ShopProps) {
  return (
    <div className="sh-empty">
      <h3>沒有符合的商品</h3>
      <button className="sh-link" onClick={() => s.browse()}>
        清除條件，查看全部
      </button>
    </div>
  )
}
export function Keyword({ s }: ShopProps) {
  return (
    s.query && (
      <div className="sh-keyword">
        搜尋「{s.query}」　
        <button className="sh-text" onClick={() => s.browse()}>
          清除搜尋
        </button>
      </div>
    )
  )
}
export function Saved({ s }: ShopProps) {
  return (
    <div className="saved-list">
      {s.items
        .filter((p) => s.saved.includes(p.id))
        .map((item) => (
          <div key={item.id}>
            <button onClick={() => s.view(item)}>
              <img src={imagePath(s.shop, item.id)} alt="" />
              <span>
                {item.name}
                <br />
                <Price s={s} item={item} />
              </span>
            </button>
            <Like s={s} item={item} />
          </div>
        ))}
    </div>
  )
}

export function useChoice(s: ShopProps['s'], item: Product) {
  const [variant, setVariant] = useState(
    () =>
      s.selectedVariant ??
      Math.max(
        0,
        item.variants.findIndex((_, i) => s.available(item, i) > 0),
      ),
  )
  const [qty, setQty] = useState(1)
  const left = s.available(item, variant)
  const amount = Math.min(qty, left)
  const current = item.variants[variant]
  function choose(index: number) {
    setVariant(index)
    setQty(1)
  }
  const options = (
    <div className="sh-options" role="group" aria-label={item.spec}>
      {item.variants.map((v, i) => {
        const sold = !s.stock(item, i)
        return (
          <button
            key={v.name}
            disabled={sold}
            aria-pressed={variant === i}
            aria-label={v.name + (sold ? ' 售完' : '')}
            onClick={() => choose(i)}
          >
            {v.name}
            {sold ? ' 售完' : ''}
            {s.shop === 'grid' && <b>{money(v.price)}</b>}
          </button>
        )
      })}
    </div>
  )
  const stock = (
    <span className="stock" aria-live="polite">
      {left ? '可再加入 ' + left + ' 件' : s.stock(item, variant) ? '已達購買上限' : '已售完'}
    </span>
  )
  const buy = (
    <div className="sh-buy">
      <Quantity value={amount} max={left} change={setQty} />
      <button className="sh-primary" disabled={!left} onClick={() => s.add(item, variant, amount)}>
        加入購物車{left > 0 && ' · ' + money(current.price * amount)}
      </button>
    </div>
  )
  return { variant, choose, current, amount, left, options, stock, buy }
}

export function returnToItem() {
  const title = document.getElementById('shop-title')
  title?.focus({ preventScroll: true })
  title
    ?.closest('dialog')
    ?.scrollTo?.({
      top: 0,
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
}
