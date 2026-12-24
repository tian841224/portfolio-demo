import { useState } from 'react'
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  KeyRound,
  MoveRight,
  PackageCheck,
  Plus,
  Search,
  Snowflake,
  UserRoundPlus,
} from 'lucide-react'
import { couriers, expiredReasons, grantHours, homes, parcelCode, receipt, services, stamp, type Parcel } from './model'
import {
  activeShare,
  byPriority,
  carrier,
  deadline,
  dueLabel,
  emptyCells,
  friendName,
  handoffIssue,
  mayRemind,
  owner,
  parcelStatus,
  pending,
  pickupName,
  searchParcels,
  shareStatus,
  stock,
  urgent,
  type PickFilter,
} from './parcels'
import { Choices, Select, Trail, choices, numberParam, type Controls } from './shared'
import { Cabinet, Shelf } from './Locker'

const service = (p: Parcel) => services[p.type]
const detail = (p: Parcel) => service(p).name + ' · ' + carrier(p)
const location = (p: Parcel) => service(p).zone + ' ' + p.cell
const identity = (p: Parcel) => owner(p).key + ' ' + owner(p).name
type ParcelProps = Controls & { p: Parcel }

export function ParcelSpot(c: ParcelProps) {
  const { s, p, open } = c
  const share = activeShare(s, p)
  return (
    <article className="ct-spot" data-cold={p.type === 1}>
      <div className="ct-location">
        <div>
          <span className="ct-mark">
            {p.type === 1 ? <Snowflake size={16} /> : <Clock3 size={16} />}
            {service(p).name} · {dueLabel(s, p)}
          </span>
          <h2>
            {service(p).zone} <b>{p.cell}</b>
          </h2>
          <p>
            {carrier(p)} <span>{parcelCode(p.id)}</span>
          </p>
        </div>
        <Cabinet kind={p.type} selected={p.cell} />
      </div>
      <div className="ct-permit">
        <p>
          {share ? (
            <>
              <b>{friendName(p, share.to)} 代領</b> · {stamp(share.until)} 到期
            </>
          ) : urgent(s, p) ? (
            '本人領取 · 請盡快到管理室'
          ) : (
            <>本人領取 · {stamp(deadline(p))} 前</>
          )}
        </p>
        <div className="ct-pair">
          <button className="ct-btn ct-dark" onClick={() => open('parcel', p.id)}>
            <KeyRound size={17} />
            出示領件碼
          </button>
          <button className="ct-btn" onClick={() => open(share ? 'revoke' : 'delegate', p.id)}>
            {!share && <UserRoundPlus size={17} />}
            {share ? '撤回代領' : '請人代領'}
          </button>
        </div>
      </div>
    </article>
  )
}

export function ParcelRow({ p, s, desk, open }: ParcelProps) {
  const grant = activeShare(s, p)
  return (
    <button className="ct-package" onClick={() => open(desk ? 'door' : 'parcel', p.id)}>
      <span className="ct-label" data-type={p.type}>
        <small>{service(p).name}</small>
        <b>{p.cell}</b>
      </span>
      <span className="ct-owner">
        <b>{desk ? identity(p) : carrier(p)}</b>
        <small>
          {parcelCode(p.id)} · {desk ? carrier(p) : stamp(p.at) + ' 到件'}
        </small>
      </span>
      <span className="ct-by">
        <b data-late={urgent(s, p)}>{dueLabel(s, p)}</b>
        <small>
          {p.closed
            ? ''
            : grant
              ? '已授權 ' + friendName(p, grant.to)
              : p.reminded !== undefined
                ? stamp(p.reminded) + ' 已提醒'
                : '本人領取'}
        </small>
      </span>
      <ChevronRight size={18} />
    </button>
  )
}

export function MyParcels(c: Controls) {
  const mine = pending(c.s, c.unit).sort(byPriority)
  const done = c.s.parcels.filter((p) => p.unit === c.unit && p.closed).sort((a, b) => b.closed!.at - a.closed!.at)
  return (
    <div className="ct-narrow">
      <div className="ct-heading">
        <h1>我的包裹</h1>
        <span>
          {homes[c.unit].key} · {homes[c.unit].name}
        </span>
      </div>
      <h2 className="ct-sub">待領取 · {mine.length} 件</h2>
      {mine.length ? (
        mine.map((p) => <ParcelRow {...c} key={p.id} p={p} />)
      ) : (
        <p className="ct-empty">
          <PackageCheck size={19} />
          目前沒有待領件
        </p>
      )}
      <h2 className="ct-sub">歷史紀錄</h2>
      {done.length ? (
        done.map((p) => <ParcelRow {...c} key={p.id} p={p} />)
      ) : (
        <p className="ct-empty">簽收或退回後，這裡會保留交接紀錄。</p>
      )}
    </div>
  )
}
export function Counter(c: Controls) {
  const { s, open, set, query } = c
  const tabs: PickFilter[] = ['pending', 'urgent', 'closed', 'all']
  const active = tabs.find((k) => query.get('filter') === k) ?? 'pending'
  const [search, word] = useState('')
  const kind = numberParam(query, 'kind')
  const type = services[kind] ? kind : -1
  const rows = searchParcels(s, search, active, type)
  const lots = pending(s)
  const labels = ['待領 ' + lots.length, '逾時 ' + lots.filter((p) => urgent(s, p)).length, '已結束', '全部']
  return (
    <>
      <div className="ct-heading">
        <h1>包裹收發</h1>
        <button
          className="ct-btn ct-dark"
          onClick={() => open('receive', undefined, { shelf: type === -1 ? 0 : type })}
        >
          <Plus size={18} />
          登記收件
        </button>
      </div>
      <div className="ct-counter">
        <div>
          <label className="ct-search">
            <Search size={18} />
            <input
              type="search"
              placeholder="戶號、住戶、件號或櫃格"
              aria-label="搜尋包裹"
              value={search}
              onChange={(e) => word(e.target.value)}
            />
          </label>
          <div className="ct-filter">
            {tabs.map((t, i) => (
              <button aria-pressed={active === t} onClick={() => set({ filter: t })} key={t}>
                {labels[i]}
              </button>
            ))}
          </div>
          <div className="ct-counter-filters">
            <span>
              {type < 0 ? '全部保管區' : services[type].zone} · {rows.length} 件
            </span>
            <button
              onClick={() => {
                word('')
                set({ filter: 'pending', kind: undefined })
              }}
            >
              清除篩選
            </button>
          </div>
          {rows.length ? (
            rows.map((p) => <ParcelRow key={p.id} {...c} p={p} />)
          ) : (
            <p className="ct-empty">沒有符合條件的包裹。</p>
          )}
        </div>
        <aside>
          <div className="ct-sub">
            <h2>櫃格位置</h2>
            <span>點空格收件</span>
          </div>
          <div className="ct-filter">
            <button aria-pressed={type === -1} onClick={() => set({ kind: undefined })}>
              全部
            </button>
            {services.map((t, i) => (
              <button key={i} aria-pressed={type === i} onClick={() => set({ kind: i })}>
                {t.name}
              </button>
            ))}
          </div>
          {(type < 0 ? [1, 0, 2] : [type]).map((view) => (
            <Shelf
              key={view}
              s={s}
              kind={view}
              mode="browse"
              choose={(cell) => {
                const hit = stock(s, cell)
                if (hit) open('door', hit.id)
                else open('receive', undefined, { shelf: view, cell })
              }}
            />
          ))}
          <p className="ct-muted">冷藏滿 24 小時，常溫及大型滿 7 天即列為逾時，仍可核對後交付。</p>
        </aside>
      </div>
    </>
  )
}

export function Receive(c: Controls & { p?: Parcel }) {
  const { p, s, query, commit } = c
  const param = numberParam(query, 'shelf', 0)
  const [kind, select] = useState(p?.type ?? (services[param] ? param : 0))
  const [unit, choose] = useState(c.unit)
  const [courier, ship] = useState(0)
  const free = emptyCells(s, kind)
  const [requested, target] = useState(query.get('cell') ?? '')
  const cell = free.includes(requested) ? requested : free[0]
  return (
    <>
      {p ? (
        <div className="ct-line">
          <b>{identity(p)}</b>
          <span>{location(p)}</span>
        </div>
      ) : (
        <>
          <Select
            label="收件戶別"
            value={unit}
            options={choices(homes.map((h) => h.key + ' · ' + h.name))}
            onChange={choose}
          />
          <Choices
            label="保管類型"
            value={kind}
            options={choices(services.map((v) => v.name))}
            onChange={(next) => {
              select(next)
              target('')
              if (!couriers[courier].types.includes(next)) ship(0)
            }}
          />
          <Select
            label="配送單位"
            value={courier}
            options={couriers.map((v, id) => ({ id, label: v.name, disabled: !v.types.includes(kind) }))}
            onChange={ship}
          />
        </>
      )}
      <Shelf s={s} kind={kind} value={cell} mode="free" choose={target} />
      {!cell ? (
        <p className="ct-warning">{services[kind].zone}沒有空格，請先完成領件或移櫃。</p>
      ) : (
        !p && (
          <p className="ct-muted">
            {stamp(s.now)} 收件 · {stamp(s.now + services[kind].limit)} 起列為逾時
          </p>
        )
      )}
      <div className="ct-actions">
        <button
          disabled={!cell}
          className="ct-btn ct-dark"
          onClick={() =>
            p
              ? commit({ type: 'move', id: p.id, cell }, '已移至 ' + cell, { sheet: 'door', id: p.id })
              : commit(
                  { type: 'receive', unit, kind, courier, cell },
                  '已登記 ' + cell + ' 並通知 ' + homes[unit].name,
                  { sheet: 'door', id: s.parcels[0].id + 1, kind, filter: 'pending' },
                )
          }
        >
          {p ? '移到' : '登記至'} {cell ?? '空格'} <ArrowRight size={16} />
        </button>
      </div>
    </>
  )
}

export function Badge({ p, s, open, go, desk }: ParcelProps) {
  const share = activeShare(s, p)
  const last = p.shares[0]
  const [selected, set] = useState(share ? 'friend' : 'owner')
  const delegate = selected === 'friend' && share
  const transfer = desk
    ? () => go('parcels', { sheet: 'parcel', id: p.id, unit: p.unit })
    : () => go('counter', { sheet: 'door', id: p.id, unit: p.unit, kind: p.type })
  return (
    <>
      <div className="ct-line">
        <b>{location(p)}</b>
        <span>{detail(p)}</span>
      </div>
      <div className="ct-line">
        <b>{identity(p)}</b>
        <span>{stamp(p.at)} 到件</span>
      </div>
      {!p.closed && <p className={urgent(s, p) ? 'ct-warning' : 'ct-muted'}>{dueLabel(s, p)} · 請到一樓管理室領取。</p>}
      {p.closed ? (
        <div className="ct-finish">
          <PackageCheck size={20} />
          {parcelStatus(s, p)} · {dueLabel(s, p)}
        </div>
      ) : desk ? (
        <>
          <div className="ct-grant">
            <b>
              {share ? friendName(p, share.to) + ' 可代領' : last ? '代領' + shareStatus(s, p, last) : '限住戶本人領取'}
            </b>
            <p>
              {share
                ? '本件授權至 ' + stamp(share.until)
                : last
                  ? '舊代領碼不可使用，仍可現場核對。'
                  : '核對領件人與本件的六位數領件碼。'}
            </p>
          </div>
          <div className="ct-actions">
            <button className="ct-btn ct-dark" onClick={() => open('collect', p.id)}>
              核對領件人 <ArrowRight size={17} />
            </button>
          </div>
          <div className="ct-minor">
            <button onClick={() => open('move', p.id)}>移櫃</button>
            <button disabled={!mayRemind(s, p)} onClick={() => open('remind', p.id)}>
              {mayRemind(s, p) ? '提醒領件' : '今日已提醒'}
            </button>
            <button onClick={() => open('return', p.id)}>退回</button>
          </div>
        </>
      ) : (
        <>
          {share && (
            <div className="ct-filter">
              <button aria-pressed={!delegate} onClick={() => set('owner')}>
                本人領件
              </button>
              <button aria-pressed={!!delegate} onClick={() => set('friend')}>
                {friendName(p, share.to)} 代領
              </button>
            </div>
          )}
          <div className="ct-credential">
            <small>{delegate ? friendName(p, delegate.to) + ' 的代領碼' : '本人領件碼'}</small>
            <strong>{delegate ? delegate.key : receipt(p.id)}</strong>
            <p>{delegate ? '至 ' + stamp(delegate.until) + '，限此件' : '限 ' + owner(p).name + ' 本人領取這件包裹'}</p>
          </div>
          {share ? (
            <div className="ct-line">
              <span>
                {friendName(p, share.to)} · {stamp(share.until)} 到期
              </span>
              <button onClick={() => open('revoke', p.id)}>撤回代領</button>
            </div>
          ) : (
            <button className="ct-btn ct-block-btn" onClick={() => open('delegate', p.id)}>
              <UserRoundPlus size={17} />
              請人代領這一件
            </button>
          )}
        </>
      )}
      <button className="ct-link" onClick={transfer}>
        {desk ? '切換住戶查看此件' : '切換管理室核對此件'}
        <MoveRight size={18} />
      </button>
      <Trail items={p.trail} />
    </>
  )
}
export function Delegate({ p, s, commit, revoke, close }: ParcelProps & { revoke: boolean }) {
  const [to, setTo] = useState(0),
    [hours, setHours] = useState(6)
  const existing = activeShare(s, p)
  if (p.closed || !!existing !== revoke) return <p className="ct-warning">這件的領取或授權狀態已變更。</p>
  return (
    <>
      <div className="ct-line">
        <b>{detail(p)}</b>
        <span>{location(p)}</span>
      </div>
      {existing ? (
        <p className="ct-muted">
          撤回後，{friendName(p, existing.to)} 手中的代領碼 {existing.key} 會立即失效。仍可由本人領件。
        </p>
      ) : (
        <>
          <Choices label="代領人" value={to} options={choices(owner(p).friends)} onChange={setTo} />
          <Choices
            label="授權有效時間"
            options={grantHours.map((id) => ({ id, label: id + ' 小時' }))}
            value={hours}
            onChange={setHours}
          />
          <p className="ct-grant">
            只交給 {friendName(p, to)} 領取 {parcelCode(p.id)}，授權至 {stamp(s.now + hours)}。同戶其他包裹不受影響。
          </p>
        </>
      )}
      <div className="ct-actions">
        <button className="ct-btn" onClick={close}>
          取消
        </button>
        <button
          className="ct-btn ct-dark"
          onClick={() =>
            existing
              ? commit({ type: 'revoke', id: p.id, unit: p.unit, key: existing.key }, '已撤回，原代領碼失效', {
                  sheet: 'parcel',
                  id: p.id,
                })
              : commit({ type: 'grant', id: p.id, unit: p.unit, friend: to, hours }, '已建立代領碼', {
                  sheet: 'parcel',
                  id: p.id,
                })
          }
        >
          {existing ? '確認撤回' : '建立代領碼'}
        </button>
      </div>
    </>
  )
}

export function Collect({ p, s, commit, go }: ParcelProps) {
  const [who, change] = useState(-1),
    [pin, input] = useState(''),
    [checked, check] = useState(false)
  const issue = handoffIssue(s, p, who, pin)
  const last = p.shares[0]
  function fill(person: number, code: string) {
    change(person)
    input(code)
    check(false)
  }
  if (p.closed) return <p className="ct-warning">此件已結束保管，無法再簽收。</p>
  return (
    <>
      <div className="ct-line">
        <b>{identity(p)}</b>
        <span>{location(p)}</span>
      </div>
      <div className="ct-test">
        <h3>模擬出示憑證</h3>
        <button onClick={() => fill(-1, receipt(p.id))}>
          {owner(p).name} · 本人 <ChevronRight size={16} />
        </button>
        {p.shares.map((q) => (
          <button key={q.key} onClick={() => fill(q.to, q.key)}>
            {friendName(p, q.to)} · {shareStatus(s, p, q) === '有效' ? '代領碼' : '舊代領碼'} {q.key}
            <ChevronRight size={16} />
          </button>
        ))}
        {!last && (
          <button onClick={() => go('parcels', { unit: p.unit, sheet: 'delegate', id: p.id })}>
            切換住戶建立代領碼 <ArrowRight size={16} />
          </button>
        )}
      </div>
      <Select
        label="現場領件人"
        value={who}
        onChange={(p) => {
          change(p)
          check(false)
        }}
        options={[{ id: -1, label: owner(p).name + ' · 本人' }, ...choices(owner(p).friends.map((v) => v + ' · 親友'))]}
      />
      <label className="ct-field">
        <span>六位數領件碼</span>
        <input
          inputMode="numeric"
          autoComplete="off"
          placeholder="輸入或選擇上方範例"
          value={pin}
          maxLength={6}
          onChange={(e) => {
            input(e.target.value.replace(/\D/g, ''))
            check(false)
          }}
        />
      </label>
      {checked &&
        (issue ? (
          <p className="ct-warning" role="alert">
            {issue}
          </p>
        ) : (
          <div className="ct-verified" role="status">
            <Check size={19} />
            核對通過，僅交付 {parcelCode(p.id)} 給 {pickupName(p, who)}。
          </div>
        ))}
      <div className="ct-actions">
        {checked && !issue ? (
          <button
            className="ct-btn ct-dark"
            onClick={() =>
              commit({ type: 'collect', id: p.id, picker: who, code: pin }, '已簽收', { sheet: 'door', id: p.id })
            }
          >
            確認交付 <PackageCheck size={18} />
          </button>
        ) : (
          <button className="ct-btn ct-dark" onClick={() => check(true)} disabled={!pin || checked}>
            核對領件碼 <ArrowRight size={17} />
          </button>
        )}
      </div>
    </>
  )
}
export function EndParcel({ p, s, commit, close, remind }: ParcelProps & { remind: boolean }) {
  const [reason, choose] = useState(-1)
  if (p.closed) return <p className="ct-warning">此件已結束保管。</p>
  return (
    <>
      <div className="ct-line">
        <b>{identity(p)}</b>
        <span>{location(p)}</span>
      </div>
      {remind ? (
        <p className="ct-muted">會在住戶的包裹紀錄顯示領件提醒。同一件每天限一次。</p>
      ) : (
        <>
          <Select
            label="退回原因"
            value={reason}
            options={[
              { id: -1, label: '請選擇', disabled: true },
              ...choices(expiredReasons).map((v) => ({ ...v, disabled: v.id === 1 && !urgent(s, p) })),
            ]}
            onChange={choose}
          />
          <p className="ct-muted">退回後櫃格會釋出，住戶和親友手中的憑證都無法再使用。</p>
        </>
      )}
      <div className="ct-actions">
        <button className="ct-btn" onClick={close}>
          取消
        </button>
        <button
          className="ct-btn ct-dark"
          disabled={remind ? !mayRemind(s, p) : reason === -1}
          onClick={() =>
            remind
              ? commit({ type: 'remind', id: p.id }, '已提醒 ' + owner(p).name + ' 領件')
              : commit({ type: 'return', id: p.id, reason }, '已退回，櫃格已釋出')
          }
        >
          {remind ? '確認提醒' : '確認退回'}
        </button>
      </div>
    </>
  )
}
