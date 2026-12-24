import type { Layout } from './homes'
const pictures = import.meta.glob<string>('./photos/*.webp', { eager: true, import: 'default' })
export const photograph = (layout: Layout, room: number) =>
  pictures['./photos/' + layout + '-' + room + '.webp']
