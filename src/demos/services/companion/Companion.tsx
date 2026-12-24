import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MemoryRouter, useInRouterContext, useLocation, useNavigationType, useSearchParams } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Wallet,
  CalendarDays,
  Check,
  Heart,
  Home as House,
  RotateCcw,
  Stethoscope,
  Timer,
  X,
} from 'lucide-react'
import { Guide, Match, Schedule, Visit } from './Visit.tsx'
import { friends, imageOf, selectFriends, type Filter, type Home, type Pet } from './friends.ts'
import { Compare } from './Compare'
import { Notebook } from './Notebook'
import { monthly, amount } from './care'
import {
  adopted,
  arrive,
  atVisit,
  canBook,
  companionKey,
  finish,
  petOf,
  restoreFamily,
  schedule,
  startFamily,
} from './family'
import './companion.css'
import './notebook.css'

type Page = 'match' | 'guide' | 'visit' | 'schedule' | 'created'
type Next = Record<string, string | number | undefined>
const panels: Page[] = ['match', 'guide', 'visit', 'schedule', 'created']
const filters: Filter[] = ['全部', '狗狗', '貓咪', '收藏']

function Logo() {
  return (
    <svg
      viewBox="0 0 65 54"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 11C22 4 32 3 40 8q17-7 20 5q5 18-3 20c-7 3-10-8-11-16M14 29C7 40 0 29 4 17Q8 3 20 10l-3 10" />
      <path d="M13 21C7 39 18 49 32 49q24 0 20-20" />
      <path d="M23 21v2m17-2v2m-12 6q3-2 7 0l-3 4Z" fill="currentColor" />
      <path d="M32 32c0 6-7 8-9 4m9-4c0 6 6 8 9 4" />
    </svg>
  )
}

function Photos({ pet }: { pet: Pet }) {
  const [other, setOther] = useState(false)
  const start = useRef<number | null>(null)
  const next = () => setOther((v) => !v)
  return (
    <div className="cp-photos" role="group" aria-label={pet.name + '的相簿'}>
      <img
        key={String(other)}
        src={imageOf(pet.id, other)}
        alt={pet.image[other ? 1 : 0]}
        draggable={false}
        onPointerDown={(e) => {
          start.current = e.clientX
          e.currentTarget.setPointerCapture?.(e.pointerId)
        }}
        onPointerCancel={() => {
          start.current = null
        }}
        onPointerUp={(e) => {
          if (start.current !== null && Math.abs(start.current - e.clientX) > 40) next()
          start.current = null
        }}
      />
      <div>
        <button onClick={next} aria-label="上一張照片">
          <ArrowLeft size={18} />
        </button>
        <span aria-live="polite">{other ? '02' : '01'} / 02</span>
        <button onClick={next} aria-label="下一張照片">
          <ArrowRight size={18} />
        </button>
      </div>
      <svg viewBox="0 0 85 72" aria-hidden="true" className="cp-rays">
        <path
          d="M11 44Q17 22 24 8M31 50Q52 28 63 24M43 65Q64 61 80 61"
          stroke="currentColor"
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

export default function Companion() {
  return useInRouterContext() ? (
    <CompanionHome persist />
  ) : (
    <MemoryRouter>
      <CompanionHome />
    </MemoryRouter>
  )
}

function CompanionHome({ persist = false }: { persist?: boolean }) {
  const [locationParams, navigate] = useSearchParams()
  const [params, setParams] = useState(locationParams)
  const location = useLocation()
  const action = useNavigationType()
  const [family, save] = useState(() => {
    try {
      return persist ? restoreFamily(sessionStorage.getItem(companionKey)) : startFamily()
    } catch {
      return startFamily()
    }
  })
  const [reset, setReset] = useState(0)
  const [notice, setNotice] = useState('')
  const { saved, home, current, history } = family
  const filter = filters.find((k) => k === params.get('filter')) ?? '全部'
  const matched = params.get('fit') === '1' && home
  const available = selectFriends(filter, saved, matched || undefined)
  const selected = petOf(params.get('pet') ?? '') ?? friends[0]
  const pet = available.includes(selected) ? selected : available[0]
  const companion = petOf(params.get('with') ?? '')
  const other =
    companion && companion !== selected
      ? companion
      : (friends.find((p) => p !== selected && saved.includes(p.id)) ?? friends.find((p) => p !== selected)!)
  const favourite = !!pet && saved.includes(pet.id)
  const placed = pet && adopted(family, pet)
  const visit = current?.stage === '見面預約' ? atVisit(current) : undefined
  const busy = current && current.stage !== '見面預約'
  const view = params.get('view')
  const comparing = view === 'compare'
  const tracking = view === 'record'
  const id = Number(params.get('id'))
  const archive = history.find((v) => v.id === id) ?? (!current ? history[0] : undefined)
  const requestedDay = params.has('day') ? Number(params.get('day')) : NaN
  const editing =
    !archive &&
    current?.stage === '七天試養' &&
    Number.isInteger(requestedDay) &&
    requestedDay >= 0 &&
    requestedDay < current.journal.length
      ? requestedDay
      : undefined
  const proposed = petOf(params.get('for') ?? '')
  const modal = panels.find((p) => p === params.get('panel'))
  const page =
    modal === 'schedule' && (!proposed || !canBook(family, proposed))
      ? undefined
      : modal === 'created' && !visit
        ? undefined
        : modal === 'visit' && busy
          ? undefined
          : modal

  useLayoutEffect(() => {
    if (action === 'POP') setParams(locationParams)
  }, [action, locationParams])
  useEffect(() => {
    if (!persist) return
    try {
      sessionStorage.setItem(companionKey, JSON.stringify(family))
    } catch {
      /* Keep the in-memory record available. */
    }
  }, [persist, family])
  useEffect(() => {
    const next = new URLSearchParams(params)
    if (!tracking && !comparing) next.delete('view')
    if (!comparing || !companion || companion === selected) next.delete('with')
    if (!tracking || !history.some((h) => h.id === id)) next.delete('id')
    if (!tracking || editing === undefined) next.delete('day')
    if (!page) next.delete('panel')
    if (page !== 'schedule') next.delete('for')
    if (!petOf(next.get('pet') ?? '')) next.delete('pet')
    if (!matched) next.delete('fit')
    if (filter === '全部') next.delete('filter')
    if (next.toString() !== params.toString()) {
      setParams(next)
      navigate(next, { replace: true, state: location.state })
    }
  }, [
    params,
    tracking,
    comparing,
    companion,
    selected,
    history,
    id,
    editing,
    page,
    matched,
    filter,
    navigate,
    location.state,
  ])
  useEffect(() => {
    if (!notice) return
    const timeout = setTimeout(() => setNotice(''), 3100)
    return () => clearTimeout(timeout)
  }, [notice])

  function go(patch: Next, replace = true, top = false) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined || value === '') next.delete(key)
      else next.set(key, String(value))
    }
    setParams(next)
    navigate(next, { replace, state: location.state })
    if (top) document.documentElement.scrollTop = 0
    setNotice('')
  }
  const noModal = { panel: undefined, for: undefined }
  const close = () => go(noModal)
  const panel = (key: Page, friend?: Pet) => go({ panel: key, for: friend?.id }, !!page)
  const screen = (next: Next = {}) =>
    go({ view: undefined, with: undefined, id: undefined, day: undefined, ...noModal, ...next }, !!page, true)
  const record = (id?: number) => screen({ view: 'record', id })
  function show(friend: Pet) {
    screen({ pet: friend.id, filter: undefined, fit: undefined })
  }
  const exit = () => screen()
  function change(next: Filter) {
    const first = selectFriends(next, saved, matched || undefined)[0]
    go({ filter: next === '全部' ? undefined : next, pet: first?.id })
  }
  function match(next?: Home) {
    save({ ...family, home: next })
    if (comparing) {
      close()
      return
    }
    go({ ...noModal, filter: undefined, fit: next ? 1 : undefined, pet: selectFriends('全部', saved, next)[0]?.id })
  }
  function toggle() {
    save({ ...family, saved: favourite ? saved.filter((id) => id !== pet.id) : [...saved, pet.id] })
    setNotice(favourite ? '已將' + pet.name + '移出收藏' : '已收藏' + pet.name)
  }
  function restart() {
    save(startFamily())
    go(Object.fromEntries(Array.from(params.keys(), (k) => [k, undefined])), true, true)
    setReset((r) => r + 1)
    setNotice('已重設展示')
  }
  function choose() {
    if (placed) record(placed.id)
    else if (busy) record()
    else if (visit?.pet === pet) panel('visit')
    else panel('schedule', pet)
  }
  const next = !pet
    ? ''
    : placed
      ? '查看認養紀錄'
      : busy
        ? '繼續和' + petOf(current.pet)!.name + '的手帳'
        : visit?.pet === pet
          ? '查看和' + pet.name + '的預約'
          : (visit ? '改約和' : '預約和') + pet.name + '見面'
  return (
    <main className="cp-app">
      <header className="cp-header">
        <h1>
          <Logo />
          適居<span>小動物中途之家</span>
        </h1>
        <button onClick={() => panel('guide')}>認養之前</button>
        {tracking ? (
          (current || history.length > 0) && (
            <button
              onClick={() => {
                const heading = document.getElementById('cp-records')
                heading?.focus({ preventScroll: true })
                heading?.scrollIntoView?.({ block: 'center' })
              }}
            >
              <BookOpen size={17} />
              我的紀錄
            </button>
          )
        ) : (
          <button onClick={() => record()}>
            <BookOpen size={17} />
            相處手帳{busy && <i aria-hidden />}
          </button>
        )}
        {busy ? (
          !comparing && (
            <button onClick={() => screen({ view: 'compare', pet: current.pet })}>
              <Wallet size={17} />
              照顧比較
            </button>
          )
        ) : (
          <button onClick={() => panel('visit')}>
            <CalendarDays size={17} />
            我的預約{visit && <i aria-hidden />}
          </button>
        )}
        <button onClick={restart} aria-label="重設展示" title="重設展示">
          <RotateCcw size={15} />
          <span>重設</span>
        </button>
      </header>
      <div className="cp-content">
        {comparing ? (
          <Compare
            family={family}
            pair={[selected, other]}
            change={([left, right]) => go({ pet: left.id, with: right.id })}
            budget={(budget) => save({ ...family, budget })}
            show={show}
            match={() => panel('match')}
            exit={exit}
          />
        ) : tracking ? (
          <Notebook
            key={archive ? 'past-' + archive.id : (current?.id ?? 'empty')}
            family={family}
            save={save}
            exit={exit}
            id={archive?.id}
            day={editing}
            edit={(day) => {
              go({ day })
              window.requestAnimationFrame?.(() => {
                const heading = document.getElementById('cp-entry')
                heading?.focus({ preventScroll: true })
                heading?.scrollIntoView?.({ block: 'start' })
              })
            }}
            visit={() => panel('visit')}
            open={record}
            show={(id) => show(petOf(id)!)}
          />
        ) : (
          <>
            <div className="cp-filters">
              {filters.map((key) => (
                <button key={key} aria-pressed={filter === key} onClick={() => change(key)}>
                  {key === '收藏' && <Heart size={15} />} {key}
                  {key === '收藏' ? ' ' + saved.length : ''}
                </button>
              ))}
              <button className="cp-find" onClick={() => panel('match')}>
                <svg aria-hidden="true" width="24" height="23" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 1Q10 10 18 12Q10 13 9 23Q8 14 0 12Q8 11 9 1M19 0Q19 5 24 6Q20 6 19 11Q18 7 14 6Q18 5 19 0" />
                </svg>
                生活配對
              </button>
            </div>
            {matched && (
              <div className="cp-conditions">
                <Check size={16} />
                每日陪伴 {home.daily} 分鐘 · 獨處 {home.away} 小時 ·{' '}
                {home.other === '沒有' ? '無其他動物' : '家有' + home.other}
                <button onClick={() => match()} aria-label="清除配對條件">
                  <X size={16} />
                </button>
              </div>
            )}
            {pet ? (
              <div className="cp-pair">
                <Photos key={pet.id + reset} pet={pet} />
                <article className="cp-profile" key={pet.id}>
                  <div className="cp-name">
                    <h2>{pet.name}</h2>
                    <div>
                      {pet.en}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 100 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      >
                        <path d="M2 10Q48 0 98 4M22 10Q55 5 89 7" />
                      </svg>
                    </div>
                  </div>
                  <p className="cp-facts">
                    <span>{pet.kind === '狗狗' ? '米克斯犬' : '米克斯貓'}</span>
                    <span>{pet.sex}</span>
                    <span>{pet.age}</span>
                    <span>{pet.weight} kg</span>
                  </p>
                  <h3>{pet.title}</h3>
                  <p>{pet.story}</p>
                  <dl>
                    {(
                      [
                        [Timer, '日常', pet.habit],
                        [House, '同住', pet.home],
                        [Stethoscope, '照護', pet.care],
                      ] as const
                    ).map(([Icon, title, text]) => (
                      <div key={title}>
                        <dt>
                          <Icon size={17} />
                          {title}
                        </dt>
                        <dd>{text}</dd>
                      </div>
                    ))}
                    <div>
                      <dt>
                        <Wallet size={17} />
                        每月
                      </dt>
                      <dd className="cp-cost">
                        {amount(monthly(pet))}
                        <button onClick={() => screen({ view: 'compare', pet: pet.id })}>
                          比較照顧費
                          <ArrowUpRight size={16} />
                        </button>
                      </dd>
                    </div>
                  </dl>
                  {busy && current.pet !== pet.id && !placed && (
                    <p className="cp-active-note">一次只安排一位夥伴，請先完成和{petOf(current.pet)!.name}的交接。</p>
                  )}
                  <div className="cp-actions">
                    <button className="cp-primary" onClick={choose}>
                      {next} <ArrowRight size={19} />
                    </button>
                    <button
                      className="cp-save"
                      aria-pressed={favourite}
                      aria-label={(favourite ? '取消收藏' : '收藏') + pet.name}
                      onClick={toggle}
                    >
                      <Heart size={21} fill={favourite ? 'currentColor' : 'none'} />
                      {favourite ? '取消收藏' : '收藏'}
                    </button>
                  </div>
                </article>
                <nav className="cp-select" aria-label="切換動物">
                  {available.map((friend) => (
                    <button
                      key={friend.id}
                      aria-pressed={friend === pet}
                      onClick={() => {
                        go({ pet: friend.id })
                      }}
                    >
                      <img alt="" src={imageOf(friend.id)} />
                      {friend.name}
                    </button>
                  ))}
                </nav>
              </div>
            ) : (
              <section className="cp-empty">
                <Logo />
                <h2>{filter === '收藏' && !saved.length ? '還沒有收藏夥伴' : '這裡沒有符合條件的夥伴'}</h2>
                <p>回到介紹頁，點愛心就能把喜歡的夥伴留下來。</p>
                <button className="cp-primary" onClick={() => match()}>
                  看全部夥伴
                  <ArrowRight size={18} />
                </button>
              </section>
            )}
          </>
        )}
      </div>
      <footer>
        <span role="status">{notice || '台北 · 適居小動物中途之家'}</span>
        <span>展示版 · 動物及預約皆為模擬</span>
      </footer>
      {page === 'match' && <Match home={home} apply={match} close={close} />}
      {page === 'guide' && <Guide close={close} />}
      {page === 'schedule' && proposed && (
        <Schedule
          key={proposed.id}
          current={visit}
          pet={proposed}
          close={close}
          book={(v) => {
            save(schedule(family, v))
            panel('created')
          }}
        />
      )}
      {(page === 'visit' || page === 'created') && (
        <Visit
          current={visit}
          close={close}
          created={page === 'created'}
          record={history.length ? () => record(history[0].id) : undefined}
          change={() => panel('schedule', visit!.pet)}
          arrive={() => {
            save(arrive(family, current!.id))
            record()
          }}
          remove={() => {
            save(finish(family, current!.id, '取消預約'))
            close()
            setNotice('已取消預約')
          }}
        />
      )}
    </main>
  )
}
