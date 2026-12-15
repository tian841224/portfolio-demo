export const photo = (file: string) => import.meta.env.BASE_URL + 'salon/' + file
export const atelier = (file: string) => import.meta.env.BASE_URL + 'atelier-' + file + '.webp'

export function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg aria-hidden="true" width="30" height="16" viewBox="0 0 30 16" style={{ transform: 'rotate(' + angle + 'deg)' }} fill="none">
      <path d="M1 8h27m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function Signature() {
  return (
    <span className="atelier-signature">
      <svg width="40" height="46" viewBox="0 0 40 46" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".9">
        <path d="M20 43C9 32 7 18 20 2c13 16 11 30 0 41ZM20 43C8 39 2 31 2 14c16 5 20 15 18 29ZM20 43c12-4 18-12 18-29-16 5-20 15-18 29Z" />
        <path d="M20 43C7 35 6 19 10 8q11 8 10 35Zm0 0C33 35 34 19 30 8Q19 16 20 43Z" />
      </svg>
      <strong>霧白 <small>ATELIER</small></strong>
    </span>
  )
}

export function SectionTitle({ en, children }: { en: string; children: string }) {
  return <div className="atelier-title"><span className="atelier-label">{en}</span><h2>{children}</h2></div>
}
