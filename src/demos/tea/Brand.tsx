import { useId } from 'react'
import './brand.css'

export function teaPhoto(file: 'pour' | 'pour-sm' | 'picking' | 'flight' | 'cover' | 'cover-sm' | 'room' | 'detail' | 'detail-sm') {
  return import.meta.env.BASE_URL + 'collection/tea/' + file + '.webp'
}

function Crest() {
  const id = useId()
  return <svg viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <defs>
      <clipPath id={id}><circle cx="28" cy="28" r="25" /></clipPath>
    </defs>
    <circle cx="28" cy="28" r="25" />
    <g clipPath={'url(#' + id + ')'}>
      <circle cx="33" cy="14" r="4" fill="currentColor" stroke="none" />
      <path d="M1 30Q10 29 21 15Q29 25 34 25M27 31Q37 24 42 18Q50 28 57 28" />
      <path d="M-1 27 Q14 23 32 36Q43 44 58 43M0 31Q13 27 30 40Q42 49 57 47M0 35Q12 32 27 43Q40 53 53 51M4 40Q11 36 24 47L34 55" />
      <path d="M57 24Q40 26 28 33M56 28Q43 29 32 36M59 32Q45 33 36 39M58 36Q49 36 42 41"/>
    </g>
  </svg>
}

export function TeaMark() {
  return <span className="san-mark"><Crest /><span>山澗茶席</span></span>
}

export function TeaPreview() {
  return <div className="portfolio-art san-preview" aria-hidden="true">
    <img src={teaPhoto('pour-sm')} alt="" loading="lazy" />
    <img src={teaPhoto('cover-sm')} alt="" loading="lazy" />
    <TeaMark />
  </div>
}
