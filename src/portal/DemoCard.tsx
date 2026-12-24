import { Link, useLocation } from 'react-router'
import { categories, type Demo } from '../demos/registry.ts'
import { Icon } from './Icon.tsx'

export function DemoCard({ demo }: { demo: Demo }) {
  const { search } = useLocation()
  return (
    <article className="portfolio-item">
      <Link id={'work-' + demo.id} to={demo.path} state={{ portalSearch: search, portalDemo: demo.id }} aria-describedby={'caption-' + demo.id}>
        <demo.Preview />
        <span className="sr-only">體驗 </span>
        <div className="portfolio-caption">
          <h2>{demo.name}<Icon name="arrow" /></h2>
          <p id={'caption-' + demo.id} aria-hidden="true">
            {demo.caption ?? categories[demo.category][0]}<span>/</span>{demo.style.join('・')}<span>/</span>{demo.layout}
          </p>
        </div>
      </Link>
    </article>
  )
}
