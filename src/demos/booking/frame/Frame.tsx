import '@fontsource/noto-serif-tc/500.css'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import {
  ArrowUpRight,
  ChevronRight,
  CirclePlay,
  Clock3,
  MapPin,
  RotateCcw,
  TicketCheck,
  X,
} from 'lucide-react'
import {
  dates,
  dollars,
  films,
  findShow,
  holdTime,
  loadCart,
  purchase,
  refund,
  screening,
  selection,
  storageKey,
  vacant,
  type Cart,
  type Film,
  type Selection,
  type Show,
  type Ticket,
} from './programming'
import Seats from './Seats'
import Checkout from './Checkout'
import { Receipt, Wallet } from './Tickets'
import './frame.css'
import './boxoffice.css'

type Page = 'programme' | 'seats' | 'checkout' | 'wallet' | 'ticket'
type ModalState = 'story' | 'refund' | 'reset' | { replace: Selection; checkout: boolean }

function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (el.showModal) el.showModal()
    else el.open = true
    return () => el.close?.()
  }, [])
  return (
    <dialog
      className="fr-dialog"
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section>
        <header>
          <h2>{title}</h2>
          <button onClick={close} aria-label="關閉">
            <X size={20} />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  )
}

function Programme({
  show,
  tickets,
  select,
  enter,
  story,
}: {
  show: Show
  tickets: Ticket[]
  select: (film: Film, day: number) => void
  enter: (show: Show) => void
  story: () => void
}) {
  const { film, day } = show
  const gesture = useRef<{ x: number; y: number } | null>(null)
  function shift(delta: number) {
    const i = (films.indexOf(film) + films.length + delta) % films.length
    select(films[i], day)
    return i
  }
  return (
    <main className="fr-programme">
      <section
        className="fr-hero"
        data-film={film.id}
        onTouchStart={(e) => {
          gesture.current =
            e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
        }}
        onTouchEnd={(e) => {
          const origin = gesture.current
          gesture.current = null
          if (!origin || e.touches.length) return
          const dx = e.changedTouches[0].clientX - origin.x
          const dy = e.changedTouches[0].clientY - origin.y
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.7) shift(dx < 0 ? 1 : -1)
        }}
      >
        <img key={film.id} alt={film.alt} src={film.still} fetchPriority="high" />
        <div className="fr-leading" aria-live="polite">
          <div className="fr-original">{film.english}</div>
          <h1>{film.title}</h1>
          <div className="fr-facts">
            <span>{film.rating}</span>
            {film.genre}
            <i />
            {film.minutes} 分鐘
            <i />
            {film.language}
          </div>
          <p>{film.line}</p>
          <button onClick={story}>
            電影介紹
            <ChevronRight size={16} />
          </button>
        </div>
        <div
          className="fr-programme-tabs"
          role="group"
          aria-label="放映中的電影"
          onKeyDown={(e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
            e.preventDefault()
            const i = shift(e.key === 'ArrowRight' ? 1 : -1)
            e.currentTarget.querySelectorAll('button')[i].focus()
          }}
        >
          {films.map((f) => (
            <button key={f.id} aria-pressed={f.id === film.id} onClick={() => select(f, day)}>
              <img alt="" src={f.still} />
              <span>{f.title}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="fr-dates" aria-label="放映日期與時間">
        <div className="fr-when">
          <h2>選擇場次</h2>
          <div className="fr-days" role="group" aria-label="放映日期">
            {dates.map((d, i) => (
              <button key={d} aria-pressed={day === i} onClick={() => select(film, i)}>
                {d.slice(0, 5)}
                <span>{['週五', '週六', '週日'][i]}</span>
              </button>
            ))}
          </div>
          <div className="fr-room">
            <b>{film.hall} 廳</b>
            {film.system}　・　中文字幕
          </div>
        </div>
        <div className="fr-schedule">
          {film.times.map((t, i) => {
            const s = screening(film, day, i)
            const free = vacant(s, tickets).length
            return (
              <button key={s.id} disabled={s.past || !free} onClick={() => enter(s)}>
                <div>
                  <strong>{t}</strong>
                  <small>{s.ends} 散場</small>
                </div>
                <div>
                  <span>{s.past ? '已開演' : free ? '剩 ' + free + ' 席' : '已售完'}</span>
                  {!s.past && free > 0 && (
                    <b>
                      選位
                      <ArrowUpRight size={17} />
                    </b>
                  )}
                </div>
              </button>
            )
          })}
        </div>
        <footer>
          <span>
            <span className="fr-mobile-venue">台北中山館　</span>全票 {dollars(film.fare)}　優待票{' '}
            {dollars(film.fare - 40)}
          </span>
          <span>
            <Clock3 size={14} />
            示範時間 2027/04/16 14:30
          </span>
        </footer>
      </section>
    </main>
  )
}

export default function Frame() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const [cart, setCart] = useState<Cart>(loadCart)
  const [modal, setModal] = useState<ModalState>()
  const [memoryOnly, setMemoryOnly] = useState(false)
  const snapshot = useRef(cart)
  const film = films.find((f) => f.id === params.get('movie')) ?? films[0]
  const day = ['0', '1', '2'].includes(params.get('day') ?? '') ? Number(params.get('day')) : 1
  const index = ['0', '1', '2'].includes(params.get('time') ?? '') ? Number(params.get('time')) : 1
  const show = screening(film, day, index)
  const requested = params.get('view')
  const ticket = cart.tickets.find((t) => t.code === params.get('ticket'))
  const allowed = !show.past && vacant(show, cart.tickets).length > 0
  const draft = cart.draft?.show === show.id ? cart.draft : selection(show, cart.tickets)
  const page: Page =
    requested === 'ticket'
      ? ticket
        ? 'ticket'
        : 'wallet'
      : requested === 'wallet'
        ? 'wallet'
        : requested === 'checkout' && draft.until
          ? 'checkout'
          : (requested === 'seats' || requested === 'checkout') && allowed
            ? 'seats'
            : 'programme'

  function save(next: Cart) {
    snapshot.current = next
    setCart(next)
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setMemoryOnly(true)
    }
  }
  function go(next: Page, screen = show, code?: string, replace = false) {
    const search: Record<string, string> = { movie: screen.film.id, day: String(screen.day) }
    if (next !== 'programme') search.view = next
    if (next === 'seats' || next === 'checkout') search.time = String(screen.index)
    if (code) search.ticket = code
    setModal(undefined)
    setParams(search, { state: location.state, replace })
  }
  function propose(next: Selection, toCheckout = false, confirmed = false) {
    // Also guard cross-screening changes reached via browser history.
    if (!confirmed && cart.draft && cart.draft.until > Date.now() && cart.draft.show !== next.show) {
      setModal({ replace: next, checkout: toCheckout })
      return
    }
    save({ ...cart, draft: next })
    if (toCheckout || page !== 'seats' || next.show !== show.id || confirmed)
      go(toCheckout ? 'checkout' : 'seats', findShow(next.show))
  }
  function seats(next: Show, suggest = true) {
    const pending = cart.draft?.show === next.id ? cart.draft : selection(next, cart.tickets, suggest)
    propose(pending)
  }
  function rebook(old: Ticket) {
    const original = findShow(old.show)!
    const free = vacant(original, cart.tickets)
    if (!free.length) {
      go('programme', original)
      return
    }
    const next = selection(original, cart.tickets)
    if (old.chosen.every((id) => free.includes(id))) {
      next.chosen = [...old.chosen]
      next.discounts = old.discounts
    }
    propose(next)
  }
  function checkout() {
    const until = draft.until > Date.now() ? draft.until : Date.now() + holdTime
    propose({ ...draft, until }, true)
  }
  function pay(method: Ticket['method']) {
    const next = purchase(snapshot.current, show, method, Date.now())
    save(next)
    go('ticket', show, next.tickets[0].code, true)
  }
  useLayoutEffect(() => {
    setModal(undefined)
    document.documentElement.scrollTop = 0
  }, [page, ticket?.code, ticket?.refunded])

  const close = () => setModal(undefined)
  const active = cart.tickets.filter((t) => !t.refunded).length
  const unfinished = cart.draft?.chosen.length ? findShow(cart.draft.show) : undefined
  return (
    <div className="frame-cinema" data-page={page}>
      <header className="fr-bar">
        <button className="fr-brand" onClick={() => go('programme')}>
          <svg aria-hidden="true" viewBox="0 0 36 32" width="32" height="30" fill="currentColor">
            <path d="M7 1h29l-2 7H5zm-3 11h22l-2 7H2zm-3 11h10l-2 7H0z" />
          </svg>
          FRAME <b>光序影院</b>
        </button>
        <span className="fr-venue">
          <MapPin size={15} />
          台北中山館
        </span>
        <button
          className="fr-nav"
          aria-current={page === 'programme' ? 'page' : undefined}
          onClick={() => go('programme')}
        >
          <CirclePlay size={16} />
          放映中
        </button>
        <button
          className="fr-nav"
          aria-current={page === 'wallet' || page === 'ticket' ? 'page' : undefined}
          onClick={() => go('wallet')}
        >
          <TicketCheck size={17} />
          我的票夾{active > 0 && <b>{active}</b>}
        </button>
        <button onClick={() => setModal('reset')} title="重設示範" aria-label="重設示範">
          <RotateCcw size={16} />
        </button>
      </header>
      {memoryOnly && <p role="status">目前只能在此頁保留資料，重新整理後將清空。</p>}
      {unfinished && (page === 'programme' || page === 'wallet') && (
        <div className="fr-pending">
          <span>
            未完成　{unfinished.film.title}　{unfinished.label}
          </span>
          <button onClick={() => go('seats', unfinished)}>
            繼續選位
            <ChevronRight size={15} />
          </button>
        </div>
      )}
      {page === 'programme' && (
        <Programme
          show={show}
          tickets={cart.tickets}
          select={(f, d) => go('programme', screening(f, d, 1), undefined, true)}
          enter={seats}
          story={() => setModal('story')}
        />
      )}
      {page === 'seats' && (
        <Seats
          key={show.id}
          show={show}
          draft={draft}
          tickets={cart.tickets}
          update={(d) => propose(d)}
          move={(s) => seats(s, false)}
          back={() => go('programme')}
          checkout={checkout}
        />
      )}
      {page === 'checkout' && (
        <Checkout
          show={show}
          draft={draft}
          update={(d) => save({ ...cart, draft: d })}
          back={() => go('seats')}
          pay={pay}
        />
      )}
      {page === 'wallet' && (
        <Wallet
          tickets={cart.tickets}
          browse={() => go('programme')}
          open={(t) => go('ticket', findShow(t.show), t.code)}
        />
      )}
      {page === 'ticket' && ticket && (
        <Receipt
          ticket={ticket}
          cancel={() => setModal('refund')}
          wallet={() => go('wallet')}
          rebook={() => rebook(ticket)}
        />
      )}
      {typeof modal === 'object' && unfinished && (
        <Dialog title="要更換保留場次嗎？" close={close}>
          <p>
            《{unfinished.film.title}》　{unfinished.label}
            <br />
            已保留 {cart.draft!.chosen.join('、')}。
          </p>
          <p>更換場次會釋出這些座位並清除加購餐點。</p>
          <footer>
            <button onClick={close}>保留原場次</button>
            <button className="fr-primary" onClick={() => propose(modal.replace, modal.checkout, true)}>
              確認更換
            </button>
          </footer>
        </Dialog>
      )}
      {modal === 'story' && (
        <Dialog title={film.title} close={close}>
          <img src={film.still} alt={film.alt} />
          <p>{film.story}</p>
          <p>
            導演　{film.director}
            <br />
            主演　{film.cast}
            <br />
            分級　{film.rating}　・　{film.language}發音
          </p>
          <footer>
            <button className="fr-primary" onClick={close}>
              查看場次
            </button>
          </footer>
        </Dialog>
      )}
      {modal === 'refund' && ticket && !ticket.refunded && (
        <Dialog title="確認退票" close={close}>
          <p>
            {findShow(ticket.show)!.film.title}　{ticket.code}
            <br />
            將釋出 {ticket.chosen.join('、')}，本筆餐點也會一併取消。
          </p>
          <p>
            全額退回 {dollars(ticket.amount)} 至{ticket.method}。退票後入場碼失效。
          </p>
          <footer>
            <button onClick={close}>保留票券</button>
            <button
              className="fr-primary"
              onClick={() => {
                save(refund(cart, ticket.code))
                close()
              }}
            >
              確認全額退票
            </button>
          </footer>
        </Dialog>
      )}
      {modal === 'reset' && (
        <Dialog title="重設示範" close={close}>
          <p>這會清除本分頁的選位與所有訂票紀錄，並回到放映節目。</p>
          <footer>
            <button onClick={close}>取消</button>
            <button
              className="fr-primary"
              onClick={() => {
                save({ tickets: [] })
                go('programme', screening(films[0], 1, 1), undefined, true)
              }}
            >
              確認重設
            </button>
          </footer>
        </Dialog>
      )}
    </div>
  )
}
