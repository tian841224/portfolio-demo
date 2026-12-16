import { useSyncExternalStore } from 'react'
import { scrollTo } from './shared.tsx'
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

// HashRouter 使用網址的 #。將焦點帶到頁內段落，鍵盤也能在該處繼續閱讀。
export function jump(id: string) {
  document.getElementById(id)?.focus({ preventScroll: true })
  scrollTo(id)
}
