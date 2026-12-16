import type { Parts } from './Visit.tsx'
import './work.css'

export const work = {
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
}
