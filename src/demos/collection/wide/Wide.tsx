import type { CSSProperties, ComponentType } from 'react'
import { Reader } from '../../WideView.tsx'
import type { Brand, Slug } from '../catalog.ts'
import { useBook, type Props } from './model.tsx'
import './base.css'
import { Rill, Levain, Nagi, Rouge } from './dining.tsx'
import { Soma, Crux, Velo, Tide } from './sport.tsx'
import { Axis, Helios, Relay, Desk } from './company.tsx'
import { Hours, Form, Scent, Layer } from './objects.tsx'
import { Muse, Blue, Folio, Clay, Reel } from './culture.tsx'
import { Ridge, Sail, Dawn, Snow } from './travel.tsx'
import { Paws, Vow, Still, Note } from './life.tsx'

const layouts: Record<Slug, ComponentType<Props>> = {
  rill: Rill,
  levain: Levain,
  nagi: Nagi,
  rouge: Rouge,
  soma: Soma,
  crux: Crux,
  velo: Velo,
  tide: Tide,
  axis: Axis,
  helios: Helios,
  relay: Relay,
  desk: Desk,
  hours: Hours,
  form: Form,
  scent: Scent,
  layer: Layer,
  muse: Muse,
  blue: Blue,
  folio: Folio,
  clay: Clay,
  reel: Reel,
  ridge: Ridge,
  sail: Sail,
  dawn: Dawn,
  snow: Snow,
  paws: Paws,
  vow: Vow,
  still: Still,
  note: Note,
}

export function Wide({ brand, style }: { brand: Brand; style: CSSProperties }) {
  const b = useBook(brand)
  const View = layouts[brand.slug]
  return (
    <div className="wide" style={style}>
      <main className={'spread wide-' + brand.slug} aria-label={brand.name}>
        <View b={b} />
      </main>
      {b.sheet && <Reader sheet={b.sheet} close={b.close} id={brand.slug + '-01'} />}
    </div>
  )
}
