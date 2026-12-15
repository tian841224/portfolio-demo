import { Link } from 'react-router'
import '@fontsource/noto-serif-tc/400.css'
import '@fontsource-variable/manrope'
import './portal.css'

export function DirectoryHeader() {
  return (
    <header className="directory-head">
      <Link to="/" className="directory-name">
        <svg aria-hidden="true" width="40" height="36" viewBox="0 0 44 40" fill="currentColor">
          <path d="M1 33V8l11-6v25zm14 0V8l11-6v25zm14 0V8l11-6v25z"/>
          <path d="M2 38h39v-2H2z"/>
        </svg>
        互動式網站展示中心
      </Link>
    </header>
  )
}
