import { Link, useLocation } from 'react-router'
import { categories, type Demo } from '../demos/registry.ts'
import { Icon } from './Icon.tsx'

export function DemoCard({ demo }: { demo: Demo }) {
  const { search } = useLocation()
  return (
    <article className="portfolio-item">
      <Link id={'work-' + demo.id} to={demo.path} state={{ portalSearch: search }} aria-label={'體驗 ' + demo.name}>
        <demo.Preview />
        <div className="portfolio-caption">
          <h2>{demo.name}<Icon name="arrow" /></h2>
          <p>{demo.caption ?? categories[demo.category][0]}<span>/</span>{demo.style.join('・')}<span>/</span>{demo.layout}</p>
        </div>
      </Link>
    </article>
  )
}
