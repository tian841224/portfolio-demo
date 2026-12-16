import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { scrollTo } from '../shared.tsx'
import { stores, type Shop } from './catalog.tsx'
import { useShop, type ShopProps } from './useShop.ts'
import { Icon, Saved, Search } from './Controls.tsx'
import { Bag, Checkout, Orders, Summary } from './Checkout.tsx'
import './shop.css'
import './purchase.css'
import { Grid, Device } from './Grid.tsx'
import { Shift, Garment } from './Shift.tsx'
import { Eclat, Jewel } from './Eclat.tsx'
import { Hiyori, ObjectPage } from './Hiyori.tsx'
import { Rove, Gear } from './Rove.tsx'
import { Mori, Friday, Serie } from './Womenswear.tsx'
import { WomensDetail } from './WomensDetail.tsx'
import './women.css'

const shopPages = {
  mori: Mori,
  friday: Friday,
  serie: Serie,
  grid: Grid,
  shift: Shift,
  eclat: Eclat,
  hiyori: Hiyori,
  rove: Rove,
}
const details = {
  mori: WomensDetail,
  friday: WomensDetail,
  serie: WomensDetail,
  grid: Device,
  shift: Garment,
  eclat: Jewel,
  hiyori: ObjectPage,
  rove: Gear,
}

const storyLinks: Record<Exclude<Shop, 'grid'>, string> = {
  mori: '版型與洗滌',
  friday: '街頭實穿',
  serie: '剪裁筆記',
  hiyori: '日用手記',
  eclat: '佩戴與收藏',
  shift: '街拍與試穿',
  rove: '裝箱指南',
}

const headings = {
  item: '商品詳情',
  saved: '收藏清單',
  bag: '購物車',
  checkout: '配送與付款',
  review: '核對訂單',
  receipt: '訂單明細',
  orders: '我的訂單',
  cancel: '取消訂單',
  reset: '重新體驗',
  search: '搜尋商品',
}
function Panel({ s, reset }: ShopProps & { reset: () => void }) {
  const { state } = useLocation()
  const modal = useRef<HTMLDialogElement>(null)
  const { panel, setPanel } = s
  const Detail = details[s.shop]
  const detailKey = s.shop === 'rove' ? s.shop : s.selected.id
  const back =
    panel === 'checkout' && !s.direct ? 'bag' : panel === 'review' ? 'checkout' : panel === 'cancel' ? 'receipt' : null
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
  }, [panel, detailKey])

  if (!panel) return null
  const close = () => {
    if (!s.busy) setPanel(null)
  }
  return (
    <dialog
      ref={modal}
      className={
        'sh-panel sh-' + panel + (['bag', 'checkout', 'review', 'receipt'].includes(panel) ? ' sh-order-flow' : '')
      }
      aria-labelledby="shop-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="sh-surface">
        <div className="sh-panel-head">
          {back && (
            <button disabled={s.busy} aria-label={'返回' + headings[back]} onClick={() => setPanel(back)}>
              <Icon name="back" />
            </button>
          )}
          <h2 id="shop-title" tabIndex={-1}>
            {panel === 'item' ? stores[s.shop].mark : headings[panel]}
            {panel === 'bag' && ' (' + s.count + ')'}
          </h2>
          {panel === 'item' && (
            <>
              <button className="sh-browse" onClick={close}>
                返回商品列表
              </button>
              {s.shop !== 'grid' && (
                <button
                  className="sh-jump"
                  onClick={() => modal.current?.querySelector('article')?.scrollIntoView({ block: 'start' })}
                >
                  {storyLinks[s.shop]} ↓
                </button>
              )}
            </>
          )}
          <Link
            className="sh-exit"
            to={{ pathname: '/', search: state?.portalSearch || '?type=shop' }}
            state={{ focusDemo: 'shop-' + s.shop }}
          >
            ← 返回展示中心
          </Link>
          <button disabled={s.busy} aria-label="關閉" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="sh-body">
          {panel === 'item' && <Detail key={detailKey} s={s} item={s.selected} />}
          {panel === 'search' && (
            <>
              <Search s={s} />
              <h3>依分類瀏覽</h3>
              <div className="sh-options">
                {s.groups.map((group) => (
                  <button key={group} onClick={() => s.browse(group)}>
                    {group}
                  </button>
                ))}
              </div>
            </>
          )}
          {panel === 'saved' &&
            (s.saved.length > 0 ? (
              <Saved s={s} />
            ) : (
              <div className="sh-empty">
                <Icon name="heart" size={42} />
                <h3>還沒有收藏的商品</h3>
                <p>點商品上的愛心，就能在這裡再找到它。</p>
                <button className="sh-primary" onClick={() => s.browse()}>
                  逛逛全部商品
                </button>
              </div>
            ))}
          {panel === 'bag' && <Bag s={s} />}
          {panel === 'checkout' && <Checkout s={s} />}
          {panel === 'review' && <Summary s={s} />}
          {panel === 'receipt' && s.order && <Summary s={s} order={s.order} />}
          {panel === 'orders' && <Orders s={s} />}
          {panel === 'cancel' && (
            <div className="sh-empty">
              <h3>確認取消 {s.order?.id}？</h3>
              <p>取消後，商品數量會加回庫存。</p>
              <button className="sh-primary" onClick={s.cancel}>
                確認取消
              </button>
              <button className="sh-text" onClick={() => setPanel('receipt')}>
                保留訂單
              </button>
            </div>
          )}
          {panel === 'reset' && (
            <div className="sh-empty">
              <h3>重新開始本次購物？</h3>
              <p>此店的購物車、收藏與示範訂單將全部清除。</p>
              <button className="sh-primary" onClick={reset}>
                確認重設
              </button>
              <button className="sh-text" onClick={close}>
                繼續本次體驗
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}

function ShopPage({ shop, reset }: { shop: Shop; reset: () => void }) {
  const { state } = useLocation()
  const s = useShop(shop)
  const Page = shopPages[shop]
  const back = (
    <Link to={{ pathname: '/', search: state?.portalSearch || '?type=shop' }} state={{ focusDemo: 'shop-' + shop }}>
      返回展示中心
    </Link>
  )
  return (
    <div id="shop-top" className={'sh sh-theme-' + shop}>
      <Page s={s} />
      <footer>
        <strong>{stores[shop].name}</strong>
        <p>展示商店，商品及交易皆為虛構。離開後清除資料。</p>
        <button onClick={() => s.setPanel('reset')}>重設體驗</button>
        {back}
        <button onClick={() => scrollTo('shop-top')}>回頁首 ↑</button>
      </footer>
      {s.panel && <Panel s={s} reset={reset} />}
    </div>
  )
}

export function Store({ shop }: { shop: Shop }) {
  const [session, setSession] = useState(0)
  return <ShopPage key={shop + session} shop={shop} reset={() => setSession((i) => i + 1)} />
}
