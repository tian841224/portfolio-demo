import { brands, photo, Wordmark, type Brand } from '../demos/identity/brands.tsx'
import { Signature } from '../demos/brand/shared.tsx'

export function SalonPreview() {
  return (
    <div className="portfolio-art salon-art" aria-hidden="true">
      <img alt="" src={import.meta.env.BASE_URL + 'atelier-muse.webp'} />
      <img alt="" loading="lazy" src={import.meta.env.BASE_URL + 'atelier-space.webp'} />
      <Signature />
    </div>
  )
}

export function ProductPreview() {
  return (
    <div className="portfolio-art audio-art" aria-hidden="true">
      <img alt="" src={import.meta.env.BASE_URL + 'one-studio.webp'} />
      <img alt="" loading="lazy" src={import.meta.env.BASE_URL + 'one-listener.webp'} />
      <span className="audio-signature">
        <svg width="34" height="32" viewBox="0 0 34 32" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
          <path d="M3 16v5m5-11v16m5-21v18m5-17v22m5-18v13m5-10v5"/>
        </svg>
        LING
      </span>
    </div>
  )
}

export function StudioPreview() {
  return (
    <div className="portfolio-art studio-art" aria-hidden="true">
      <img alt="" src={import.meta.env.BASE_URL + 'sevra/coast-cover.webp'} />
      <img alt="" loading="lazy" src={import.meta.env.BASE_URL + 'sevra/court-cover.webp'} />
      <span>SEVRA</span>
    </div>
  )
}

export function identityPreview(brand: Brand) {
  const { cover, second, focus } = brands[brand]
  return function IdentityPreview() {
    return (
      <div className={'portfolio-art art-' + brand} aria-hidden="true">
        <img alt="" loading="lazy" src={photo(brand, cover + '-sm')} style={{ objectPosition: focus }} />
        <img alt="" loading="lazy" src={photo(brand, second + '-sm')} />
        <Wordmark brand={brand} />
      </div>
    )
  }
}

function screenshotPreview(directory: string, slug: string) {
  const base = import.meta.env.BASE_URL + directory + '/' + slug
  return function SystemPreview() {
    return (
      <div className={'portfolio-art pos-art art-' + slug} aria-hidden="true">
        <img alt="" loading="lazy" src={base + '-cover.webp'} />
        <img alt="" loading="lazy" src={base + '-detail.webp'} />
      </div>
    )
  }
}

export const posPreview = (kind: string) => screenshotPreview('pos', kind)
export const systemPreview = (slug: string) => screenshotPreview('systems', slug)
