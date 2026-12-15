import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { MotionConfig } from 'motion/react'
import { scrollTo } from '../shared.tsx'
import { Wordmark, type Brand } from './brands.tsx'
import './shared.css'

export { Reveal, scrollTo, useDemoDialog } from '../shared.tsx'
export { Wordmark, photo } from './brands.tsx'
export const price = (amount: number) => 'NT$ ' + amount.toLocaleString('en-US')

export function Site({ brand, children, note }: { brand: Brand; children: ReactNode; note: string }) {
  const { state } = useLocation()
  useEffect(() => { document.documentElement.scrollTop = 0 }, [])
  return (
    <MotionConfig reducedMotion="user">
      <div className={'identity ' + brand} id="site-top">
        <div className="demo-strip">
          <Link to={{ pathname: '/', search: state?.portalSearch }}>← 返回展示中心</Link>
          <span>展示版，資料不會儲存</span>
        </div>
        {children}
        <footer className="id-footer">
          <Wordmark brand={brand} />
          <small>{note}</small>
          <button onClick={() => scrollTo('site-top')}>回頁首 ↑</button>
        </footer>
      </div>
    </MotionConfig>
  )
}

// 從明天起取兩週，剔除公休日。掛載期間固定日期，避免跨午夜時選項改變。
export function useDays(closed?: number) {
  const [days] = useState(() => {
    const first = new Date()
    return Array.from({ length: 14 }, (_, i) => {
      const date = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i + 1)
      const day = date.getDay()
      return { day, label: `${date.getMonth() + 1}/${date.getDate()}（${'日一二三四五六'[day]}）` }
    }).filter(item => item.day !== closed)
  })
  return days
}

type ChoiceProps = {
  label: string
  options: string[]
  value: number
  onChange: (index: number) => void
}

export function Choices({ label, options, value, onChange }: ChoiceProps) {
  return (
    <div role="group" aria-label={label} className="id-choices">
      {options.map((option, index) => <button key={option} aria-pressed={index === value}
        onClick={() => onChange(index)}>{option}</button>)}
    </div>
  )
}

export function Select({ label, options, value, onChange }: ChoiceProps) {
  return (
    <label className="id-select">{label}
      <select value={value} onChange={event => onChange(Number(event.target.value))}>
        {options.map((option, index) => <option key={option} value={index}>{option}</option>)}
      </select>
    </label>
  )
}
