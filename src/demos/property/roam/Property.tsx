import { useEffect, useRef, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BusFront,
  Check,
  ChevronDown,
  Footprints,
  Heart,
  TrainFront,
  X,
} from 'lucide-react'
import { cash, destinations, stops, type Trip, type Home, type Stop } from './routes'
import {
  arrivalTimes,
  clock,
  daysAtWork,
  usage,
  localDay,
  stamp,
  terms,
  type Catalog,
  type Plan,
} from './rental'

export const month = (n: number) => '$' + cash(n)
export const when = (trip: Trip) =>
  trip.rides.length > 1
    ? '轉乘 1 次'
    : trip.rides.length
      ? trip.rides[0].rail
        ? '捷運直達'
        : '公車直達'
      : '步行'
export function Photo({ home }: { home: Home }) {
  return (
    <div
      role="img"
      aria-label={home.name + '室內示意'}
      className={'ro-photo' + (home.id >= 4 ? ' ro-east' : '')}
      style={{
        backgroundPosition: (home.id % 2 ? '99.6%' : '0.4%') + ' ' + (home.id % 4 >= 2 ? '99.6%' : '0.4%'),
      }}
    />
  )
}
export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const el = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = el.current!
    if (node.showModal) node.showModal()
    else node.setAttribute('open', '')
    return () => node.close?.()
  }, [])
  return (
    <dialog
      ref={el}
      aria-label={title}
      className="ro-dialog"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <button aria-label="關閉" onClick={close}>
            <X size={22} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
export function Back({ action, children }: { action: () => void; children: ReactNode }) {
  return (
    <button className="ro-back" onClick={action}>
      <ArrowLeft size={17} />
      {children}
    </button>
  )
}
export function Work({ plan, update }: { plan: Plan; update: (p: Plan) => void }) {
  return (
    <section className="ro-work" aria-label="通勤設定">
      <label>
        通勤到
        <select
          aria-label="通勤到"
          value={plan.dest}
          onChange={(e) => update({ ...plan, dest: e.target.value as Stop })}
        >
          {destinations.map((d) => (
            <option value={d} key={d}>
              {stops[d][2]}
            </option>
          ))}
        </select>
      </label>
      <label>
        抵達時間
        <select
          aria-label="抵達時間"
          value={plan.arrival}
          onChange={(e) => update({ ...plan, arrival: +e.target.value })}
        >
          {arrivalTimes.map((t) => (
            <option key={t} value={t}>
              {clock(t)}
            </option>
          ))}
        </select>
      </label>
      <label>
        每月通勤
        <select
          aria-label="每月通勤"
          value={plan.workdays}
          onChange={(e) => update({ ...plan, workdays: +e.target.value })}
        >
          {daysAtWork.map((d) => (
            <option key={d} value={d}>
              {d} 天
            </option>
          ))}
        </select>
      </label>
      <label>
        每月用電
        <select
          aria-label="每月用電"
          value={plan.kwh}
          onChange={(e) => update({ ...plan, kwh: +e.target.value })}
        >
          {usage.map((n) => (
            <option key={n} value={n}>
              {n ? n + ' 度' : '未計'}
            </option>
          ))}
        </select>
      </label>
    </section>
  )
}
export function Price({ rows }: { rows: [string, number][] }) {
  return (
    <dl>
      {rows.map(([title, n], i) => (
        <div key={title}>
          <dt>{title}</dt>
          <dd>
            {i === rows.length - 1 && 'NT'}
            {month(n)}
          </dd>
        </div>
      ))}
    </dl>
  )
}
type ListingProps = {
  c: Catalog
  trip: Trip
  returnTo: string
  onBack: () => void
  update: (p: Plan) => void
  toggle: () => void
  reserve: () => void
  visited: boolean
  note: (s: string) => void
  simulate: () => void
}
export function Listing({
  c,
  trip: t,
  returnTo,
  onBack,
  update,
  toggle,
  reserve,
  visited,
  note,
  simulate,
}: ListingProps) {
  const h = t.home
  const saved = c.saved.includes(h.id)
  const { available, months, deposit, fee, upfront } = terms(h, c.origin)
  const offline = c.offline.includes(h.id)
  return (
    <main className="ro-page ro-house">
      <Back action={onBack}>{returnTo}</Back>
      <div className="ro-sections">
        <section className="ro-describe">
          <Photo home={h} />
          <div className="ro-title">
            <h1>{h.name}</h1>
            <button aria-pressed={saved} onClick={toggle}>
              <Heart fill={saved ? 'currentColor' : 'none'} size={19} />
              {saved ? '已收藏' : '收藏'}
            </button>
          </div>
          <p>
            {h.area}・{h.address}　{h.rooms}　{h.size} 坪　{h.floor} 樓
          </p>
          <div className="ro-needs">
            {h.amenities.map((item) => (
              <span key={item}>
                <Check size={15} />
                {item}
              </span>
            ))}
          </div>
          <p>{h.note}</p>
          <label className="ro-notes">
            我的看屋筆記
            <textarea
              maxLength={250}
              placeholder="想現場確認什麼？例如隔音、電費和垃圾清運。"
              value={c.notes[h.id] ?? ''}
              onChange={(e) => note(e.target.value)}
            />
          </label>
          <small>只存在本分頁，請勿輸入個人資料。</small>
          <button className="ro-demo-action" onClick={simulate}>
            模擬房東{offline ? '重新刊登' : '下架'}
          </button>
        </section>
        <aside className="ro-route">
          <div className="ro-rent">
            <h2>
              {month(h.rent)}
              <small> / 月</small>
            </h2>
            <span>
              {offline ? '房源已下架' : available <= localDay() ? '可立即入住' : stamp(available) + ' 起入住'}
            </span>
          </div>
          {offline ? (
            <p role="alert">這間房目前不開放約看。</p>
          ) : (
            <button className="ro-accent" onClick={reserve}>
              {visited ? '查看預約' : '預約看屋'}
              <ArrowRight size={18} />
            </button>
          )}
          <h3>
            通勤路線 <strong>{t.duration} 分</strong>
          </h3>
          <Work plan={c.plan} update={update} />
          <p>
            早上 {t.leave} 出門，{clock(t.arrival)} 抵達{stops[c.plan.dest][2]}。
          </p>
          <ol>
            <li>
              <Footprints size={18} />
              走到{stops[h.stop][2]}站 <span>{t.walk} 分</span>
            </li>
            {t.rides.map((r) => (
              <li key={r.start}>
                {r.rail ? <TrainFront size={18} /> : <BusFront size={18} />}
                <div>
                  {r.rail ? '捷運海灣線' : '公車 206'}
                  <small>
                    {stops[r.start][2]} → {stops[r.end][2]}
                    <br />
                    含候車 {r.wait} 分 · 搭乘 {r.stops.length - 1} 站
                  </small>
                </div>
                <span>{r.duration + r.wait} 分</span>
              </li>
            ))}
            <li>
              <Footprints size={18} />
              步行到目的地<span>{t.exit} 分</span>
            </li>
          </ol>
          <Price
            rows={[
              ['月租', h.rent],
              ['管理費', h.fees],
              ['交通費', t.commuteCost],
              ['水電網路', t.utilities],
              ['每月支出', t.total],
            ]}
          />
          <p>
            單程 {month(t.fare)}，每月 {t.workdays} 天來回試算。
            {t.workdays * t.fare * 2 > 1200
              ? '搭月票可省 ' + month(t.workdays * t.fare * 2 - 1200) + '，已套用。'
              : ''}
            {t.kwh
              ? '電費估每度 $4，水費和網路' + (t.services ? '合計 ' + month(t.services) : '含在租金內') + '。'
              : '尚未計入水電網路，可設定每月用電試算。'}
          </p>
          <h3>搬入當天</h3>
          <Price
            rows={[
              ['首月房租與管理費', h.rent + h.fees],
              ['押金 ' + months + ' 個月', deposit],
              ['仲介服務費', fee],
              ['搬入首付', upfront],
            ]}
          />
          <p>押金退租時依屋況結算，交通費另付。</p>
        </aside>
      </div>
    </main>
  )
}

type CompareProps = {
  c: Catalog
  ids: number[]
  saved: Trip[]
  choose: (id: number) => void
  swap: (pair: number[]) => void
  back: () => void
  update: (p: Plan) => void
}
export function Compare({ c, ids, saved, choose, swap, back, update }: CompareProps) {
  const pair = ids.map((id) => saved.find((t) => t.home.id === id)!)
  const [a, b] = pair
  const diff = (n: number, m: number) => (n === m ? '相同' : cash(Math.abs(n - m)))
  const rows: [string, (t: Trip) => string][] = [
    ['通勤', (t) => t.duration + ' 分・' + when(t)],
    ['出門', (t) => t.leave],
    ['房型', (t) => t.home.rooms + '・' + t.home.size + ' 坪'],
    [
      '入住',
      (t) => {
        const available = terms(t.home, c.origin).available
        return c.offline.includes(t.home.id)
          ? '已下架'
          : available <= localDay()
            ? '可立即入住'
            : stamp(available)
      },
    ],
    ['月租', (t) => month(t.home.rent)],
    ['管理費', (t) => month(t.home.fees)],
    ['交通費', (t) => month(t.commuteCost)],
    ['水電網路', (t) => (t.kwh ? month(t.utilities) : '未計')],
    ['每月支出', (t) => 'NT' + month(t.total)],
    ['押金', (t) => month(terms(t.home, c.origin).deposit)],
    ['仲介費', (t) => month(terms(t.home, c.origin).fee)],
    ['搬入首付', (t) => 'NT' + month(terms(t.home, c.origin).upfront)],
    ['機能', (t) => t.home.amenities.join('、')],
    ['筆記', (t) => c.notes[t.home.id] || '—'],
  ]
  return (
    <main className="ro-page ro-compare">
      <Back action={back}>返回收藏</Back>
      <div className="ro-title">
        <h1>比較收藏</h1>
        <Work plan={c.plan} update={update} />
      </div>
      <p aria-live="polite">
        前往{stops[c.plan.dest][2]}，兩間通勤時間
        {a.duration === b.duration ? '相同' : '相差 ' + diff(a.duration, b.duration) + ' 分鐘'}，每月支出
        {a.total === b.total ? '相同' : '相差 NT$' + diff(a.total, b.total)}。
      </p>
      <table>
        <thead>
          <tr>
            <th>房源</th>
            {pair.map(({ home }, i) => (
              <th key={i}>
                <Photo home={home} />
                <label>
                  {home.name}
                  <ChevronDown size={14} />
                  <select
                    aria-label={'比較房源 ' + (i + 1)}
                    value={home.id}
                    onChange={(e) => swap(ids.map((id, j) => (i === j ? Number(e.target.value) : id)))}
                  >
                    {saved.map(({ home: h }) => (
                      <option key={h.id} disabled={h.id === ids[1 - i]} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </label>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, get]) => (
            <tr key={label} className={label === '每月支出' || label === '搬入首付' ? 'ro-mark' : ''}>
              <th>{label}</th>
              {pair.map((t) => (
                <td key={t.home.id}>{get(t)}</td>
              ))}
            </tr>
          ))}
          <tr>
            <th>詳情</th>
            {ids.map((id) => (
              <td key={id}>
                <button className="ro-dark" onClick={() => choose(id)}>
                  查看房源
                </button>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </main>
  )
}
