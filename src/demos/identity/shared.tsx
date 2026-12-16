import { jump, useWide } from '../WideView.tsx'
import './showroom.css'
import { useEffect, type ReactNode } from 'react'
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
            <footer className="show-address" id="contact" tabIndex={-1}>
              <Wordmark brand={brand} />
              <Contact brand={brand} address={addresses[brand]} note={note + '　／　品牌資訊為示意'} />
              <button onClick={() => jump('site-top')}>回頁首　↑</button>
            </footer>
          </main>
        </div>
      </MotionConfig>
    )
  }
  return { wide, link, contact, page }
}
