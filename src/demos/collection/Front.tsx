import type { Slug } from './catalog.ts'
import { Rill, Levain, Nagi, Rouge } from './dining.tsx'
import { Soma, Crux, Velo, Tide } from './sport.tsx'
import { Axis, Helios, Relay, Desk } from './company.tsx'
import { Hours, Form, Scent, Layer } from './objects.tsx'
import { Muse, Blue, Folio, Clay, Reel } from './culture.tsx'
import { Ridge, Sail, Dawn, Snow } from './travel.tsx'
import { Paws, Vow, Still, Note } from './life.tsx'

export const sites: Record<Slug, () => React.JSX.Element> = {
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
