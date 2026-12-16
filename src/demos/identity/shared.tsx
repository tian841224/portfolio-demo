import { jump, useWide } from '../WideView.tsx'
import './showroom.css'
import { useEffect, type ReactNode } from 'react'
import { Location } from './Location.tsx'
import { MotionConfig } from 'motion/react'
import { type Brand } from './brands.tsx'
import './shared.css'

export { Reveal, scrollTo } from '../shared.tsx'
export { Wordmark, photo } from './brands.tsx'

export function Site({ brand, children }: { brand: Brand; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.scrollTop = 0
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <div className={'identity ' + brand} id="site-top" tabIndex={-1}>
        {children}
        <Location brand={brand} showReturn />
      </div>
    </MotionConfig>
  )
}

export function useShowroom(brand: Brand) {
  const wide = useWide()
  useEffect(() => {
    if (wide) document.documentElement.scrollTop = 0
  }, [wide])
  function link(title: string, id = 'chapter') {
    return (
      <button className="open-journal" onClick={() => jump(id)}>
        {title}
      </button>
    )
  }
  function contact(title: string) {
    return (
      <button className="open-visit" onClick={() => jump('contact')}>
        {title}
      </button>
    )
  }
  function page(front: ReactNode, story: ReactNode, rail?: ReactNode) {
    return (
      <MotionConfig reducedMotion="user">
        <div className={'showroom show-' + brand}>
          {rail}
          <main>
            <div className="show-front" id="site-top" tabIndex={-1}>
              {front}
            </div>
            {story}
            <Location brand={brand} />
          </main>
        </div>
      </MotionConfig>
    )
  }
  return { wide, link, contact, page }
}
