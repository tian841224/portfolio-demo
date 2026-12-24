import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { ArrowRight, CopyPlus, RotateCcw, Undo2, Redo2 } from 'lucide-react'
import { ids, money } from './cabinet'
import { analyse, invoice, initial, loadStudio, storageKey, type Design } from './planner'
import { Stage, Measure, Edit, Review, type Mode } from './Editor'
import { Offer, Compare, number } from './Pricing'
import './modu.css'
import './studio.css'

const steps = { space: '量空間', edit: '編輯櫃體', check: '安裝檢查', price: '估價單' }
type Page = keyof typeof steps | 'versions'
const pages = Object.keys(steps) as (keyof typeof steps)[]

export default function Modu() {
  const [params, navigate] = useSearchParams()
  const location = useLocation()
  const key = params.get('view') as Page
  const page: Page = key === 'versions' || Object.hasOwn(steps, key) ? key : 'space'
  const [studio, setStudio] = useState(loadStudio)
  const { design, copies } = studio
  const [before, history] = useState<Design[]>([])
  const [after, future] = useState<Design[]>([])
  const [id, pick] = useState('B2')
  const [mode, show] = useState<{ page: Page; mode: Mode }>()
  const [failed, fail] = useState(() => !window.WebGL2RenderingContext)
  const [open, setOpen] = useState(false)
  const [home, setHome] = useState(0)
  const [notice, notify] = useState('')
  const [local, localOnly] = useState(false)
  const { c } = design
  const fit = analyse(design)
  const active = ids(c).includes(id) ? id : ids(c)[0]
  const showing =
    page === mode?.page
      ? mode.mode
      : page === 'check'
        ? fit.gaps[2].margin < 0
          ? 'plan'
          : 'elevation'
        : 'model'
  const changeMode = (m: Mode) => show({ page, mode: m })
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(studio))
      localOnly(false)
    } catch {
      localOnly(true)
    }
  }, [studio])
  useEffect(() => {
    if (notice) {
      const timer = window.setTimeout(() => notify(''), 4000)
      return () => clearTimeout(timer)
    }
  }, [notice])
  useEffect(() => {
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [page])
  function go(next: Page) {
    setOpen(false)
    show(undefined)
    if (page !== next) navigate(next === 'space' ? {} : { view: next }, { state: location.state })
  }
  function choose(value: string) {
    if (page !== 'edit') {
      go('edit')
      show({ page: 'edit', mode: showing })
    }
    setOpen(false)
    pick(value)
  }
  function change(next: Design) {
    if (JSON.stringify(design) === JSON.stringify(next)) return
    history([...before.slice(-39), design])
    future([])
    setStudio({ ...studio, design: next })
    setOpen(false)
  }
  function undo(redo = false) {
    const items = redo ? after : before
    const d = items.at(-1)
    if (!d) return
    history(redo ? [...before, design] : before.slice(0, -1))
    future(redo ? after.slice(0, -1) : [...after, design])
    setStudio({ ...studio, design: d })
    setOpen(false)
    notify(redo ? '已重做' : '已復原')
  }
  function copy() {
    const id = studio.serial + 1
    setStudio({ ...studio, copies: [{ id, design }, ...copies], serial: id })
    notify('已暫存 ' + number(id) + '，可從版本比較。')
  }
  function reset() {
    change(initial)
    setOpen(false)
    pick('B2')
    show(undefined)
    setHome((v) => v + 1)
    notify('已重設目前配置，暫存版本保留。')
  }
  const edit = () => go('edit')
  const check = () => go('check')
  const next = page === 'space' ? 'edit' : page === 'edit' ? 'check' : fit.ok ? 'price' : 'edit'
  return (
    <div className="modu">
      <header>
        <h1>
          <svg viewBox="0 0 40 31" fill="currentColor" aria-hidden="true">
            <path d="M0 0h10v31H0zm15 0h10v31H15zm15 0h10v31H30z" />
          </svg>
          MODU<span>合間</span>
        </h1>
        <nav aria-label="設計步驟">
          {pages.map((view, i) => (
            <button key={view} aria-current={page === view ? 'step' : undefined} onClick={() => go(view)}>
              <span aria-hidden="true">0{i + 1}</span>
              {steps[view]}
              {view === 'check' && !fit.ok && <i aria-hidden="true" title="有衝突" />}
            </button>
          ))}
        </nav>
        <button aria-label="復原" title="復原" onClick={() => undo()} disabled={!before.length}>
          <Undo2 />
        </button>
        <button aria-label="重做" title="重做" onClick={() => undo(true)} disabled={!after.length}>
          <Redo2 />
        </button>
        <button onClick={reset} title="重設目前配置">
          <RotateCcw />
          重設
        </button>
        <button aria-current={page === 'versions' ? 'page' : undefined} onClick={() => go('versions')}>
          版本 {copies.length}
        </button>
      </header>
      {local && (
        <p className="mo-error" role="alert">
          分頁儲存不可用，離開後不會保留變更。
        </p>
      )}
      {page === 'price' ? (
        <Offer design={design} change={change} check={check} edit={edit} copy={copy} />
      ) : page === 'versions' ? (
        <Compare
          design={design}
          copies={copies}
          copy={copy}
          back={edit}
          apply={(d) => {
            change(d)
            edit()
            notify('已套用此版本。')
          }}
          remove={(id) => setStudio({ ...studio, copies: copies.filter((v) => v.id !== id) })}
        />
      ) : (
        <main>
          <Stage
            editing={page === 'edit'}
            design={design}
            mode={showing}
            active={active}
            choose={choose}
            show={changeMode}
            home={home}
            reset={() => setHome((v) => v + 1)}
            open={open}
            failed={failed}
            fail={() => fail(true)}
          />
          <aside className="mo-inspector">
            <div key={page} className={'mo-part mo-' + page + '-part'}>
              {page === 'space' ? (
                <Measure
                  design={design}
                  room={(space) => change({ ...design, space })}
                  select={(c) => change({ ...design, c })}
                  edit={check}
                  alert={notify}
                />
              ) : page === 'edit' ? (
                <Edit
                  spec={c}
                  active={active}
                  choose={choose}
                  change={(c) => change({ ...design, c })}
                  plan={showing !== 'model' || failed}
                  open={open}
                  setOpen={setOpen}
                />
              ) : (
                <Review design={design} change={change} show={changeMode} measure={() => go('space')} />
              )}
            </div>
            <div className="mo-total">
              <strong>NT$ {money(invoice(design).total)}</strong>
              <button onClick={copy}>
                <CopyPlus />
                暫存比較
              </button>
              <button onClick={() => go(next)}>
                {page === 'space'
                  ? '開始編輯'
                  : page === 'edit'
                    ? '檢查尺寸'
                    : fit.ok
                      ? '查看估價'
                      : '調整櫃體'}
                <ArrowRight />
              </button>
            </div>
          </aside>
        </main>
      )}
      <div className="modu-notice" role="status">
        {notice}
      </div>
    </div>
  )
}
