import { useState, type ReactNode } from 'react'
import { Contact } from '../../shared.tsx'
import type { Sheet } from '../../WideView.tsx'
import type { Brand } from '../catalog.ts'
import { stories } from '../stories.ts'
import { readings } from '../reading.ts'
import { Sketch } from '../Sketch.tsx'

export const num = (n: number) => String(n + 1).padStart(2, '0')
export function useBook(brand: Brand) {
  const { slug, mark, guideTitle } = brand
  const story = stories[slug]
  const { guide, entries, info, essay } = readings[slug]
  const [sheet, set] = useState<Sheet | null>(null)
  const img = (frame: 'cover' | 'detail' | number, alt?: string) => (
    <img
      key={frame}
      src={
        import.meta.env.BASE_URL +
        'collection/' +
        slug +
        '/' +
        (typeof frame === 'number' ? frame + 1 : frame) +
        '.webp'
      }
      alt={alt ?? (typeof frame === 'number' ? entries[frame][1] : story[frame])}
    />
  )
  const open = (title: string, content: ReactNode, format?: Sheet['format']) => set({ title, content, format })
  const address = <Contact brand={slug} note="品牌與聯絡資訊皆為示意" address={story.address} />
  const facts = (
    <dl className="reading-facts">
      {Object.entries(info[1]).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
  const journal = (name: string, format: Sheet['format'] = 'book') => (
    <button
      className="open-journal"
      onClick={() =>
        open(
          name,
          <article className="wide-story">
            {img('detail')}
            <div>
              <small>
                {story.series}　/　{story.place}
              </small>
              <h2>{essay[0]}</h2>
              <p>{essay[1]}</p>
              <p>{essay[2]}</p>
              {story.chapters.map(([title, text]) => (
                <section key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </section>
              ))}
            </div>
          </article>,
          format,
        )
      }
    >
      {name}
    </button>
  )
  const visit = (name: string, format: Sheet['format'] = 'side') => (
    <button
      className="open-visit"
      title="查看地址與聯絡方式"
      onClick={() =>
        open(
          name,
          <div className="wide-visit">
            <small>
              {mark}　/　{story.place}
            </small>
            <h2>{info[0]}</h2>
            {facts}
            {address}
          </div>,
          format,
        )
      }
    >
      {name}
    </button>
  )
  const index = (name = guideTitle) => (
    <button
      className="open-index"
      onClick={() =>
        open(
          name,
          <div className="wide-visit">
            <small>{guide[0]}</small>
            <h2>{guideTitle}</h2>
            <p>{guide[1]}</p>
            {entries.map(([label, title, copy]) => (
              <section key={title}>
                <h3>
                  {label}　{title}
                </h3>
                <p>{copy}</p>
              </section>
            ))}
          </div>,
        )
      }
    >
      {name}
    </button>
  )
  return {
    ...story,
    mark,
    guide,
    guideTitle,
    entries,
    info,
    essay,
    facts,
    address,
    sheet,
    close: () => set(null),
    open,
    img,
    journal,
    visit,
    index,
    sketch: <Sketch slug={slug} />,
  }
}
export type Props = { b: ReturnType<typeof useBook> }

export function Stepper({
  value,
  count,
  select,
  noun,
}: {
  value: number
  count: number
  select: (index: number) => void
  noun: string
}) {
  return (
    <div className="wide-steps">
      <button aria-label={'上一' + noun} onClick={() => select((value + count - 1) % count)}>
        ←
      </button>
      <span aria-live="polite">
        {num(value)}　/　{num(count - 1)}
      </span>
      <button aria-label={'下一' + noun} onClick={() => select((value + 1) % count)}>
        →
      </button>
    </div>
  )
}
