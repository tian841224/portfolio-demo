import { useEffect } from 'react'
import { Link } from 'react-router'
import { brandSites } from '../demos/registry.ts'
import { DemoCard } from './DemoCard.tsx'

export function BrandMenu() {
  useEffect(() => {
    document.documentElement.scrollTop = 0
  }, [])

  return (
    <div className="mx-auto flex max-w-[1216px] flex-col gap-10 px-5 pb-16 sm:px-8">
      <header className="flex flex-col gap-6 pt-7">
        <Link to="/" className="self-start text-sm text-[#4A4F5C]">
          ← 返回作品集
        </Link>
        <h1 className="text-[clamp(32px,5vw,48px)] font-black">形象網站</h1>
      </header>
      <main>
        <section aria-label="形象網站版型" className="grid gap-6 md:grid-cols-2">
          {brandSites.map((demo) => (
            <DemoCard key={demo.id} demo={demo} />
          ))}
        </section>
      </main>
    </div>
  )
}
