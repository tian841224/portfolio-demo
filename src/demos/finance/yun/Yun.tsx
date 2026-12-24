import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import {
  Banknote,
  CalendarClock,
  Check,
  ChevronRight,
  CreditCard,
  Earth,
  Eye,
  EyeOff,
  Globe,
  LockKeyhole,
  LockKeyholeOpen,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { Seal, DebitCard } from './Card'
import { Limits, Sheet, Trial } from './Panels'
import { Account, Entries, Funds } from './Account'
import { People, Plans, Transfer } from './Transfers'
import { balance, channels, money, options, recipients } from './ledger'
import {
  alertNeeded,
  bankKey,
  load,
  openBank,
  shops,
  today,
  update,
  views,
  type Action,
  type Link,
  type Session,
  type View,
} from './bank'
import './yun.css'

const icons = { store: CreditCard, web: Globe, abroad: Earth, atm: Banknote }
type Panel = 'freeze' | 'limits' | 'reset' | 'authorization'
type Controls = { open: (p: Panel) => void }
function Home({ bank, go, hidden, mask }: Session & { mask: () => void }) {
  const [flipped, turn] = useState(false)
  const notice = bank.attempts.find(alertNeeded)
  const pending = bank.plans.filter((p) => p.status === '待執行').sort((a, b) => a.day - b.day)
  return (
    <>
      <div className="yn-landscape">
        <div>
          <Funds bank={bank} go={go} mask={mask} hidden={hidden} />
          <div className="yn-hero-card">
            <DebitCard flipped={flipped} flip={() => turn(!flipped)} frozen={bank.card.frozen} />
            <button onClick={() => go('card')}>
              {bank.card.frozen ? '金融卡已暫停' : '管理山海金融卡'}
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
      <div className="yn-home">
        <div className="yn-home-side">
          {notice ? (
            <button className="yn-alert" onClick={() => go('card', { auth: notice.id })}>
              <ShieldAlert size={22} />
              <span>
                海外刷卡遭拒，請核對
                <small>
                  {shops.abroad}　{hidden ? '••••' : money(notice.amount)}　未扣款
                </small>
              </span>
              <ChevronRight size={17} />
            </button>
          ) : bank.card.frozen ? (
            <button className="yn-alert" onClick={() => go('card')}>
              <LockKeyhole size={20} />
              <span>
                金融卡已暫停<small>帳戶轉帳仍可使用</small>
              </span>
              <ChevronRight size={17} />
            </button>
          ) : null}
          <People go={go} />
          <button className="yn-next" onClick={() => go('plans')}>
            <CalendarClock size={22} />
            <span>
              預約轉帳　{pending.length} 筆
              <small>
                {pending.length
                  ? '下一筆　04/' +
                    pending[0].day +
                    '　' +
                    recipients[pending[0].person].name +
                    '　' +
                    (hidden ? '••••' : money(pending[0].amount))
                  : '沒有待執行的預約'}
              </small>
            </span>
            <ChevronRight size={17} />
          </button>
        </div>
        <section className="yn-ledger" aria-label="最近交易">
          <div className="yn-heading">
            <h2>最近交易</h2>
            <button className="yn-link" onClick={() => go('account')}>
              全部明細
              <ChevronRight size={16} />
            </button>
          </div>
          <Entries
            rows={bank.rows.slice(0, 5)}
            hidden={hidden}
            show={(r) => go('account', { ref: r.ref })}
          />
        </section>
      </div>
    </>
  )
}
function Card({ bank, apply, hidden, go, open, active }: Session & Controls & { active?: string }) {
  const [flipped, turn] = useState(false)
  const flip = () => turn(!flipped)
  const focus = useRef<HTMLElement>(null)
  const card = bank.card,
    frozen = card.frozen
  useEffect(() => {
    if (active && focus.current) {
      focus.current.focus({ preventScroll: true })
      focus.current.scrollIntoView?.({ block: 'nearest' })
    }
  }, [active])
  return (
    <div className="yn-banking">
      <div>
        <section className="yn-debit" aria-label="我的金融卡">
          <div className="yn-heading">
            <h1>山海金融卡</h1>
            <span data-frozen={frozen}>{frozen ? '已暫停' : '使用中'}</span>
          </div>
          <DebitCard flipped={flipped} frozen={frozen} flip={flip} />
          <div className="yn-actions">
            <button onClick={flip}>
              <RotateCw />
              {flipped ? '翻回正面' : '翻至背面'}
            </button>
            <button onClick={() => open('freeze')}>
              {frozen ? <LockKeyholeOpen /> : <LockKeyhole />}
              {frozen ? '恢復用卡' : '暫停用卡'}
            </button>
            <button onClick={() => open('limits')}>
              <SlidersHorizontal />
              調整限額
            </button>
          </div>
        </section>
        <section className="yn-security" aria-label="卡片安全設定">
          <div className="yn-heading">
            <h2>用卡設定</h2>
          </div>
          {options.map((key) => {
            const Icon = icons[key]
            return (
              <button
                className="yn-channel"
                key={key}
                role="switch"
                aria-checked={!frozen && card.allowed[key]}
                disabled={frozen}
                onClick={() => apply({ type: 'allow', channel: key, value: !card.allowed[key] })}
              >
                <Icon size={19} />
                {channels[key]}
                <span />
              </button>
            )
          })}
          <p>
            單筆刷卡 {money(card.spend)}　／　單筆提款 {money(card.cash)}
          </p>
        </section>
      </div>
      <section className="yn-auth">
        <div className="yn-heading">
          <h2>用卡授權紀錄</h2>
          <button className="yn-link" onClick={() => open('authorization')}>
            <ShieldCheck size={17} />
            試算授權
          </button>
        </div>
        {bank.attempts.map((a, i) => {
          const selected = active ? a.id === active : i === 0
          return (
            <article key={a.id} ref={selected ? focus : null} tabIndex={-1}>
              <button
                aria-expanded={selected}
                onClick={() => go('card', { auth: selected ? 'none' : a.id })}
              >
                <span>
                  {shops[a.channel]}
                  <small>
                    {today(a.day)}　{channels[a.channel]}
                  </small>
                </span>
                <span>
                  {hidden ? '••••' : money(a.amount)}
                  <small data-error={!!a.reason}>{a.reason ? '拒絕授權' : '交易成功'}</small>
                </span>
                <ChevronRight size={17} />
              </button>
              {selected && (
                <div className="yn-reason" data-error={!!a.reason}>
                  <small>授權序號　{a.id}</small>
                  {a.reason ? (
                    <>
                      <h3>拒絕授權，未扣款</h3>
                      <p>{a.reason}</p>
                    </>
                  ) : (
                    <h3>已從新臺幣活存扣款</h3>
                  )}
                  {a.review && <p>核對結果　{a.review}</p>}
                  {alertNeeded(a) && (
                    <>
                      <p>這筆海外消費是您本人操作的嗎？</p>
                      <div className="yn-row">
                        <button onClick={() => apply({ type: 'verify', id: a.id })}>是本人操作</button>
                        {!frozen && (
                          <button className="yn-cta" onClick={() => open('freeze')}>
                            不是，暫停用卡
                          </button>
                        )}
                      </div>
                    </>
                  )}
                  {a.receipt && (
                    <button className="yn-link" onClick={() => go('account', { ref: a.receipt! })}>
                      查看交易憑證
                      <ChevronRight size={15} />
                    </button>
                  )}
                </div>
              )}
            </article>
          )
        })}
      </section>
    </div>
  )
}
export default function Yun() {
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const view = (Object.keys(views).find((k) => k === params.get('view')) ?? 'home') as View
  const ref = params.get('ref') || undefined
  const person = Number(params.get('person'))
  const [store, set] = useState(load)
  const { bank, error } = store
  const current = useRef(store)
  const [panel, open] = useState<Panel>()
  const [hidden, mask] = useState(false)
  const [epoch, bump] = useState(0)
  const card = bank.card,
    frozen = card.frozen
  function close() {
    open(undefined)
  }
  useEffect(() => {
    close()
  }, [location.key])
  useLayoutEffect(() => {
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0
  }, [
    view,
    epoch,
    view === 'account' && window.innerWidth <= 780 ? ref : undefined,
    view === 'transfer' ? ref : undefined,
  ])
  const go: Link = (page, extra = {}, replace = false) => {
    close()
    setParams({ view: page, ...extra }, { state: location.state, replace })
  }
  function commit(bank: Session['bank'], actions: Action[]) {
    let error = ''
    try {
      sessionStorage.setItem(bankKey, JSON.stringify(actions))
    } catch {
      error = '此瀏覽器無法儲存展示紀錄，重新整理後變更可能遺失。'
    }
    current.current = { bank, actions, error }
    set(current.current)
  }
  function apply(action: Action) {
    try {
      const next = update(current.current.bank, action)
      commit(next, [...current.current.actions, action])
      return next
    } catch (e) {
      set({ ...current.current, error: e instanceof Error ? e.message : '請重新確認資料' })
    }
  }
  const session: Session = { bank, go, apply, hidden }
  const hide = () => mask(!hidden)
  const key = String(epoch) + view
  return (
    <main className="yn-app">
      <header className="yn-header">
        <div>
          <button className="yn-logo" onClick={() => go('home')}>
            <Seal />
            沄行 <span>YUN BANK</span>
          </button>
          <nav aria-label="個人網銀">
            {(Object.keys(views) as View[]).map((v) => (
              <button key={v} aria-current={view === v ? 'page' : undefined} onClick={() => go(v)}>
                {views[v]}
              </button>
            ))}
          </nav>
          <span>展示版　04/{bank.day}</span>
          {view !== 'home' && (
            <button aria-label={hidden ? '顯示金額' : '隱藏金額'} onClick={hide}>
              {hidden ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          )}
          <button aria-label="重設展示" onClick={() => open('reset')}>
            <RotateCcw size={15} />
            重設
          </button>
        </div>
      </header>
      {error && (
        <div role="alert" className="yn-error">
          {error}
          <button aria-label="關閉提示" onClick={() => set({ ...store, error: '' })}>
            <X size={16} />
          </button>
        </div>
      )}
      <div key={key} className="yn-body">
        {view === 'home' && <Home {...session} mask={hide} />}
        {view === 'account' && <Account {...session} selected={bank.rows.find((r) => r.ref === ref)} />}
        {view === 'transfer' && (
          <Transfer
            key={(params.get('person') || '') + (ref || '')}
            {...session}
            person={recipients[person] ? person : 0}
            result={ref}
          />
        )}
        {view === 'plans' && <Plans {...session} />}
        {view === 'card' && <Card {...session} open={open} active={params.get('auth') || undefined} />}
      </div>
      <footer>沄行個人網銀展示版　所有帳戶與交易皆為虛構。</footer>
      {panel === 'reset' && (
        <Sheet title="重設展示資料？" close={close}>
          <p>本分頁的轉帳、預約、授權紀錄與卡片設定將還原到 04/19。</p>
          <button
            className="yn-cta"
            onClick={() => {
              commit(openBank(), [])
              mask(false)
              bump(epoch + 1)
              go('home', {}, true)
            }}
          >
            確認重設
          </button>
        </Sheet>
      )}
      {panel === 'freeze' && (
        <Sheet title={frozen ? '恢復用卡？' : '暫停用卡？'} close={close}>
          <p>
            {frozen
              ? '將恢復暫停前的用卡設定及目前限額。'
              : '暫停期間無法刷卡與提款，帳戶轉帳不受影響。可隨時恢復使用。'}
          </p>
          <button
            className="yn-cta"
            onClick={() => {
              apply({ type: 'freeze', value: !frozen })
              close()
            }}
          >
            <Check size={18} />
            {frozen ? '確認恢復' : '確認暫停'}
          </button>
        </Sheet>
      )}
      {panel === 'limits' && (
        <Limits
          card={card}
          close={close}
          save={(next) => {
            apply({ type: 'limit', cash: next.cash, spend: next.spend })
            close()
          }}
        />
      )}
      {panel === 'authorization' && (
        <Trial
          card={card}
          funds={balance(bank.rows)}
          close={close}
          run={(channel, amount) => {
            const next = apply({ type: 'charge', channel, amount, sequence: bank.sequence })
            if (next) go('card', { auth: next.attempts[0].id })
          }}
        />
      )}
    </main>
  )
}
