import { photo, type Brand } from './catalog.ts'
import './marks.css'

export function Wordmark({ brand }: { brand: Brand }) {
  return <span className={'edition-mark em-' + brand.slug}>{brand.mark}</span>
}

export function collectionPreview(brand: Brand) {
  return function Preview() {
    return (
      <div className={'portfolio-art edition-preview preview-' + brand.slug} aria-hidden="true">
        <img src={photo(brand.slug, 'cover', true)} alt="" loading="lazy" />
        <img src={photo(brand.slug, 'detail', true)} alt="" loading="lazy" />
        <Wordmark brand={brand} />
      </div>
    )
  }
}
