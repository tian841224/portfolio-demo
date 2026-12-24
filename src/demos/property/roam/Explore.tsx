import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { ArrowRight, Check, ChevronDown, Clock3, Heart, MapPin, Scan, SlidersHorizontal } from 'lucide-react'
import MapView, { initial, visible, type Region } from './MapView'
import { Dialog, month, Photo, when } from './Property'
import { amenities, destinations, fits, stops, type Stop, type Trip } from './routes'
import {
  clock,
  amounts,
  clear,
  firstPayments,
  localDay,
  moveIn,
  orderBy,
  partOf,
  terms,
  times,
  type Catalog,
  type Limits,
} from './rental'

type FilterProps = { f: Limits; apply: (f: Limits) => void; close: () => void; count: (f: Limits) => number }
function FilterPanel({ f, apply, close, count }: FilterProps) {
  const [draft, set] = useState(f)
  return (
    <Dialog title="更多條件" close={close}>
      <div className="ro-filter">
        <label>
          每月總支出
          <select value={draft.budget} onChange={(e) => set({ ...draft, budget: +e.target.value })}>
            {amounts.map((n) => (
              <option key={n} value={n}>
                {n ? month(n) + ' 以內' : '不限'}
              </option>
            ))}
          </select>
        </label>
        <label>
          搬入首付上限
          <select value={draft.upfront} onChange={(e) => set({ ...draft, upfront: +e.target.value })}>
            {firstPayments.map((n) => (
              <option key={n} value={n}>
                {n ? month(n) : '不限'}
              </option>
            ))}
          </select>
        </label>
        <label>
          入住期限
          <select value={draft.within} onChange={(e) => set({ ...draft, within: +e.target.value })}>
            {moveIn.map((n) => (
              <option key={n} value={n}>
                {n ? n + ' 天內' : '不限'}
              </option>
            ))}
          </select>
        </label>
        <h3>房屋與生活機能</h3>
        <div>
          {amenities.map((item) => {
            const selected = draft.needs.includes(item)
            return (
              <button
                key={item}
                aria-pressed={selected}
                onClick={() =>
                  set({
                    ...draft,
                    needs: selected ? draft.needs.filter((n) => n !== item) : [...draft.needs, item],
                  })
                }
              >
                {selected && <Check size={15} />}
                {item}
              </button>
            )
          })}
        </div>
        <label>
          <input
            type="checkbox"
            checked={draft.direct}
            onChange={(e) => set({ ...draft, direct: e.target.checked })}
          />
          只看免轉乘路線
        </label>
        <p>
          每月總支出含管理費和交通費，設定用電量後加計水電網路。搬入首付含首月房租、管理費、押金和仲介費。
        </p>
        <footer>
          <button onClick={() => set(clear)}>重設全部條件</button>
          <button className="ro-dark" onClick={() => apply(draft)}>
            查看 {count(draft)} 間
          </button>
        </footer>
      </div>
    </Dialog>
  )
}

export function ordered(trips: Trip[], c: Catalog) {
  const items = [...trips]
  if (c.sort === orderBy[1]) items.sort((a, b) => a.duration - b.duration)
  if (c.sort === orderBy[2]) items.sort((a, b) => a.home.rent - b.home.rent)
  if (c.sort === orderBy[3]) items.sort((a, b) => a.total - b.total)
  if (c.sort === orderBy[4])
    items.sort((a, b) => terms(a.home, c.origin).upfront - terms(b.home, c.origin).upfront)
  if (c.sort === orderBy[5])
    items.sort((a, b) => terms(a.home, c.origin).available.localeCompare(terms(b.home, c.origin).available))
  return items
}

type Pan = { view: Region; near: boolean; label: string; scroll: number }
export const base: Pan = { view: initial, near: false, label: '月租', scroll: 0 }
type Items = {
  c: Catalog
  trips: Trip[]
  save: (state: Catalog) => void
  toggle: (id: number) => void
  show: (id: number) => void
}
type SearchProps = Items & { pan: RefObject<Pan> }

function Sort({ sort, change }: { sort: string; change: (name: string) => void }) {
  return (
    <label className="ro-sort">
      {sort}
      <ChevronDown size={14} />
      <select aria-label="房源排序" value={sort} onChange={(e) => change(e.target.value)}>
        {orderBy.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
    </label>
  )
}
function Estimate({ trip: t }: { trip: Trip }) {
  const parts = [
    { kind: '步行', mins: t.walk },
    ...t.rides.map((r) => ({ kind: r.rail ? '捷運' : '公車', mins: r.duration + r.wait })),
    { kind: '步行', mins: t.exit },
  ]
  return (
    <div className="ro-estimate">
      <strong>{t.leave}</strong>
      <div>
        {parts.map((p, i) => (
          <span key={i} data-kind={p.kind} style={{ flex: p.mins }}>
            {p.kind} {p.mins} 分
          </span>
        ))}
      </div>
      <strong>{clock(t.arrival)}</strong>
    </div>
  )
}
function Row({
  trip,
  liked,
  picked,
  toggle,
  show,
  choose,
  offline = false,
}: {
  trip: Trip
  liked: boolean
  picked?: boolean
  toggle: () => void
  show: () => void
  choose?: () => void
  offline?: boolean
}) {
  const h = trip.home
  return (
    <article data-home={h.id} className={picked ? 'ro-picked' : ''} data-offline={offline}>
      <button className="ro-choose" aria-pressed={picked} onClick={choose ?? show}>
        <Photo home={h} />
        <span className="ro-copy">
          <strong>{h.name}</strong>
          <span>
            {h.area}・{h.rooms}・{h.size} 坪
          </span>
          <b>
            <Clock3 size={15} />
            {trip.duration} 分 <span>{when(trip)}</span>
          </b>
          <em>
            {offline ? '已下架' : month(h.rent)} {!offline && <small>/ 月</small>}
          </em>
        </span>
      </button>
      <button
        aria-label={(liked ? '取消收藏' : '收藏') + h.name}
        aria-pressed={liked}
        className="ro-heart"
        onClick={toggle}
      >
        <Heart size={19} fill={liked ? 'currentColor' : 'none'} />
      </button>
      {picked && <Estimate trip={trip} />}
      <button className="ro-more" aria-label={'詳情，' + h.name} onClick={show}>
        詳情
        <ArrowRight size={15} />
      </button>
    </article>
  )
}
export function Saved({ c, trips, save, toggle, show, browse }: Items & { browse: () => void }) {
  return (
    <main className="ro-page ro-saved">
      <div className="ro-title">
        <h1>收藏房源</h1>
        <Sort sort={c.sort} change={(sort) => save({ ...c, sort })} />
      </div>
      <p>以通勤到{stops[c.plan.dest][2]}試算。收藏兩間就可以比較每月支出和首付。</p>
      {!trips.length ? (
        <div className="ro-empty">
          <h3>還沒有收藏的房源</h3>
          <p>在房源上按愛心，把想看的房子留在這裡。</p>
          <button className="ro-dark" onClick={browse}>
            地圖找房
          </button>
        </div>
      ) : (
        <div className="ro-list">
          {ordered(trips, c).map((t) => (
            <Row
              key={t.home.id}
              trip={t}
              liked
              offline={c.offline.includes(t.home.id)}
              toggle={() => toggle(t.home.id)}
              show={() => show(t.home.id)}
            />
          ))}
        </div>
      )}
    </main>
  )
}
export function Explore({ c, trips, save, toggle, show, pan }: SearchProps) {
  const list = useRef<HTMLDivElement>(null)
  const [area, onArea] = useState(pan.current.view)
  const [near, locate] = useState(pan.current.near)
  const [label, display] = useState(pan.current.label)
  const [reset, refresh] = useState(0)
  const [filter, open] = useState(false)
  const f = c.limits
  const dest = c.plan.dest
  const all = trips.filter((t) => !c.offline.includes(t.home.id))
  function matches(limits: Limits) {
    return all.filter(
      (t) => fits(t, limits) && partOf(t, { ...c, limits }, localDay()) && (!near || visible(t.home, area)),
    )
  }
  const results = ordered(matches(f), c)
  const current = results.find((t) => t.home.id === c.active) ?? results[0]
  const num = f.needs.length + [f.direct, f.budget, f.upfront, f.within].filter(Boolean).length
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = pan.current.scroll
  }, [pan])
  useLayoutEffect(() => {
    pan.current = { ...pan.current, view: area, near, label }
  }, [pan, area, near, label])
  function update(next: Catalog) {
    save(next)
    if (list.current) list.current.scrollTop = 0
    if (!near) refresh((n) => n + 1)
  }
  function apply(limits: Limits) {
    update({ ...c, limits })
    open(false)
  }
  function choose(id: number) {
    save({ ...c, active: id })
    const container = list.current
    const row = container?.querySelector<HTMLElement>('[data-home="' + id + '"]')
    if (container && row) {
      const crop = row.getBoundingClientRect(),
        bounds = container.getBoundingClientRect()
      if (crop.top < bounds.top || crop.bottom > bounds.bottom) container.scrollTop += crop.top - bounds.top
    }
  }
  return (
    <main className="ro-explore">
      <div className="ro-filters">
        <div className="ro-options">
          <label>
            <MapPin size={18} />
            <span>通勤到</span>
            {stops[dest][2]}
            <ChevronDown size={15} />
            <select
              aria-label="通勤到"
              value={dest}
              onChange={(e) => update({ ...c, plan: { ...c.plan, dest: e.target.value as Stop } })}
            >
              {destinations.map((s) => (
                <option key={s} value={s}>
                  {stops[s][2]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <Clock3 size={17} />
            {f.minutes ? f.minutes + ' 分內' : '通勤時間'}
            <ChevronDown size={15} />
            <select
              aria-label="通勤時間"
              value={f.minutes}
              onChange={(e) => apply({ ...f, minutes: +e.target.value })}
            >
              {times.map((t) => (
                <option key={t} value={t}>
                  {t ? t + ' 分鐘內' : '不限時間'}
                </option>
              ))}
            </select>
          </label>
          <label>
            {f.rent ? month(f.rent) + ' 內' : '月租上限'}
            <ChevronDown size={15} />
            <select
              aria-label="月租上限"
              value={f.rent}
              onChange={(e) => apply({ ...f, rent: +e.target.value })}
            >
              {amounts.map((r) => (
                <option key={r} value={r}>
                  {r ? month(r) + ' 以下' : '不限月租'}
                </option>
              ))}
            </select>
          </label>
          <button
            aria-label={'更多條件' + (num ? ' ' + num : '')}
            aria-pressed={num > 0}
            onClick={() => open(true)}
          >
            <SlidersHorizontal size={18} />
            <span>更多條件</span>
            {num > 0 && num}
          </button>
        </div>
        <div className="ro-view-options">
          <button aria-pressed={near} onClick={() => locate(!near)}>
            <Scan size={16} />
            只看這區
          </button>
          <label>
            標示
            <select aria-label="地圖標示" value={label} onChange={(e) => display(e.target.value)}>
              {['月租', '月支出', '通勤'].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <MapView
        trips={results}
        current={current}
        area={area}
        onArea={onArea}
        destination={dest}
        reset={reset}
        onChoose={choose}
        minutes={f.minutes}
        label={label}
      />
      <section className="ro-results">
        <header>
          <h1 aria-live="polite">
            {near ? '區域內' : '青嶼市'} <span>{results.length} 間</span>
          </h1>
          <Sort sort={c.sort} change={(sort) => update({ ...c, sort })} />
        </header>
        {f.minutes > 0 && (
          <p className="ro-range">亮區為 {f.minutes} 分內可達的站點周邊，步行最多 10 分鐘。</p>
        )}
        <div
          className="ro-list"
          ref={list}
          onScroll={(e) => {
            pan.current.scroll = e.currentTarget.scrollTop
          }}
        >
          {!results.length && (
            <div className="ro-empty">
              <h3>沒有符合條件的房源</h3>
              <p>{near ? '試著移動地圖，或關閉「只看這區」。' : '試著延長通勤時間或放寬租金限制。'}</p>
              <button
                className="ro-dark"
                onClick={() => {
                  locate(false)
                  refresh((n) => n + 1)
                  apply(clear)
                }}
              >
                查看全部房源
              </button>
            </div>
          )}
          {results.map((t) => (
            <Row
              key={t.home.id}
              trip={t}
              liked={c.saved.includes(t.home.id)}
              picked={t.home.id === current?.home.id}
              choose={() => {
                choose(t.home.id)
                if (!near) refresh((n) => n + 1)
              }}
              toggle={() => toggle(t.home.id)}
              show={() => show(t.home.id)}
            />
          ))}
        </div>
      </section>
      {filter && (
        <FilterPanel f={f} apply={apply} close={() => open(false)} count={(p) => matches(p).length} />
      )}
    </main>
  )
}
