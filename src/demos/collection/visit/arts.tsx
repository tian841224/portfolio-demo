import type { Parts } from './Visit.tsx'
import './arts.css'

export const arts = {
  muse({ title, contact, top, fact, mark }: Parts) {
    return (
      <>
        <div className="row">
          {title}
          {top}
        </div>
        <dl>
          {fact(0)}
          {fact(1)}
          {fact(2)}
        </dl>
        <div className="row">
          {mark}
          {contact}
        </div>
      </>
    )
  },
  blue({ title, contact, top, fact, mark }: Parts) {
    return (
      <>
        <div className="gig-poster">
          {mark}
          <dl>{fact(0)}</dl>
          {contact}
        </div>
        <div className="house">
          {title}
          <dl>
            {fact(1)}
            {fact(2)}
          </dl>
          {top}
        </div>
      </>
    )
  },
  still({ title, contact, top, fact, mark, pic }: Parts) {
    return (
      <>
        <div className="print">
          {pic('cover')}
          {mark}
        </div>
        <div className="proof">
          {title}
          <dl>
            {fact(0)}
            {fact(1)}
            {fact(2)}
          </dl>
        </div>
        <div className="row">
          {contact}
          {top}
        </div>
      </>
    )
  },
  note({ title, contact, top, fact, mark }: Parts) {
    return (
      <>
        <div className="score">
          <div className="row">
            {title}
            {mark}
          </div>
          <svg viewBox="0 0 720 64" fill="currentColor" aria-hidden="true">
            {[12, 22, 32, 42, 52].map((y) => (
              <path key={y} d={'M0 ' + y + 'h720'} stroke="currentColor" />
            ))}
            <path d="M1 12v40M240 12v40M480 12v40M710 12v40" stroke="currentColor" />
            <path d="M717 12v40" stroke="currentColor" strokeWidth="5" />
            {[47, 42, 37, 32, 27, 22, 17, 22, 27, 37, 32, 42].map((y, i) => (
              <g key={i} transform={'translate(' + (30 + i * 60) + ' ' + y + ')'}>
                <ellipse rx="7" ry="4.8" transform="rotate(-25)" />
                <path stroke="currentColor" strokeWidth="1.6" d={y <= 32 ? 'M-6 1v29' : 'M6 -1v-29'} />
              </g>
            ))}
          </svg>
          <dl>
            {fact(0)}
            {fact(1)}
            {fact(2)}
          </dl>
        </div>
        <div className="row">
          {contact}
          {top}
        </div>
      </>
    )
  },
}
