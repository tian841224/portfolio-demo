import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'

// HashRouter 佔用了網址的 #，頁內跳轉改用捲動
export const scrollTo = (id: string) => {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
}

// 示範品牌僅列出地址與保留網域信箱，不導向實際商家。
export function Contact({ brand, address, note }: { brand: string; address: string; note?: string }) {
  return (
    <address className="brand-contact" aria-label="聯絡資訊（示意）">
      <span>{address}</span>
      {note && <span>{note}</span>}
      <span>hello@{brand}.example</span>
    </address>
  )
}

export const pill =
  'inline-flex h-14 cursor-pointer items-center justify-center rounded-full px-9 text-lg font-medium motion-safe:transition motion-safe:hover:scale-105'

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export type OpenDialog = (event: MouseEvent<HTMLButtonElement>, message: string, title?: string) => void

/** 展示版的說明彈窗：Esc 關閉、焦點回到原按鈕 */
export function useDemoDialog(buttonClass: string, textClass: string) {
  const [dialog, setDialog] = useState<{ message: string; title?: string } | null>(null)
  const trigger = useRef<HTMLButtonElement | null>(null)
  const confirm = useRef<HTMLButtonElement | null>(null)

  const openDialog: OpenDialog = (event, message, title) => {
    trigger.current = event.currentTarget
    setDialog({ message, title })
  }
  const closeDialog = () => {
    setDialog(null)
    trigger.current?.focus()
  }

  // 焦點可能因點擊空白處移到 body，按鍵要掛在 document
  useEffect(() => {
    if (!dialog) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDialog()
      // 彈窗只有一個按鈕：Tab 一律停在它上面，焦點不跑到背後頁面
      if (event.key === 'Tab') {
        event.preventDefault()
        confirm.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [dialog])

  const dialogElement = dialog && (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-6 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-label={dialog.title ?? '展示版說明'} className={`demo-modal flex max-w-sm flex-col items-center gap-5 rounded-3xl bg-white p-8 text-center ${textClass}`}>
        {dialog.title && <strong className="text-xl">{dialog.title}</strong>}
        <p className="text-lg">{dialog.message}</p>
        <button ref={confirm} type="button" autoFocus className={`${pill} ${buttonClass}`} onClick={closeDialog}>
          知道了
        </button>
      </div>
    </div>
  )

  return { openDialog, dialogElement }
}
