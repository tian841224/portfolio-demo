import type { Slug } from './catalog.ts'
import { Nagi, Rouge } from './dining.tsx'
import { Crux, Tide } from './sport.tsx'
import { Relay, Desk } from './company.tsx'
import { Hours } from './objects.tsx'
import { Muse, Blue } from './culture.tsx'
import { Ridge, Sail } from './travel.tsx'
import { Paws, Vow, Still, Note } from './life.tsx'

export const sites: Record<Slug, () => React.JSX.Element> = {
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
