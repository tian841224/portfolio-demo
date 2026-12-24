import { useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Boxes,
  Check,
  ChevronRight,
  Grid2X2,
  Rows3,
  ScanBarcode,
  Truck,
} from 'lucide-react'
import { barcode, line, money, type Product } from '../../../features/pos'
import { Modal, NoResults, Photo, SearchField, Stepper } from '../Common'
import { catalog, colors, finish, groups, request, sku, styles, variants, type Sku } from './inventory'
import type { Desk } from './RetailPage'

function Palette({ item }: { item: Product }) {
  return (
    <span className="ot-color">
      <i style={{ background: colors[item.photo] }} />
      {item.color}
    </span>
  )
}
export function Counter({ desk }: { desk: Desk }) {
  const { r, stock } = desk
  const [query, write] = useState('')
  const [category, choose] = useState('全部')
  const [cards, display] = useState(false)
  const [scanList, toggle] = useState(false)
  const key = query.trim().toUpperCase()
  const visible = styles
    .map((style) =>
      variants(style).filter(
        (item) =>
          (category === '全部' || item.category === category) &&
          ((item.name + item.category + item.color).includes(key) ||
            item.variants.some(([size], i) => barcode(item, i).includes(key) || size === key)),
      ),
    )
    .filter((list) => list.length)
  const search = (s: string) => {
    choose('全部')
    write(s)
  }
  const exact = sku(key)
  const unavailable = exact && !r.left(exact.item, exact.variant)
  const scan = () => {
    if (!exact || unavailable) return
    r.change(line(exact.item, 1, exact.variant))
    search('')
  }
  return (
    <section className="pos-main ot-counter">
      <div className="ot-lookup">
        <SearchField
          prefix={<ScanBarcode size={22} />}
          value={query}
          set={search}
          onEnter={scan}
          placeholder="搜尋款式、顏色或輸入條碼"
        />
        {exact ? (
          <button className="ot-blue" disabled={unavailable} onClick={scan}>
            {unavailable ? '缺貨' : '加入 ' + exact.size}
          </button>
        ) : (
          <button onClick={() => toggle(true)}>試掃條碼</button>
        )}
      </div>
      <div className="ot-tabs">
        <div>
          {groups.map((group) => (
            <button
              key={group}
              aria-pressed={category === group}
              onClick={() => {
                choose(group)
                write('')
              }}
            >
              {group}
            </button>
          ))}
        </div>
        <button aria-label="尺碼矩陣" aria-pressed={!cards} onClick={() => display(false)}>
          <Rows3 size={19} />
        </button>
        <button aria-label="圖格檢視" aria-pressed={cards} onClick={() => display(true)}>
          <Grid2X2 size={19} />
        </button>
      </div>
      <div className="ot-shelf" key={category + query + cards} data-grid={cards}>
        {visible.length > 0 ? (
          <div className="ot-label">
            <h1>款式與顏色</h1>
            <span>尺寸 · 可售件數</span>
            <span>單價</span>
          </div>
        ) : (
          <NoResults clear={() => search('')} />
        )}
        {visible.map((list) => (
          <article className="ot-style" key={list[0].name}>
            {list.map((item) => {
              const stockIndex = item.variants.findIndex((_, i) => r.left(item, i) > 0)
              const soldOut = stockIndex < 0
              return (
                <div className="ot-row" key={item.photo}>
                  <button
                    disabled={soldOut}
                    id={'ot-swatch-' + item.photo}
                    className="ot-style-name"
                    onClick={() => r.show({ name: 'options', item, variant: stockIndex })}
                  >
                    <Photo item={item} />
                    <span>
                      <strong>{item.name}</strong>
                      <Palette item={item} />
                    </span>
                  </button>
                  <div className="ot-sizes">
                    {item.variants.map(([size], i) => {
                      const count = r.left(item, i),
                        code = barcode(item, i)
                      return (
                        <button
                          key={size}
                          aria-describedby={'ot-swatch-' + item.photo}
                          aria-label={
                            size +
                            ' ' +
                            (count || '缺貨') +
                            '，' +
                            item.color +
                            '，' +
                            code +
                            (count ? '，加入訂單' : '，查看調貨')
                          }
                          data-low={count <= 2}
                          data-none={!count}
                          data-exact={code === key}
                          title={count ? '加入 ' + size + ' · ' + code : '缺貨，查看調貨'}
                          onClick={() => (count ? r.change(line(item, 1, i)) : desk.find(code))}
                        >
                          <span>{size}</span> <b>{count || '缺貨'}</b>
                        </button>
                      )
                    })}
                  </div>
                  <button
                    className="ot-cost"
                    aria-label={money(item.price) + '，查詢' + item.color + '庫存'}
                    aria-describedby={'ot-swatch-' + item.photo}
                    onClick={() => desk.find(barcode(item, Math.max(0, stockIndex)))}
                  >
                    {money(item.price)}
                    <ChevronRight size={14} />
                  </button>
                </div>
              )
            })}
          </article>
        ))}
      </div>
      {scanList && (
        <Modal title="試掃商品條碼" close={() => toggle(false)}>
          <p className="ot-desc">選取貨架上的標籤，核對顏色與尺寸後按下加入。</p>
          {['470032', '470013', '470022', '470061'].map((code) => {
            const s = sku(code)!
            return (
              <button
                className="ot-tag"
                key={code}
                onClick={() => {
                  search(code)
                  toggle(false)
                }}
              >
                <Photo item={s.item} />
                <span>
                  <b>{s.item.name}</b>
                  {s.item.color} · {s.size}
                </span>
                <code>{code}</code>
              </button>
            )
          })}
        </Modal>
      )}
      <div className="ot-foot">
        點選尺寸加一件，缺貨可查中山倉。
        <button onClick={() => desk.find('470013')}>
          查庫存與調貨 <ArrowRight size={15} />
        </button>
      </div>
    </section>
  )
}
function ProductSelect({
  selected,
  change,
  options = catalog,
  label,
  same,
}: {
  selected: string
  change: (val: string) => void
  options?: Sku[]
  label: string
  same?: (s: Sku) => boolean
}) {
  return (
    <label className="ot-field">
      {label}
      <select value={selected} onChange={(e) => change(e.target.value)}>
        {!options.length && <option value="">無可選商品</option>}
        {options.map((s) => (
          <option key={s.code} value={s.code}>
            {s.item.name} · {s.item.color} / {s.size}　{same?.(s) ? '同款免補差' : money(s.item.price)}
          </option>
        ))}
      </select>
    </label>
  )
}
export { ProductSelect }
export function Stock({ desk }: { desk: Desk }) {
  const { r, params, stock, transfer, rows } = desk
  const [amount, pick] = useState(1)
  const selected = sku(params.get('sku') || '') ?? sku('470013')!
  const { code, item, variant } = selected
  const row = stock.index[code]
  const available = row.count - row.held
  const can = r.access.can('stock')
  const update = (code: string) => {
    pick(1)
    desk.find(code)
  }
  const current = stock.moves.filter((move) => move.item.id === code)
  const actions = useRef<HTMLDivElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const scroll = useRef<'log' | 'actions' | null>(null)
  useLayoutEffect(() => {
    const next = scroll.current
    if (next && window.matchMedia?.('(max-width: 800px)').matches) {
      const panel = (next === 'log' ? log : actions).current
      panel?.scrollIntoView?.({ block: next === 'log' ? 'nearest' : 'center' })
    }
    scroll.current = null
  }, [rows, code])
  const order = () => {
    scroll.current = 'log'
    transfer(request(stock, rows, code, amount, r.access.user))
    pick(1)
  }
  return (
    <main className="ot-work">
      <section className="ot-control">
        <div className="ot-subhead">
          <h1>庫存與調貨</h1>
          <button disabled={!can} onClick={() => desk.admin('stock')}>
            後台進出貨
            <ArrowRight size={15} />
          </button>
        </div>
        <ProductSelect selected={code} change={update} label="查詢商品規格" />
        <div className="ot-card">
          <Photo item={item} />
          <div>
            <h2>{item.name}</h2>
            <Palette item={item} />
            <small>商品條碼 {code}</small>
          </div>
        </div>
        <div className="ot-matrix">
          <div>
            <span>尺寸</span>
            <span>現貨</span>
            <span>預留</span>
            <span>可售</span>
            <span>中山倉</span>
          </div>
          {item.variants.map(([size], i) => {
            const s = stock.index[barcode(item, i)]
            return (
              <button key={size} aria-pressed={i === variant} onClick={() => update(s.code)}>
                <b>{size}</b>
                <span>{s.count}</span>
                <span>{s.held}</span>
                <b>{s.count - s.held}</b>
                <span>{s.warehouse}</span>
              </button>
            )
          })}
        </div>
        <div className="ot-stock-actions" ref={actions}>
          <h2>
            {item.color} ／ {selected.size}　{available ? '可售 ' + available + ' 件' : '門市缺貨'}
          </h2>
          {row.transit > 0 && <p role="status">調貨中 {row.transit} 件，請於到店後點收。</p>}
          {can ? (
            <div>
              <Stepper
                name="調貨數量"
                qty={Math.min(amount, row.warehouse)}
                min={1}
                max={row.warehouse}
                onChange={pick}
              />
              <button className="ot-border" disabled={!row.warehouse} onClick={order}>
                <Truck size={17} />
                {row.warehouse ? '申請調貨' : '倉庫無貨'}
              </button>
            </div>
          ) : (
            <p>調貨需有庫存權限，請找領班協助。</p>
          )}
          <button
            className="pos-primary"
            disabled={!available}
            onClick={() => {
              r.change(line(item, 1, variant))
              desk.sell()
            }}
          >
            加入銷售單
            <ArrowRight size={17} />
          </button>
        </div>
      </section>
      <section className="ot-records" ref={log}>
        <h2>
          <Truck size={20} />
          中山倉調貨單
        </h2>
        {!rows.length && <p>尚無調貨單。送出申請後，門市點收才會加入現貨。</p>}
        {rows.map((req) => {
          const product = sku(req.code)!
          return (
            <article key={req.id}>
              <div>
                <button
                  className="ot-link"
                  onClick={() => {
                    scroll.current = 'actions'
                    update(req.code)
                  }}
                >
                  {product.item.name} · {product.item.color} / {product.size}　× {req.qty}
                </button>
                <b>{req.state}</b>
              </div>
              <small>
                #{req.id}　{req.at}　{req.by}
              </small>
              {req.state === '調貨中' && can ? (
                <div className="ot-buttons">
                  <button onClick={() => transfer(finish(rows, req.id, '已撤回', r.access.user))}>
                    撤回調貨
                  </button>
                  <button
                    className="ot-blue"
                    onClick={() => {
                      scroll.current = 'actions'
                      transfer(finish(rows, req.id, '已點收', r.access.user))
                      update(req.code)
                    }}
                  >
                    <Check size={15} />
                    確認到店點收
                  </button>
                </div>
              ) : (
                req.closed && (
                  <small>
                    {req.state}　{req.closed}　{req.clerk}
                  </small>
                )
              )}
            </article>
          )
        })}
        <h2>
          <Boxes size={20} />
          此規格進出紀錄
        </h2>
        {current.map((m, i) => (
          <article key={i}>
            <div>
              <strong>
                {m.kind}　{m.note}
              </strong>
              <b>
                {m.kind === '進貨' ? '+' : '−'}
                {m.qty}
              </b>
            </div>
            <small>{m.time}</small>
          </article>
        ))}
        <article>
          <div>
            開店現貨<b>{selected.stock.stock}</b>
          </div>
        </article>
      </section>
    </main>
  )
}
