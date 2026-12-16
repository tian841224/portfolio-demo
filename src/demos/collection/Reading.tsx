import { Reveal } from '../shared.tsx'
import { collection, photo, type Brand } from './catalog.ts'
import { stories } from './stories.ts'
import { readings } from './reading.ts'
import { Sketch } from './Sketch.tsx'

type Props = { brand: Brand }

// 照片順序與各站的品項、樓層或時段相同。沒有對應照片的項目保留文字編排。
const illustrated = new Set<Brand['slug']>([
  'soma',
  'crux',
  'desk',
  'scent',
  'layer',
  'muse',
  'clay',
  'ridge',
  'sail',
  'still',
  'paws',
  'rouge',
])

function Guide({ brand }: Props) {
  const {
    guide: [subtitle, intro],
    entries,
  } = readings[brand.slug]
  return (
    <section id="guide" className="ed-guide" aria-labelledby="guide-title">
      <div className="guide-title">
        <p className="ed-kicker" lang="en">
          {subtitle}
        </p>
        <h2 id="guide-title">{brand.guideTitle}</h2>
        <p>{intro}</p>
      </div>
      <div className="ed-entries">
        {entries.map(([label, name, copy], i) => (
          <article id={'entry-' + i} key={name}>
            {illustrated.has(brand.slug) && (
              <img
                src={import.meta.env.BASE_URL + 'collection/' + brand.slug + '/' + (i + 1) + '.webp'}
                alt={name}
                loading="lazy"
              />
            )}
            {brand.slug === 'velo' && <b className="ascent-gain">↗ +{[48, 485, 920][i]} m</b>}
            {brand.slug === 'rill' && <i className="roast-bean" aria-hidden="true" />}
            {brand.slug === 'folio' && (
              <i className="book-spine" aria-hidden="true">
                0{i + 1}
              </i>
            )}
            {brand.slug === 'relay' && <small>KHH　⟶</small>}
            <span>{label}</span>
            <h3>{name}</h3>
            <p>{copy}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function Facts({ brand }: Props) {
  const [heading, details] = readings[brand.slug].info
  return (
    <section id="info" className="ed-facts" aria-labelledby="info-title">
      <h2 id="info-title">{heading}</h2>
      <dl>
        {Object.entries(details).map(([name, copy]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{copy}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Story({ brand }: Props) {
  return (
    <section id="story" className="ed-chapters" aria-label="品牌介紹">
      {stories[brand.slug].chapters.map(([name, text], i) => (
        <article key={name} id={'chapter-' + i}>
          {brand.slug === 'reel' && (
            <>
              <img
                src={import.meta.env.BASE_URL + 'collection/reel/' + (i + 1) + '.webp'}
                alt={name + ' 劇照'}
                loading="lazy"
              />
              <time>{i ? '19:00' : '14:00'}</time>
            </>
          )}
          <h2>{name}</h2>
          <p>{text}</p>
        </article>
      ))}
    </section>
  )
}

function Article({ brand }: Props) {
  const [title, lead, copy] = readings[brand.slug].essay
  return (
    <article className="ed-prose">
      <h2>{title}</h2>
      <p>{lead}</p>
      <p>{copy}</p>
    </article>
  )
}

export function parts(slug: Brand['slug']) {
  const brand = collection.find((item) => item.slug === slug)!
  const story = stories[slug]
  return {
    cover: <img key="cover" src={photo(slug, 'cover')} alt={story.cover} />,
    closeup: <img key="detail" src={photo(slug, 'detail')} alt={story.detail} />,
    guide: <Guide brand={brand} />,
    facts: <Facts brand={brand} />,
    story: <Story brand={brand} />,
    article: <Article brand={brand} />,
    image: (
      <Reveal className="ed-detail">
        <img src={photo(slug, 'detail')} alt={story.detail} loading="lazy" />
      </Reveal>
    ),
    drawing: (
      <div className="ed-drawing">
        <Sketch slug={slug} />
      </div>
    ),
    entries: readings[slug].entries,
    chapters: story.chapters,
    subject: story.subject,
    title: story.title,
    shot: (index: number, alt = readings[slug].entries[index][1]) => (
      <img key={index} src={import.meta.env.BASE_URL + 'collection/' + slug + '/' + (index + 1) + '.webp'} alt={alt} />
    ),
  }
}
