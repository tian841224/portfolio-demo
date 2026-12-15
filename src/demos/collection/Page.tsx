import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useLocation } from 'react-router'
import { MotionConfig } from 'motion/react'
import { Contact, Reveal, scrollTo } from '../shared.tsx'
import { Wordmark } from './Preview.tsx'
import { photo, type Brand } from './catalog.ts'
import { stories } from './stories.ts'
import { readings } from './reading.ts'
import { Sketch } from './Sketch.tsx'
import './edition.css'
import './reading.css'

function startsWithGuide({ slug }: Brand) {
  const { layout } = readings[slug]
  return layout === 'timeline' || layout === 'index'
}

function Hero({ brand }: { brand: Brand }) {
  const { slug, format, industry, name, mark } = brand
  const { series, title, cover, detail, subject, place } = stories[slug]
  const [slide, setSlide] = useState(false)
  const gallery = format === 'gallery'
  const press = format === 'press'
  const poster = format === 'poster'
  const marquee = format === 'marquee'
  const guideLink = <button onClick={() => scrollTo('guide')}>{brand.guideTitle}</button>
  const guideFirst = startsWithGuide(brand)
  const image = <figure className="ed-visual">
    <img key={String(slide)} alt={slide ? detail : cover} src={photo(slug, slide ? 'detail' : 'cover')} fetchPriority="high" />
    {gallery && <button aria-label="切換情境照" onClick={() => setSlide(!slide)}>{slide ? '02' : '01'} / 02　→</button>}
  </figure>

  return (
    <header className="ed-hero">
      <nav aria-label={name}>
        {press ? <span className="ed-kicker">{series}</span> : <Wordmark brand={brand} />}
        {guideFirst && guideLink}
        <button className="ed-story-link" onClick={() => scrollTo('story')}>{brand.features[0]}</button>
        {!guideFirst && guideLink}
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
          <button aria-label="往下看介紹" onClick={() => scrollTo('reading')}>↓</button>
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

function Feature({ brand }: { brand: Brand }) {
  const { slug, name } = brand
  const { essay: [heading, opening, detail] } = readings[slug]
  return (
    <section className="ed-feature" aria-labelledby="feature-title">
      <Reveal className="ed-illustration"><Sketch slug={slug} /></Reveal>
      <Reveal className="ed-prose">
        <p className="ed-kicker">{name}　／　{stories[slug].place}</p>
        <h2 id="feature-title">{heading}</h2>
        <p>{opening}</p>
        <p>{detail}</p>
      </Reveal>
    </section>
  )
}

function Guide({ brand }: { brand: Brand }) {
  const { guide: [subtitle, introduction], entries, layout } = readings[brand.slug]
  return (
    <section id="guide" className={'ed-guide ed-' + layout} aria-labelledby="guide-title">
      <Reveal className="ed-guide-heading">
        <p className="ed-kicker" lang="en">{subtitle}</p>
        <h2 id="guide-title">{brand.guideTitle}</h2>
        <p>{introduction}</p>
      </Reveal>
      <div className="ed-entries">
        {entries.map(([label, name, copy]) => (
          <Reveal className="ed-entry" key={name}>
            <span>{label}</span>
            <h3>{name}</h3>
            <p>{copy}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Reading({ brand }: { brand: Brand }) {
  const { info: [title, facts] } = readings[brand.slug]
  const guideFirst = startsWithGuide(brand)
  return (
    <main id="reading">
      {guideFirst ? <Guide brand={brand} /> : <Feature brand={brand} />}
      <Chapters brand={brand} />
      {guideFirst ? <Feature brand={brand} /> : <Guide brand={brand} />}
      <section className="ed-facts" aria-labelledby="info-title">
        <h2 id="info-title">{title}</h2>
        <dl>
          {Object.entries(facts).map(([key, value]) => (
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </section>
    </main>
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
