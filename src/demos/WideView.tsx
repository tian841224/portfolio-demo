import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import './wide-view.css'

const query = '(min-width: 1000px)'
function listen(notify: () => void) {
  const m = window.matchMedia?.(query)
  m?.addEventListener?.('change', notify)
  return () => m?.removeEventListener?.('change', notify)
}
export function useWide() {
  return useSyncExternalStore(
    listen,
    () => window.matchMedia?.(query).matches ?? false,
    () => false,
  )
}

export type Sheet = { title: string; content: ReactNode; format?: 'side' | 'book' | 'gallery' | 'slip' }

// 原生對話框保留鍵盤焦點，收起時回到剛才操作的地方。
export function Reader({ sheet, close, id }: { sheet: Sheet; close: () => void; id: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { state } = useLocation()
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={sheet.title}
      className={'wide-reader reader-' + (sheet.format ?? 'side')}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <div className="reader-controls">
          <Link
            to={{ pathname: '/', search: state?.portalSearch }}
            state={state?.portalSearch !== undefined ? { focusDemo: id } : null}
          >
            ← 返回展示中心
          </Link>
          <strong>{sheet.title}</strong>
          <button aria-label="關閉" onClick={close}>
            關閉　×
          </button>
        </div>
        <div className="reader-body">{sheet.content}</div>
      </div>
    </dialog>
  )
}
