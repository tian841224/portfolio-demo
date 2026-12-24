import { ArrowLeft, ArrowRight, Check, CirclePlus, Minus, Pencil, Plus, Undo2, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState, type Touch } from 'react'
import { no, numberOf, photos } from './photos'
import { changeClip, makeClip, pinLabel, replaceClips, toggleClip, uses, type Clip, type Pin } from './studio'
import type { Scope } from './Linmu'

type ViewerProps = {
  id: number
  ids: number[]
  clip?: Clip
  edit: boolean
  toggle: () => void
  close: () => void
  choose: (id: number) => void
  save: (c: Clip) => void
}
const bounded = (n: number) => Math.min(100, Math.max(0, Math.round(n)))
export function Viewer({ id, ids, clip, edit, toggle, choose, close, save }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const touch = useRef<Touch | null>(null)
  const photo = photos[id],
    project = photo.project,
    index = ids.indexOf(id)
  const [draft, setDraft] = useState<Clip | null>(edit ? (clip ?? makeClip(id)) : null)
  const [notes, write] = useState(false)
  const [discard, ask] = useState(false)
  const keep = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    if (discard) keep.current?.focus()
  }, [discard])
  const step = (delta: number) => {
    if (!draft) choose(ids[(index + delta + ids.length) % ids.length])
  }
  const patch = (changes: Partial<Clip>) => {
    if (draft) setDraft({ ...draft, ...changes })
  }
  const pin = (draft ?? clip)?.pin
  const dirty = !!draft && JSON.stringify(draft) !== JSON.stringify(clip ?? makeClip(id))
  const dismiss = () => {
    if (dirty) ask(true)
    else close()
  }
  useLayoutEffect(() => {
    const el = dialog.current!
    if (el.showModal) el.showModal()
    else el.setAttribute('open', '')
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = overflow
      el.close?.()
    }
  }, [])
  const image = <img key={id} src={photo.src} alt={photo.alt} draggable={false} />
  const point = pin && <i className="lm-spot" style={{ left: pin[0] + '%', top: pin[1] + '%' }} />
  const hasPanel = !!(notes || draft)
  return (
    <dialog
      ref={dialog}
      className="lm-viewer"
      aria-label="大圖選片"
      data-panel={hasPanel}
      onCancel={(e) => {
        e.preventDefault()
        if (discard) ask(false)
        else dismiss()
      }}
      onKeyDown={(e) => {
        if (!draft && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault()
          step(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      <header>
        <button onClick={dismiss} aria-label="關閉作品">
          <X />
          關閉
        </button>
        {!draft && (
          <div>
            <button aria-label="上一張" disabled={ids.length === 1} onClick={() => step(-1)}>
              <ArrowLeft />
            </button>
            <span>
              {no(index + 1)} / {no(ids.length)}
            </span>
            <button aria-label="下一張" disabled={ids.length === 1} onClick={() => step(1)}>
              <ArrowRight />
            </button>
          </div>
        )}
        {!draft ? (
          <button className="lm-toggle" aria-pressed={!!clip} onClick={toggle}>
            {clip ? <Check /> : <Plus />}
            {clip ? '已選片' : '加入選片夾'}
          </button>
        ) : (
          <span>註記　／　{photo.title}</span>
        )}
      </header>
      <div className="lm-viewport">
        <div
          className="lm-image"
          onTouchStart={(e) => (touch.current = e.touches.length === 1 ? e.touches[0] : null)}
          onTouchEnd={(e) => {
            const t = touch.current
            touch.current = null
            if (!t || draft) return
            const dx = e.changedTouches[0].clientX - t.clientX,
              dy = e.changedTouches[0].clientY - t.clientY
            if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1)
          }}
        >
          {draft ? (
            <button
              type="button"
              aria-label="指定照片註記位置"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                patch({
                  pin: e.detail
                    ? [
                        bounded(((e.clientX - rect.left) / rect.width) * 100),
                        bounded(((e.clientY - rect.top) / rect.height) * 100),
                      ]
                    : [50, 50],
                })
              }}
              onKeyDown={(e) => {
                if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
                e.preventDefault()
                const [x, y] = pin ?? [50, 50]
                patch({
                  pin: [
                    bounded(x + Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')),
                    bounded(y + Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')),
                  ],
                })
              }}
            >
              {image}
              {point}
            </button>
          ) : (
            <div>
              {image}
              {point}
            </div>
          )}
        </div>
        {draft ? (
          <section className="lm-form">
            <h2>選片註記</h2>
            <p>點照片標出要參考的細節，可用方向鍵微調。</p>
            {pin && (
              <button onClick={() => patch({ pin: null })} aria-label={'移除位置・' + pinLabel(pin)}>
                <X size={16} />
                <span aria-live="polite">{pinLabel(pin)}</span>
              </button>
            )}
            <label>
              版面用途
              <select value={draft.usage} onChange={(e) => patch({ usage: e.target.value })}>
                {uses.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </label>
            <label>
              註記
              <textarea
                maxLength={160}
                placeholder="例：保留領口光澤，左側留標題空間"
                value={draft.note}
                onChange={(e) => patch({ note: e.target.value })}
              />
            </label>
            <label className="lm-checkbox">
              <input
                type="checkbox"
                checked={draft.final}
                onChange={(e) => patch({ final: e.target.checked })}
              />
              定稿並附在委託上
            </label>
            {discard ? (
              <div className="lm-confirm">
                <p>註記還沒儲存。</p>
                <button ref={keep} onClick={() => ask(false)}>
                  繼續編輯
                </button>
                <button onClick={close}>捨棄並離開</button>
              </div>
            ) : (
              <div className="lm-buttons">
                <button
                  onClick={() => {
                    setDraft(null)
                    write(false)
                  }}
                >
                  取消
                </button>
                <button
                  className="lm-action"
                  onClick={() => {
                    save(draft)
                    close()
                  }}
                >
                  {clip ? '儲存註記' : '存入選片夾'}
                  <Check size={17} />
                </button>
              </div>
            )}
          </section>
        ) : (
          notes && (
            <section key={id}>
              <small>
                {photo.genre}　/　{project.city}　/　{project.year}
              </small>
              <h2>{project.name}</h2>
              <p>{project.brief}</p>
              <p>{photo.note}</p>
              <code>{photo.exposure}</code>
              {clip && (
                <p>
                  {clip.usage}　／　{clip.final ? '已定稿' : '候選'}
                  <br />
                  {clip.note}
                </p>
              )}
            </section>
          )
        )}
      </div>
      {!draft && (
        <footer>
          <h2 aria-live="polite">
            {photo.title} <i>{photo.en}</i>
          </h2>
          <button aria-expanded={notes} onClick={() => write(!notes)}>
            拍攝筆記 {notes ? <Minus size={16} /> : <Plus size={16} />}
          </button>
          <button onClick={() => setDraft(clip ?? makeClip(id))}>
            <Pencil size={16} />
            註記
          </button>
        </footer>
      )}
    </dialog>
  )
}
type Open = (s: { ids: number[]; id: number; edit: boolean }) => void
export function Picks({ d, set, go, open }: Scope & { open: Open }) {
  const { picks, groups } = d
  const current = groups.findIndex((g) => JSON.stringify(g) === JSON.stringify(picks))
  const count = picks.filter((c) => c.final).length
  const [confirm, ask] = useState(false)
  function edit(id: number, edit = false) {
    open({ id, edit, ids: picks.map((c) => c.id) })
  }
  return (
    <section className="lm-page">
      <div className="lm-bar">
        <h1>選片夾</h1>
        <button onClick={() => go('proof')}>
          <CirclePlus size={17} />
          再挑照片
        </button>
      </div>
      <p className="lm-help">在大圖指定註記位置，委託只附上標為定稿的參考照片。</p>
      <div className="lm-layout">
        <div>
          <div className="lm-buttons lm-tools">
            {!!picks.length && <button onClick={() => set(replaceClips(d, []))}>清空選片</button>}
            {d.previous && (
              <button onClick={() => set({ ...d, picks: d.previous!, previous: null })}>
                <Undo2 size={16} />
                復原選片
              </button>
            )}
            {!!picks.length && count < picks.length && (
              <button
                onClick={() =>
                  set(
                    replaceClips(
                      d,
                      picks.map((c) => ({ ...c, final: true })),
                    ),
                  )
                }
              >
                全部定稿
              </button>
            )}
          </div>
          {!picks.length && <p>選片夾目前沒有照片，可先挑選作品或直接提出拍攝需求。</p>}
          <ul>
            {picks.map((c) => {
              const p = photos[c.id]
              return (
                <li key={c.id}>
                  <button className="lm-small" aria-label={'放大觀看・' + p.title} onClick={() => edit(c.id)}>
                    <img src={p.src} alt={p.alt} />
                  </button>
                  <div>
                    <strong>
                      {numberOf(p)}　{p.title}
                    </strong>
                    <small>
                      {p.project.name}　／　{c.usage}
                    </small>
                    {c.note && <p>{c.note}</p>}
                    {c.pin && <small>{pinLabel(c.pin)}</small>}
                  </div>
                  <div className="lm-buttons">
                    <button aria-label={'註記・' + p.title} onClick={() => edit(c.id, true)}>
                      <Pencil size={15} />
                      註記
                    </button>
                    <button
                      className="lm-final"
                      aria-pressed={c.final}
                      aria-label={'定稿・' + p.title}
                      onClick={() => set(changeClip(d, { ...c, final: !c.final }))}
                    >
                      {c.final && <Check size={15} />}定稿
                    </button>
                    <button aria-label={'移除・' + p.title} onClick={() => set(toggleClip(d, c.id))}>
                      <X size={18} />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
        <aside className="lm-form">
          <h2>
            定稿 {no(count)}
            <small>共 {no(picks.length)} 張</small>
          </h2>
          {!!groups.length && (
            <label>
              套用選片組
              <select
                value={current}
                onChange={(e) => {
                  set(replaceClips(d, groups[Number(e.target.value)]))
                  ask(false)
                }}
              >
                <option disabled value={-1}>
                  選擇已存的組合
                </option>
                {groups.map((g, i) => (
                  <option key={i} value={i}>
                    第 {i + 1} 組　{g.map((c) => photos[c.id].title).join('、')}
                  </option>
                ))}
              </select>
            </label>
          )}
          {current === -1 && !!picks.length && (
            <button
              onClick={() => {
                set({ ...d, groups: [...groups, picks] })
                ask(false)
              }}
            >
              <Plus size={17} />
              存為選片組
            </button>
          )}
          {current !== -1 &&
            (confirm ? (
              <div className="lm-buttons">
                <button onClick={() => ask(false)}>保留</button>
                <button
                  onClick={() => {
                    set({ ...d, groups: groups.filter((_, i) => current !== i) })
                    ask(false)
                  }}
                >
                  確認刪除這組
                </button>
              </div>
            ) : (
              <button onClick={() => ask(true)}>刪除這組</button>
            ))}
          <p>選片組包含每張照片的用途、註記與定稿狀態，僅存於這個分頁。</p>
          <button className="lm-action" onClick={() => go('brief')}>
            拍攝委託
            <ArrowRight size={18} />
          </button>
        </aside>
      </div>
    </section>
  )
}
