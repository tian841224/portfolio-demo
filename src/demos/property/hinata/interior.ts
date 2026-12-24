import type * as T from 'three'
import type { Layout } from './homes'
import { Atelier } from './atelier'
import { shell } from './architecture'
import { living, kitchen, bedrooms, bath } from './furnishings'

export function interior(scene: T.Scene, layout: Layout, redraw: () => void, failed: () => void) {
  const a = new Atelier(layout === 'east')
  shell(a)
  living(a)
  kitchen(a)
  bedrooms(a)
  bath(a)
  return a.finish(scene, redraw, failed)
}
