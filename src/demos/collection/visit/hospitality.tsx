import type { Parts } from './Visit.tsx'
import './hospitality.css'

export const hospitality = {
  nagi({ title, top, contact, fact }: Parts) {
    return (
      <>
        <div className="counter-times">
          <div className="seal">鮨凪</div>
          {title}
          <dl>{fact(0)}</dl>
        </div>
        <dl className="pair">
          {fact(1)}
          {fact(2)}
        </dl>
        {contact}
        {top}
      </>
    )
  },
  rouge({ title, mark, top, contact, fact, pic }: Parts) {
    return (
      <>
        <div className="backdrop-image">{pic('cover')}</div>
        <div className="late-show">
          {mark}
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
  paws({ title, mark, top, contact, fact, pic }: Parts) {
    return (
      <>
        <div className="greeting">
          {title}
          <div>{pic('cover')}</div>
          {mark}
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
  vow({ title, contact, top, fact, mark, pic }: Parts) {
    return (
      <>
        <div className="invite">
          <div>{pic('detail')}</div>
          <div className="fold">
            {title}
            <dl>
              {fact(0)}
              {fact(1)}
              {fact(2)}
            </dl>
          </div>
        </div>
        <div className="row">
          {mark}
          {contact}
          {top}
        </div>
      </>
    )
  },
}
