import { Visit } from '../visit/Visit.tsx'
import type { CSSProperties, ComponentType } from 'react'
import { Continuation } from './Continuation.tsx'
import type { Brand, Slug } from '../catalog.ts'
import { makeBook, type Props } from './model.tsx'
import './base.css'
import { Nagi, Rouge } from './dining.tsx'
import { Crux, Tide } from './sport.tsx'
import { Relay, Desk } from './company.tsx'
import { Hours } from './objects.tsx'
import { Muse, Blue } from './culture.tsx'
import { Ridge, Sail } from './travel.tsx'
import { Paws, Vow, Still, Note } from './life.tsx'

const layouts: Record<Slug, ComponentType<Props>> = {
  nagi: Nagi,
  rouge: Rouge,
  crux: Crux,
  tide: Tide,
  relay: Relay,
  desk: Desk,
  hours: Hours,
  muse: Muse,
  blue: Blue,
  ridge: Ridge,
  sail: Sail,
  paws: Paws,
  vow: Vow,
  still: Still,
  note: Note,
}

export function Wide({ brand, style }: { brand: Brand; style: CSSProperties }) {
  const b = makeBook(brand)
  const View = layouts[brand.slug]
  return (
    <div className="wide" style={style}>
      <main aria-label={brand.name}>
        <div className={'spread wide-' + brand.slug} id="edition" tabIndex={-1}>
          <View b={b} />
        </div>
        <Continuation b={b} />
        <Visit brand={brand} />
      </main>
    </div>
  )
}
