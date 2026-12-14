import { motion } from 'motion/react'
import type { ReactNode } from 'react'

// 照片放在 public/salon/，相對路徑才能部署在子目錄
export const photo = (file: string) => `${import.meta.env.BASE_URL}salon/${file}`

// HashRouter 佔用了網址的 #，頁內跳轉改用捲動
export const scrollTo = (id: string) => {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
}

export const pill =
  'inline-flex h-14 cursor-pointer items-center justify-center rounded-full px-9 text-lg font-medium motion-safe:transition motion-safe:hover:scale-105'
export const eyebrow = 'text-center text-[clamp(24px,3vw,34px)] font-light tracking-[6px]'

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
