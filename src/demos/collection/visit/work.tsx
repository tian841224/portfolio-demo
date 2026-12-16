import type { Parts } from './Visit.tsx'
import './work.css'

export const work = {
  axis({ title, contact, top, fact, mark }: Parts) {
    return (
      <>
        <div className="dossier">
          {title}
          <dl>
            {fact(0)}
            {fact(1)}
            {fact(2)}
          </dl>
        </div>
        <div className="signature">
          {mark}
          {contact}
          {top}
        </div>
      </>
    )
  },
  helios({ title, contact, top, fact, sketch }: Parts) {
    return (
      <>
        <div className="row">
          {title}
          {top}
        </div>
        <div className="readout">
          <dl>
            {fact(0)}
            {fact(1)}
          </dl>
          {sketch}
          <dl>{fact(2)}</dl>
        </div>
        {contact}
      </>
    )
  },
  relay({ title, contact, top, fact, mark }: Parts) {
    return (
      <>
        <div className="manifest-head">
          <span>KHH</span>
          <i aria-hidden="true" />
          {title}
        </div>
        <dl>
          {fact(0)}
          {fact(1)}
          {fact(2)}
        </dl>
        <div className="row">
          {mark}
          {contact}
          {top}
        </div>
      </>
    )
  },
  desk({ title, contact, top, fact, pic }: Parts) {
    return (
      <>
        <div className="arrival">
          {pic('cover')}
          <div>
            {title}
            {contact}
          </div>
        </div>
        <dl>
          {fact(0)}
          {fact(1)}
          {fact(2)}
        </dl>
        {top}
      </>
    )
  },
  hours({ title, contact, top, fact, mark, sketch }: Parts) {
    return (
      <>
        {title}
        <div className="case">
          <dl>
            {fact(0)}
            {fact(2)}
          </dl>
          {sketch}
          <dl>{fact(1)}</dl>
        </div>
        <div className="row">
          {mark}
          {contact}
          {top}
        </div>
      </>
    )
  },
  form({ title, contact, top, fact, sketch }: Parts) {
    return (
      <>
        <div className="drawing">
          <div>{sketch}</div>
          <div>
            {title}
            <dl>{fact(0)}</dl>
          </div>
        </div>
        <div className="workshop">
          <dl className="pair">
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
  scent({ title, contact, top, fact, mark, pic }: Parts) {
    return (
      <>
        <div className="backdrop-image">{pic('cover')}</div>
        <div className="parfum">
          {mark}
          {title}
          <dl>
            {fact(0)}
            {fact(1)}
            {fact(2)}
          </dl>
          {contact}
          {top}
        </div>
      </>
    )
  },
  layer({ title, contact, top, fact, mark, pic }: Parts) {
    return (
      <>
        <div className="size-guide">
          {title}
          <dl>
            {fact(0)}
            {fact(1)}
            {fact(2)}
          </dl>
        </div>
        <figure>{pic('detail')}</figure>
        <div className="row">
          {mark}
          {contact}
          {top}
        </div>
      </>
    )
  },
}
