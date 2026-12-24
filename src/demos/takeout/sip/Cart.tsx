import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Clock3,
  FastForward,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  UsersRound,
} from 'lucide-react'
import { colleagues, cups, details, members, outstanding, subtotal, total, type Line } from './tea'
import {
  advance,
  byOwner,
  clock,
  closeGroup,
  draftError,
  lineName,
  locked,
  owns,
  photo,
  sold,
  staff,
  stores,
  upsert,
  type Shop,
} from './orders'

type CartProps = {
  shop: Shop
  set: (s: Shop) => void
  review: boolean
  go: (to: 'menu' | 'cart' | 'review') => void
  edit: (l: Line) => void
  drop: (l: Line) => void
  configure: () => void
  begin: () => void
  end: () => void
  submit: () => void
}

export function Identity({ shop, set }: { shop: Shop; set: (s: Shop) => void }) {
  const d = shop.draft
  if (!d.group) return null
  return (
    <label className="sip-as">
      模擬身分
      <select value={d.owner} onChange={(e) => set({ ...shop, draft: { ...d, owner: e.target.value } })}>
        {staff.map((m) => (
          <option value={m} key={m}>
            {m === '我' ? '我（主揪）' : m + '（團員）'}
          </option>
        ))}
      </select>
    </label>
  )
}

function Gathering({ shop, set, configure, end }: Pick<CartProps, 'shop' | 'set' | 'configure' | 'end'>) {
  const d = shop.draft,
    g = d.group!
  const host = d.owner === '我'
  const expired = shop.now >= g.deadline
  const open = !locked(shop)
  const guest = colleagues.find((c) => !d.lines.some((r) => r.owner === c.owner) && !sold(d.branch, c))
  const added = guest && upsert(shop, guest, undefined, guest.owner)
  return (
    <section className="sip-gathering">
      <header>
        <h2>{open ? '收單中' : expired ? '已到截止時間' : '已截止收單'}</h2>
        {host && (
          <button className="sip-plain" onClick={configure}>
            <Pencil size={14} />
            設定
          </button>
        )}
      </header>
      <Identity shop={shop} set={set} />
      <div className="sip-deadline">
        <span>
          模擬時間<b>{clock(shop.now)}</b>
        </span>
        <ArrowRight size={16} />
        <span>
          收單截止<b>{clock(g.deadline)}</b>
        </span>
      </div>
      {!host ? (
        <p className="sip-hint">團員可編輯自己的飲料，結單與付款由主揪處理。</p>
      ) : (
        <>
          {open && guest && added && added !== shop && (
            <button className="sip-secondary" onClick={() => set(added)}>
              <Plus size={16} />
              模擬{guest.owner}跟團
            </button>
          )}
          {open ? (
            <div className="sip-group-actions">
              <button onClick={() => set(closeGroup(shop, true))}>截止收單</button>
              <button onClick={() => set(advance(shop))}>
                <FastForward size={15} />
                快轉至截止
              </button>
            </div>
          ) : (
            <button className="sip-secondary" onClick={() => (expired ? configure() : set(closeGroup(shop, false)))}>
              {expired ? '延長收單時間' : '重新開放收單'}
            </button>
          )}
          <button className="sip-danger" onClick={end}>
            取消開團
          </button>
        </>
      )}
    </section>
  )
}

export function Cart(props: CartProps) {
  const { shop, set, review, go, edit, drop, configure, begin, submit } = props
  const d = shop.draft
  const people = members(d.lines)
  const host = d.owner === '我'
  const canEdit = !review && !locked(shop)
  const invalid = draftError(shop)
  const title = review ? (d.group ? '核對分帳' : '核對訂單') : (d.group?.name ?? '我的提袋')
  const tally = cups(d.lines)
  const amount = total(d.lines)
  const needClose = d.group && !locked(shop)
  return (
    <div className="sip-cart">
      <section className="sip-basket">
        <button className="sip-back" onClick={() => go(review ? 'cart' : 'menu')}>
          <ArrowLeft size={16} />
          {review ? (d.group ? '返回團單' : '返回修改') : '返回茶單'}
        </button>
        <header>
          <h1>{title}</h1>
          <span>
            {people.length} 人 · {tally} 杯
          </span>
        </header>
        {d.group && !review && (
          <div className="sip-current-member">
            <Identity shop={shop} set={set} />
          </div>
        )}
        {!d.lines.length && <p className="sip-empty">還沒選飲料，先從茶單挑一杯。</p>}
        {people.map((name) => {
          const items = byOwner(d.lines, name)
          return (
            <section className="sip-person" key={name}>
              {d.group && (
                <h2>
                  {name === '我' ? '我（主揪）' : name}{' '}
                  <span>
                    {cups(items)} 杯 · ${total(items)}
                  </span>
                </h2>
              )}
              {items.map((line) => (
                <div className="sip-row" key={line.id}>
                  <img src={photo(line)} alt="" />
                  <div>
                    <strong>{lineName(line)}</strong>
                    <small>{details(line)}</small>
                    {canEdit && owns(d, line) && (
                      <div className="sip-tools">
                        <button aria-label={'修改' + name + '的' + lineName(line)} onClick={() => edit(line)}>
                          <Pencil size={14} />
                          修改
                        </button>
                        <button aria-label={'刪除' + name + '的' + lineName(line)} onClick={() => drop(line)}>
                          <Trash2 size={14} />
                          刪除
                        </button>
                      </div>
                    )}
                  </div>
                  <b>${subtotal(line)}</b>
                </div>
              ))}
            </section>
          )
        })}
        {canEdit && (
          <button className="sip-plain" onClick={() => go('menu')}>
            <Plus size={15} />
            {tally ? '再選一杯' : '前往茶單'}
          </button>
        )}
      </section>
      <aside>
        {!review &&
          (d.group ? (
            <Gathering {...props} />
          ) : (
            <button className="sip-group-link" onClick={begin}>
              <UsersRound size={20} />
              <span>
                揪同事一起點<small>保留已選的飲料，轉為團單</small>
              </span>
              <ChevronRight size={17} />
            </button>
          ))}
        <section className="sip-bill">
          <h2>門市自取</h2>
          <div className="sip-address">
            <MapPin size={17} />
            <div>
              <b>{stores[d.branch].name}</b>
              <small>{stores[d.branch].address}</small>
            </div>
          </div>
          <div className="sip-address">
            <Clock3 size={17} />
            今天 {clock(d.pickup)}
            {!review && host && <button onClick={configure}>修改</button>}
          </div>
          <div className="sip-total">
            <span>合計 {tally} 杯</span>
            <b>NT${amount}</b>
          </div>
          {d.group && host && (
            <div className="sip-owing">
              需向同事收取 <strong>${outstanding(d.lines, [])}</strong>
            </div>
          )}
          {invalid && tally > 0 && (
            <p className="sip-alert" role="alert">
              {invalid}
            </p>
          )}
          {host ? (
            <button
              className="sip-primary"
              disabled={!!invalid}
              onClick={() => {
                if (review) submit()
                else {
                  if (needClose) set(closeGroup(shop, true))
                  go('review')
                }
              }}
            >
              {review ? '送出模擬訂單　$' + amount : needClose ? '截止並核對分帳' : d.group ? '核對分帳' : '核對訂單'}
              <ArrowRight size={17} />
            </button>
          ) : (
            <button className="sip-primary" onClick={() => set({ ...shop, draft: { ...d, owner: '我' } })}>
              切回主揪 <ArrowRight size={17} />
            </button>
          )}
          {review && <p className="sip-hint">取餐時付款。送出後門市接單前可取消。僅供示範，不會通知店家或扣款。</p>}
        </section>
      </aside>
    </div>
  )
}
