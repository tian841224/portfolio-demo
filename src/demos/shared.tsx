import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

// HashRouter 佔用了網址的 #，頁內跳轉改用捲動
export const scrollTo = (id: string) => {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView?.({ behavior: reduced ? 'auto' : 'smooth' })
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

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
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

// 頁內目錄只負責跳轉，不攔截背景的捲動與點擊。
export function useContents() {
  const [expanded, setExpanded] = useState(false)
  const rail = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!expanded) return
    const hide = () => setExpanded(false)
    const outside = (e: Event) => {
      if (!rail.current?.contains(e.target as Node)) hide()
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        hide()
        trigger.current?.focus({ preventScroll: true })
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    window.addEventListener('scroll', hide, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
      window.removeEventListener('scroll', hide)
    }
  }, [expanded])
  return { expanded, setExpanded, rail, trigger }
}
