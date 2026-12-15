import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router'
import { MotionConfig } from 'motion/react'
import { Reveal, scrollTo } from '../shared.tsx'
import { Wordmark } from './Preview.tsx'
import { photo, type Brand, type Slug } from './catalog.ts'
import { stories } from './stories.ts'
import { Basket, Booking, Seats } from './Reservations.tsx'
import { Checklist, Match, Tea, Wedding } from './Guides.tsx'
import { Fit, Freight, Materials, Portrait, Quote, Ride, Solar } from './Estimates.tsx'
import './edition.css'

function Activity({ slug }: { slug: Slug }) {
  switch (slug) {
    case 'rill': case 'rouge': case 'scent': case 'folio': return <Match slug={slug} />
    case 'levain': case 'muse': return <Basket museum={slug === 'muse'} />
    case 'nagi': case 'soma': case 'tide': case 'clay': case 'dawn': case 'note': return <Booking slug={slug} />
    case 'crux': case 'snow': case 'desk': case 'sail': case 'paws': return <Quote slug={slug} />
    case 'blue': case 'reel': return <Seats jazz={slug === 'blue'} />
    case 'axis': case 'ridge': return <Checklist slug={slug} />
    case 'hours': case 'form': return <Materials watch={slug === 'hours'} />
    case 'helios': return <Solar />
    case 'relay': return <Freight />
    case 'velo': return <Ride />
    case 'still': return <Portrait />
    case 'layer': return <Fit />
    case 'vow': return <Wedding />
    case 'tea': return <Tea />
    default: return slug satisfies never
  }
}

function Hero({ brand }: { brand: Brand }) {
  const { slug, format, industry, name, mark } = brand
  const { series, title, cover, detail, action, place } = stories[slug]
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
        <button onClick={() => scrollTo('story')}>{brand.industry[0]}介紹</button>
        <button onClick={() => scrollTo('experience')}>{action} <span aria-hidden>↘</span></button>
      </nav>
      <div className="ed-stage">
        {press && <div className="ed-mast" aria-hidden>{mark}</div>}
        {marquee && <div className="ed-show" aria-hidden>{series}</div>}
        {image}
        {format === 'collage' && <img className="ed-inset" alt={detail} src={photo(slug, 'detail')} />}
        <div className="ed-heading">
          {!marquee && <p className="ed-kicker">{press ? place : series}</p>}
          <h1>{poster && <span aria-hidden>{series}</span>}{title}</h1>
          <button className="ed-cta" onClick={() => scrollTo('experience')}>{action} <span aria-hidden>↗</span></button>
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
  const [selected, setSelected] = useState(0)
  const { chapters, detail, series } = stories[slug]
  return (
    <section className="ed-story" id="story" aria-label="品牌介紹">
      <Reveal className="ed-detail"><img src={photo(slug, 'detail')} alt={detail} loading="lazy" /></Reveal>
      <div className="ed-copy">
        <p className="ed-kicker">{series}</p>
        <div className="ed-chapter" key={selected} aria-live="polite">
          <h2>{chapters[selected][0]}</h2>
          <p>{chapters[selected][1]}</p>
        </div>
        <div className="ed-pager" role="group" aria-label="介紹章節">
          {chapters.map(([title], index) => <button key={title} aria-label={title} aria-pressed={selected === index}
            onClick={() => setSelected(index)}>0{index + 1}</button>)}
        </div>
      </div>
    </section>
  )
}

function Experience({ brand }: { brand: Brand }) {
  const [generation, reset] = useState(0)
  const { action, place } = stories[brand.slug]
  return (
    <section id="experience" className="ed-experience" aria-labelledby="activity-title">
      <div className="ed-aside">
        <p className="ed-kicker">{brand.name}　/　{place}</p>
        <h2 id="activity-title">{action}</h2>
        <button onClick={() => reset(generation + 1)}>重新開始 <span aria-hidden>↻</span></button>
      </div>
      <div className="ed-controls"><Activity key={generation} slug={brand.slug} /></div>
    </section>
  )
}

export function makePage(brand: Brand) {
  const { slug, format } = brand
  const [paper, ink, accent, contrast] = stories[slug].palette
  const variables = { '--paper': paper, '--ink': ink, '--accent': accent, '--contrast': contrast } as CSSProperties
  const firstActivity = ['panel', 'marquee', 'gallery', 'collage', 'poster'].includes(format)
  return function Edition() {
    const { state } = useLocation()
    useEffect(() => { document.documentElement.scrollTop = 0 }, [])
    const back = (label: string) => <Link to={{ pathname: '/', search: state?.portalSearch }}
      state={state?.portalSearch !== undefined ? { focusDemo: slug + '-01' } : null}>{label}</Link>
    return (
      <MotionConfig reducedMotion="user">
        <div style={variables} id="edition" className={'edition fmt-' + format + ' ed-' + slug}>
          <div className="demo-strip">{back('← 返回展示中心')}<span>展示版，資料不會儲存</span></div>
          <Hero brand={brand} />
          <main>
            {firstActivity && <Experience brand={brand} />}
            <Chapters brand={brand} />
            {!firstActivity && <Experience brand={brand} />}
          </main>
          <footer><Wordmark brand={brand} />{back('返回展示中心')}<button onClick={() => scrollTo('edition')}>回頁首 ↑</button></footer>
        </div>
      </MotionConfig>
    )
  }
}
