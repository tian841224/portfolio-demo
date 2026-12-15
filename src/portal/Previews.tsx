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
