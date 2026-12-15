import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router'
import { MotionConfig } from 'motion/react'
import { Contact, Reveal, scrollTo } from '../shared.tsx'
import { Wordmark } from './Preview.tsx'
import { photo, type Brand } from './catalog.ts'
import { stories } from './stories.ts'
import './edition.css'

function Hero({ brand }: { brand: Brand }) {
  const { slug, format, industry, name, mark } = brand
  const { series, title, cover, detail, subject, place } = stories[slug]
  const [slide, setSlide] = useState(false)
  const gallery = format === 'gallery'
  const press = format === 'press'
  const poster = format === 'poster'
  const marquee = format === 'marquee'
  const image = <figure className="ed-visual">
    <img key={String(slide)} alt={slide ? detail : cover} src={photo(slug, slide ? 'detail' : 'cover')} fetchPriority="high" />
    {gallery && <button aria-label="切換情境照" onClick={() => setSlide(!slide)}>{slide ? '02' : '01'} / 02　→</button>}
  </figure>

  return (
    <header className="ed-hero">
      <nav aria-label={name}>
        {press ? <span className="ed-kicker">{series}</span> : <Wordmark brand={brand} />}
        <button onClick={() => scrollTo('story')}>{brand.features[0]}</button>
        <button onClick={() => scrollTo('contact')}>聯絡資訊</button>
      </nav>
      <div className="ed-stage">
        {press && <div className="ed-mast" aria-hidden>{mark}</div>}
        {marquee && <div className="ed-show" aria-hidden>{series}</div>}
        {image}
        {format === 'collage' && <img className="ed-inset" alt={detail} src={photo(slug, 'detail')} />}
        <div className="ed-heading">
          {!marquee && <p className="ed-kicker">{press ? place : series}</p>}
          <h1>{poster && <span aria-hidden>{series}</span>}{title}</h1>
          <p className="ed-subject">{subject}</p>
        </div>
        {!press && <div className="ed-caption">
          <span>{place}</span><span>{industry[0]}</span>
          <button aria-label="往下看介紹" onClick={() => scrollTo('story')}>↓</button>
        </div>}
      </div>
    </header>
  )
}

function Chapters({ brand }: { brand: Brand }) {
  const { slug } = brand
  const { chapters, detail, series } = stories[slug]
  return (
    <section className="ed-story" id="story" aria-label="品牌介紹">
      <Reveal className="ed-detail"><img src={photo(slug, 'detail')} alt={detail} loading="lazy" /></Reveal>
      <div className="ed-copy">
        <p className="ed-kicker">{series}</p>
        {chapters.map(([title, copy]) => (
          <div className="ed-chapter" key={title}>
            <h2>{title}</h2>
            <p>{copy}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function makePage(brand: Brand) {
  const { slug, format } = brand
  const [paper, ink, accent, contrast] = stories[slug].palette
  const variables = { '--paper': paper, '--ink': ink, '--accent': accent, '--contrast': contrast } as CSSProperties
  return function Edition() {
    const { state } = useLocation()
    useEffect(() => { document.documentElement.scrollTop = 0 }, [])
    const back = (label: string) => <Link to={{ pathname: '/', search: state?.portalSearch }}
      state={state?.portalSearch !== undefined ? { focusDemo: slug + '-01' } : null}>{label}</Link>
    return (
      <MotionConfig reducedMotion="user">
        <div style={variables} id="edition" className={'edition fmt-' + format + ' ed-' + slug}>
          <div className="demo-strip">{back('← 返回展示中心')}<span>品牌與聯絡資訊皆為示意</span></div>
          <Hero brand={brand} />
          <main><Chapters brand={brand} /></main>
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
