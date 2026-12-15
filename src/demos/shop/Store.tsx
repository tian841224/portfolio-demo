import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { scrollTo } from '../shared.tsx'
import { stores, imagePath, type Shop } from './catalog.tsx'
import { useShop, type ShopProps } from './useShop.ts'
import { campaigns } from './Campaigns.tsx'
import { Card, Icon, Masthead, ProductDetail, Search } from './Controls.tsx'
import { Bag, Checkout, Orders, Summary } from './Checkout.tsx'
import './shop.css'
import './themes.css'

const headings = {
  item: '商品詳情', saved: '收藏清單', bag: '購物車', checkout: '配送與付款', review: '核對訂單',
  receipt: '訂單明細', orders: '我的訂單', cancel: '取消訂單', reset: '重新體驗', search: '搜尋商品',
}
const titles = {
  hiyori: ['日常選物', 'DAILY OBJECTS'],
  eclat: ['珠寶系列', 'THE COLLECTION'],
  shift: ['NEW DROP', '本季新品'],
  grid: ['精選商品', 'TOP PICKS'],
  rove: ['旅行裝備', 'THE TRAVEL SHOP'],
}

function Catalog({ s }: ShopProps) {
  const [title, label] = titles[s.shop]
  return (
    <section id="shop-list" tabIndex={-1} aria-label="商品列表" className="sh-list">
      <div className="sh-title">
        <div><h2>{title}</h2><small>{label}</small></div>
        <select aria-label="商品排序" value={s.sort} onChange={e => s.setSort(e.target.value)}>
          <option value="">推薦排序</option>
          <option value="low">價格由低到高</option>
          <option value="high">價格由高到低</option>
        </select>
      </div>
      <div className="sh-filters" role="group" aria-label="篩選商品">
        {['', ...s.groups].map(group =>
          <button key={group} aria-pressed={s.group === group} onClick={() => s.setGroup(group)}>{group || '全部'}</button>)}
        <span aria-live="polite">{s.results.length} 件商品</span>
      </div>
      {s.query && <div className="sh-keyword">搜尋「{s.query}」
        <button className="sh-text" onClick={() => s.setQuery('')}>清除搜尋</button>
      </div>}
      {s.results.length > 0 ? <div className="sh-grid">
        {s.results.map(item => <Card key={item.id} item={item} s={s} />)}
      </div> : <div className="sh-empty"><h3>沒有符合的商品</h3>
        <button className="sh-link" onClick={() => s.browse()}>顯示所有商品 <Icon name="arrow" /></button></div>}
    </section>
  )
}

function Panel({ s, reset }: ShopProps & { reset: () => void }) {
  const modal = useRef<HTMLDialogElement>(null)
  const { panel, setPanel } = s
  const back = panel === 'checkout' ? 'bag' : panel === 'review' ? 'checkout' : panel === 'cancel' ? 'receipt' : null
  useEffect(() => {
    const dialog = modal.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  useEffect(() => {
    const dialog = modal.current!
    dialog.scrollTop = 0
    const target = panel === 'search' ? 'input' : '#shop-title'
    dialog.querySelector<HTMLElement>(target)?.focus({ preventScroll: true })
  }, [panel])

  if (!panel) return null
  const close = () => { if (!s.busy) setPanel(null) }
  return (
    <dialog ref={modal} className={'sh-panel sh-' + panel} aria-labelledby="shop-title"
      onCancel={e => { e.preventDefault(); close() }}
      onClick={e => { if (e.target === e.currentTarget) close() }}>
      <div className="sh-surface">
        <div className="sh-panel-head">
          {back && <button disabled={s.busy} aria-label={'返回' + headings[back]} onClick={() => setPanel(back)}><Icon name="back" /></button>}
          <h2 id="shop-title" tabIndex={-1}>{headings[panel]}{panel === 'bag' && ' (' + s.count + ')'}</h2>
          <button disabled={s.busy} aria-label="關閉" onClick={close}><Icon name="close" /></button>
        </div>
        <div className="sh-body">
          {panel === 'item' && <>
            <img className="sh-item-photo" src={imagePath(s.shop,s.selected.id)} alt={s.selected.name} />
            <ProductDetail item={s.selected} s={s} />
          </>}
          {panel === 'search' && <>
            <Search s={s} />
            <h3>依分類瀏覽</h3>
            <div className="sh-options">{s.groups.map(group => <button key={group} onClick={() => s.browse(group)}>{group}</button>)}</div>
          </>}
          {panel === 'saved' && (s.saved.length > 0 ?
            <div className="sh-grid">{s.items.filter(p => s.saved.includes(p.id)).map(p => <Card key={p.id} item={p} s={s} />)}</div>
            : <div className="sh-empty"><Icon name="heart" size={42} /><h3>還沒有收藏的商品</h3><p>點商品上的愛心，就能在這裡再找到它。</p>
              <button className="sh-primary" onClick={() => s.browse()}>逛逛全部商品</button></div>)}
          {panel === 'bag' && <Bag s={s} />}
          {panel === 'checkout' && <Checkout s={s} />}
          {panel === 'review' && <Summary s={s} />}
          {panel === 'receipt' && s.order && <Summary s={s} order={s.order} />}
          {panel === 'orders' && <Orders s={s} />}
          {panel === 'cancel' && <div className="sh-empty">
            <h3>確認取消 {s.order?.id}？</h3><p>取消後，商品數量會加回庫存。</p>
            <button className="sh-primary" onClick={s.cancel}>確認取消</button>
            <button className="sh-text" onClick={() => setPanel('receipt')}>保留訂單</button>
          </div>}
          {panel === 'reset' && <div className="sh-empty">
            <h3>重新開始本次購物？</h3><p>此店的購物車、收藏與示範訂單將全部清除。</p>
            <button className="sh-primary" onClick={reset}>確認重設</button>
            <button className="sh-text" onClick={close}>繼續本次體驗</button>
          </div>}
        </div>
      </div>
    </dialog>
  )
}

function ShopPage({ shop, reset }: { shop: Shop; reset: () => void }) {
  const { state } = useLocation()
  const s = useShop(shop)
  const Campaign = campaigns[shop]
  const back = <Link to={{ pathname: '/', search: state?.portalSearch || '?type=shop' }} state={{ focusDemo: 'shop-' + shop }}>← 返回展示中心</Link>
  return (
    <div id="shop-top" className={'sh sh-theme-' + shop}>
      <div className="demo-strip">{back}<span>購物展示版・不會實際扣款</span>
        <button onClick={() => s.setPanel('reset')}>重設體驗</button>
      </div>
      <Masthead s={s} />
      <main>
        <Campaign s={s} />
        <div className="sh-announcement"><span>輸入 <b>DEMO10</b> 享全單九折</span><span>滿 NT$2,000 宅配免運</span></div>
        <Catalog s={s} />
      </main>
      <footer>
        <strong>{stores[shop].name}</strong>
        <p>展示商品與訂單皆為虛構，離開後不保留資料。</p>
        {back}<button onClick={() => scrollTo('shop-top')}>回頁首 ↑</button>
      </footer>
      {s.panel && <Panel s={s} reset={reset} />}
    </div>
  )
}

export function Store({ shop }: { shop: Shop }) {
  const [session, setSession] = useState(0)
  return <ShopPage key={shop + session} shop={shop} reset={() => setSession(i => i + 1)} />
}
