import { Reader, useWide, type Sheet } from '../WideView.tsx'
import './showroom.css'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { MotionConfig } from 'motion/react'
import { Contact, scrollTo } from '../shared.tsx'
import { Wordmark, type Brand } from './brands.tsx'
import './shared.css'

export { Reveal, scrollTo } from '../shared.tsx'
export { Wordmark, photo } from './brands.tsx'

const addresses: Record<Brand, string> = {
  brasa: '台北市大安區炭木巷 15 號',
  luma: '屏東縣恆春鎮澄海路 9 號',
  pace: '台北市大同區河堤巷 17 號',
  aoba: '台中市西區青禾路 16 號',
  hanahi: '台南市中西區枝日巷 6 號',
  arc: '台北市內湖區弧線路 11 號',
}

export function Site({ brand, children, note }: { brand: Brand; children: ReactNode; note: string }) {
  const { state } = useLocation()
  useEffect(() => {
    document.documentElement.scrollTop = 0
  }, [])
  return (
    <MotionConfig reducedMotion="user">
      <div className={'identity ' + brand} id="site-top">
        {children}
        <footer id="contact" className="id-footer">
          <Wordmark brand={brand} />
          <Contact brand={brand} address={addresses[brand]} note={note + '　／　品牌資訊為示意'} />
          <Link
            to={{ pathname: '/', search: state?.portalSearch }}
            state={state?.portalSearch !== undefined ? { focusDemo: brand + '-01' } : null}
          >
            返回展示中心
          </Link>
          <button onClick={() => scrollTo('site-top')}>回頁首 ↑</button>
        </footer>
      </div>
    </MotionConfig>
  )
}

export function useShowroom(brand: Brand, note: string) {
  const wide = useWide()
  const [sheet, set] = useState<Sheet | null>(null)
  useEffect(() => {
    if (!wide) set(null)
    else document.documentElement.scrollTop = 0
  }, [wide])
  function link(title: string, content: ReactNode, format: Sheet['format'] = 'side') {
    return (
      <button
        className="open-journal"
        onClick={() => set({ title, content: <article className="feature">{content}</article>, format })}
      >
        {title}
      </button>
    )
  }
  function contact(title: string) {
    return (
      <button
        className="open-visit"
        onClick={() =>
          set({
            title,
            format: 'slip',
            content: (
              <article className="feature">
                <Wordmark brand={brand} />
                <Contact brand={brand} address={addresses[brand]} note={note + '　／　品牌資訊為示意'} />
              </article>
            ),
          })
        }
      >
        {title}
      </button>
    )
  }
  function page(children: ReactNode) {
    return (
      <div className={'showroom show-' + brand}>
        <main>{children}</main>
        {sheet && <Reader id={brand + '-01'} sheet={sheet} close={() => set(null)} />}
      </div>
    )
  }
  return { wide, link, contact, page }
}
