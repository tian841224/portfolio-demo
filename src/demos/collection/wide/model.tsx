import { jump } from '../../WideView.tsx'
import type { Brand } from '../catalog.ts'
import { stories } from '../stories.ts'
import { readings } from '../reading.ts'
import { Sketch } from '../Sketch.tsx'

export const num = (n: number) => String(n + 1).padStart(2, '0')
export function makeBook(brand: Brand) {
  const { slug, mark, guideTitle } = brand
  const story = stories[slug]
  const { guide, entries, essay } = readings[slug]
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
  const journal = (name: string) => (
    <button className="open-journal" onClick={() => jump('story')}>
      {name}
    </button>
  )
  const visit = (name: string) => (
    <button className="open-visit" onClick={() => jump('info')}>
      {name}
    </button>
  )
  const index = (name = guideTitle) => (
    <button className="open-index" onClick={() => jump('guide')}>
      {name}
    </button>
  )
  return {
    ...story,
    mark,
    guide,
    guideTitle,
    entries,
    essay,
    slug,
    jump,
    img,
    journal,
    visit,
    index,
    sketch: <Sketch slug={slug} />,
  }
}
export type Props = { b: ReturnType<typeof makeBook> }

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
