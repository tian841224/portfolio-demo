import type { ReactNode } from 'react'
import { Reveal } from '../shared.tsx'
import { photo, type Brand } from './catalog.ts'
import { stories } from './stories.ts'
import { readings } from './reading.ts'
import { Sketch } from './Sketch.tsx'

type Props = { brand: Brand }

function Guide({ brand }: Props) {
  const { guide: [subtitle, intro], entries, layout } = readings[brand.slug]
  return <section id="guide" className={'ed-guide ed-' + layout} aria-labelledby="guide-title">
    <div className="guide-title">
      <p className="ed-kicker" lang="en">{subtitle}</p>
      <h2 id="guide-title">{brand.guideTitle}</h2>
      <p>{intro}</p>
    </div>
    <div className="ed-entries">
      {entries.map(([label, name, copy], i) =>
        <article id={'entry-' + i} key={name}><span>{label}</span><h3>{name}</h3><p>{copy}</p></article>)}
    </div>
  </section>
}

function Facts({ brand }: Props) {
  const [heading, details] = readings[brand.slug].info
  return <section id="info" className="ed-facts" aria-labelledby="info-title">
    <h2 id="info-title">{heading}</h2>
    <dl>{Object.entries(details).map(([name, copy]) => <div key={name}><dt>{name}</dt><dd>{copy}</dd></div>)}</dl>
  </section>
}

function Story({ brand }: Props) {
  return <section id="story" className="ed-chapters" aria-label="品牌介紹">
    {stories[brand.slug].chapters.map(([name, text], i) => (
      <article key={name} id={'chapter-' + i}><h2>{name}</h2><p>{text}</p></article>
    ))}
  </section>
}

function Article({ brand }: Props) {
  const [title, lead, copy] = readings[brand.slug].essay
  return <article className="ed-prose">
    <h2>{title}</h2><p>{lead}</p><p>{copy}</p>
  </article>
}

function Spread({ children, treatment = '' }: { children: ReactNode; treatment?: string }) {
  return <div className={treatment ? 'ed-spread ' + treatment : 'ed-spread'}>{children}</div>
}

// 依產業安排讀者最先需要的內容。照片、專文、條目和實用資料可分開編排。
function Composition({ brand }: Props) {
  const { slug } = brand
  const guide = <Guide brand={brand} />
  const facts = <Facts brand={brand} />
  const story = <Story brand={brand} />
  const article = <Article brand={brand} />
  const image = <Reveal className="ed-detail"><img src={photo(slug, 'detail')} alt={stories[slug].detail} loading="lazy" /></Reveal>
  const drawing = <div className="ed-drawing"><Sketch slug={slug} /></div>

  switch (slug) {
    case 'rill':
      return <>
        <Spread treatment="coffee-notes"><div>{drawing}{article}</div>{guide}</Spread>
        <Spread treatment="edge">{image}<div>{story}{facts}</div></Spread>
      </>
    case 'levain':
      return <>{guide}<Spread treatment="flour">{image}<div>{article}{story}</div></Spread><Spread treatment="band">{facts}{drawing}</Spread></>
    case 'nagi':
      return <><Spread treatment="counter-seat">{article}{image}{story}</Spread>{guide}<Spread treatment="quiet">{drawing}{facts}</Spread></>
    case 'rouge':
      return <><Spread treatment="drinks">{image}{guide}</Spread><div className="ed-letter">{drawing}{article}</div><Spread>{story}{facts}</Spread></>
    case 'soma':
      return <><div className="ed-letter">{drawing}{article}</div>{guide}<Spread treatment="soft"><div>{story}{facts}</div>{image}</Spread></>
    case 'crux':
      return <>{guide}<Spread treatment="edge"><div>{facts}{story}</div>{image}</Spread><Spread treatment="band">{article}{drawing}</Spread></>
    case 'velo':
      return <><Spread treatment="route-book">{guide}<div>{drawing}{facts}</div></Spread><Spread treatment="edge">{image}<div>{article}{story}</div></Spread></>
    case 'tide':
      return <><Spread treatment="lesson">{article}{drawing}</Spread><Spread treatment="edge">{guide}{image}</Spread>{story}{facts}</>
    case 'axis':
      return <>{guide}<Spread treatment="counsel"><div>{article}{story}</div>{image}</Spread><Spread treatment="quiet">{facts}{drawing}</Spread></>
    case 'helios':
      return <><Spread treatment="edge">{image}{guide}</Spread>{facts}<Spread>{article}<div>{drawing}{story}</div></Spread></>
    case 'relay':
      return <><Spread treatment="logistics">{guide}{facts}</Spread>{story}<Spread treatment="edge"><div>{drawing}{article}</div>{image}</Spread></>
    case 'desk':
      return <>{guide}<Spread treatment="office-day">{image}<div>{article}{facts}</div></Spread><Spread treatment="band">{drawing}{story}</Spread></>
    case 'hours':
      return <><Spread treatment="mechanism">{image}<div>{article}{guide}</div></Spread>{story}<Spread treatment="quiet">{drawing}{facts}</Spread></>
    case 'form':
      return <><Spread treatment="technical">{drawing}{facts}</Spread><Spread treatment="oak">{guide}{image}</Spread><Spread>{story}{article}</Spread></>
    case 'scent':
      return <><div className="ed-letter">{article}</div><Spread treatment="essences">{image}{guide}</Spread><Spread><div>{drawing}{facts}</div>{story}</Spread></>
    case 'layer':
      return <><Spread treatment="lookbook">{guide}<div>{article}{story}</div></Spread><Spread treatment="quiet">{facts}{drawing}</Spread></>
    case 'muse':
      return <>{guide}<Spread treatment="edge">{image}<div>{article}{story}</div></Spread><Spread treatment="band">{facts}{drawing}</Spread></>
    case 'blue':
      return <><Spread treatment="liner">{guide}{image}</Spread><Spread treatment="record"><div>{drawing}{article}</div><div>{story}{facts}</div></Spread></>
    case 'folio':
      return <><Spread treatment="folio-pages">{article}<div>{drawing}{story}</div></Spread>{guide}{facts}</>
    case 'clay':
      return <><Spread treatment="kiln">{article}{story}</Spread><Spread treatment="ceramics">{guide}<div>{drawing}{facts}</div></Spread></>
    case 'reel':
      return <>{story}<Spread treatment="projection">{image}<div>{article}{guide}</div></Spread><Spread treatment="band">{drawing}{facts}</Spread></>
    case 'ridge':
      return <><Spread treatment="trail"><div>{drawing}{article}</div>{guide}</Spread>{facts}<Spread treatment="edge">{image}{story}</Spread></>
    case 'sail':
      return <>{guide}<Spread treatment="captain"><div>{article}{story}</div>{image}</Spread><Spread treatment="quiet">{drawing}{facts}</Spread></>
    case 'dawn':
      return <><Spread treatment="sunrise">{drawing}{article}</Spread>{guide}<Spread treatment="edge">{image}<div>{facts}{story}</div></Spread></>
    case 'snow':
      return <><Spread treatment="ski-map">{guide}<div>{drawing}{facts}</div></Spread><Spread treatment="edge"><div>{story}{article}</div>{image}</Spread></>
    case 'paws':
      return <><Spread treatment="grooming">{drawing}{story}</Spread>{guide}<Spread>{article}{facts}</Spread></>
    case 'vow':
      return <><div className="ed-letter">{article}</div><Spread treatment="ceremony">{guide}{image}</Spread>{story}<Spread treatment="quiet">{facts}{drawing}</Spread></>
    case 'still':
      return <>{guide}<Spread treatment="edge">{image}<div>{story}{article}</div></Spread><Spread treatment="band">{facts}{drawing}</Spread></>
    case 'note':
      return <><Spread treatment="score">{guide}{article}</Spread><Spread treatment="edge"><div>{drawing}{story}</div>{image}</Spread>{facts}</>
    case 'tea':
      return <><Spread treatment="tea-field">{article}{drawing}</Spread><Spread treatment="tea-table">{image}{guide}</Spread><Spread>{story}{facts}</Spread></>
  }
}

export function Reading({ brand }: Props) {
  return <main id="reading"><Composition brand={brand} /></main>
}
