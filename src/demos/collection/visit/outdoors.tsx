import type { Parts } from './Visit.tsx'
import './outdoors.css'

export const outdoors = {
  crux({ title, top, contact, fact }: Parts) {
    return (
      <>
        <div className="row">
          {title}
          {top}
        </div>
        <dl className="gym">{fact(0)}</dl>
        <div className="rules">
          <dl>
            {fact(1)}
            {fact(2)}
          </dl>
          {contact}
        </div>
      </>
    )
  },
  velo({ title, top, contact, fact, pic }: Parts) {
    return (
      <>
        <div className="start">
          {pic('cover')}
          {title}
          <dl>{fact(0)}</dl>
        </div>
        <div className="kit">
          <dl>
            {fact(1)}
            {fact(2)}
          </dl>
          <div className="row">
            {contact}
            {top}
          </div>
        </div>
      </>
    )
  },
  tide({ title, top, contact, fact, mark }: Parts) {
    return (
      <>
        <div className="row">
          {title}
          {mark}
        </div>
        <dl className="pair">
          {fact(0)}
          {fact(1)}
        </dl>
        <svg viewBox="0 0 900 65" aria-hidden="true">
          <path d="M0 23 Q112 -20 225 23 T450 23 T675 23 T900 23V65H0Z" fill="currentColor" />
        </svg>
        <div className="shore">
          <dl>{fact(2)}</dl>
          {contact}
          {top}
        </div>
      </>
    )
  },
  ridge({ title, top, contact, fact, sketch }: Parts) {
    return (
      <>
        <div className="trail-logo">
          {sketch}
          {title}
        </div>
        <dl>
          {fact(0)}
          {fact(1)}
          {fact(2)}
        </dl>
        <div className="row">
          {contact}
          {top}
        </div>
      </>
    )
  },
  sail({ title, top, contact, fact, pic, mark }: Parts) {
    return (
      <>
        <div className="island">
          {pic('cover')}
          <i>{mark}</i>
          {contact}
        </div>
        <div className="deck">
          {title}
          <dl>
            {fact(0)}
            {fact(1)}
            {fact(2)}
          </dl>
          {top}
        </div>
      </>
    )
  },
  dawn({ title, top, contact, fact, pic }: Parts) {
    return (
      <>
        <div className="sunrise">{pic('cover')}</div>
        <div className="pasture">
          {title}
          <dl>
            {fact(0)}
            {fact(1)}
            {fact(2)}
          </dl>
          <div className="row">
            {contact}
            {top}
          </div>
        </div>
      </>
    )
  },
  snow({ title, top, contact, fact, sketch }: Parts) {
    return (
      <>
        <div className="station">
          {title}
          {sketch}
          <dl>{fact(0)}</dl>
        </div>
        <div className="lodge">
          <dl>
            {fact(1)}
            {fact(2)}
          </dl>
          {contact}
          {top}
        </div>
      </>
    )
  },
}
