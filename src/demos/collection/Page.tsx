import { useEffect, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router'
import { MotionConfig } from 'motion/react'
import { Contact, scrollTo } from '../shared.tsx'
import { Wordmark } from './Preview.tsx'
import { type Brand } from './catalog.ts'
import { stories } from './stories.ts'
import { Front } from './Front.tsx'
import { Reading } from './Reading.tsx'
import './edition.css'
import './fronts.css'
import './reading.css'

export function makePage(brand: Brand) {
  const { slug } = brand
  const [paper, ink, accent, contrast] = stories[slug].palette
  const variables = { '--paper': paper, '--ink': ink, '--accent': accent, '--contrast': contrast } as CSSProperties
  return function Edition() {
    const { state } = useLocation()
    useEffect(() => { document.documentElement.scrollTop = 0 }, [])
    const back = (label: string) => <Link to={{ pathname: '/', search: state?.portalSearch }}
      state={state?.portalSearch !== undefined ? { focusDemo: slug + '-01' } : null}>{label}</Link>
    return (
      <MotionConfig reducedMotion="user">
        <div style={variables} id="edition" className={'edition ed-' + slug}>
          <div className="demo-strip">{back('← 返回展示中心')}<span>品牌與聯絡資訊皆為示意</span></div>
          <Front brand={brand} />
          <Reading brand={brand} />
          <footer id="contact">
            <Wordmark brand={brand} />
            <Contact brand={slug} address={stories[slug].address} />
            {back('返回展示中心')}
            <button onClick={() => scrollTo('edition')}>回頁首 ↑</button>
          </footer>
        </div>
      </MotionConfig>
    )
  }
}
