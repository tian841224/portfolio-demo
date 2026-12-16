import { Contact } from '../../shared.tsx'
import { jump } from '../../WideView.tsx'
import { photo, type Brand, type Slug } from '../catalog.ts'
import { readings } from '../reading.ts'
import { stories } from '../stories.ts'
import { Sketch } from '../Sketch.tsx'
import './visit.css'
import { arts } from './arts.tsx'
import { hospitality } from './hospitality.tsx'
import { outdoors } from './outdoors.tsx'
import { work } from './work.tsx'

const layouts = { ...arts, ...hospitality, ...outdoors, ...work } satisfies Record<
  Slug,
  (props: Parts) => React.JSX.Element
>

// 保留資料原文與閱讀順序。排版可強調其中的時刻或數值，避免另存一份時間表。
function parts({ slug, mark }: Brand) {
  const [title, facts] = readings[slug].info
  const entries = Object.entries(facts)
  const story = stories[slug]
  const fact = (index: 0 | 1 | 2) => {
    const [label, text] = entries[index]
    return (
      <div className="visit-point">
        <dt>{label}</dt>
        <dd>
          {typeof text === 'string' ? (
            text
          ) : (
            <>
              {text[0]} <strong>{text[1]}</strong> {text[2]}
            </>
          )}
        </dd>
      </div>
    )
  }
  return {
    title: <h2 id="visit-title">{title}</h2>,
    mark: <span className="visit-name">{mark}</span>,
    contact: (
      <div id="contact">
        <Contact brand={slug} address={story.address + '（示意）'} />
      </div>
    ),
    top: (
      <button className="visit-top" onClick={() => jump('edition')}>
        回頁首 ↑
      </button>
    ),
    sketch: <Sketch slug={slug} />,
    pic: (key: 'cover' | 'detail') => <img loading="lazy" src={photo(slug, key)} alt={story[key]} />,
    fact,
  }
}
export type Parts = ReturnType<typeof parts>

export function Visit({ brand }: { brand: Brand }) {
  const Layout = layouts[brand.slug]
  return (
    <section id="info" className={'visit visit-' + brand.slug} tabIndex={-1} aria-labelledby="visit-title">
      <Layout {...parts(brand)} />
    </section>
  )
}
