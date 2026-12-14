import { Link } from 'react-router'
import { demos, type Demo } from '../demos/registry.ts'
import { thumbnails } from './thumbnails.tsx'

function DemoCard({ demo, className = '' }: { demo: Demo; className?: string }) {
  const Thumbnail = thumbnails[demo.id]
  return (
    <article className={`relative overflow-hidden rounded-3xl bg-white shadow-sm motion-safe:transition motion-safe:duration-300 motion-safe:hover:scale-105 hover:shadow-xl ${className}`}>
      <div aria-hidden="true">
        <Thumbnail />
      </div>
      <div className="flex items-center justify-between gap-3 px-7 py-5">
        <h2 className="text-[22px] font-bold">{demo.name}</h2>
        {demo.path ? (
          <span aria-hidden="true" className="shrink-0 font-bold text-[#9C5B6B]">
            體驗 →
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-[#EDEEF2] px-3 py-1 text-sm font-medium text-[#4A4F5C]">
            即將推出
          </span>
        )}
      </div>
      {demo.path && <Link to={demo.path} aria-label={`體驗 ${demo.name}`} className="absolute inset-0 z-20 rounded-3xl focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-[#4338CA]" />}
    </article>
  )
}

const lastCardClass = [
  demos.length % 2 === 1 ? 'md:max-lg:col-span-2 md:max-lg:mx-auto md:max-lg:w-[calc(50%-12px)]' : '',
  demos.length % 3 === 1 ? 'lg:col-start-2' : '',
].join(' ')

export function PortalPage() {
  return (
    <div className="mx-auto flex max-w-[1216px] flex-col gap-14 px-5 pb-16 sm:px-8">
      <header className="pt-7">
        <div className="font-display text-[22px] font-bold">
          studio<span className="text-[#4338CA]">.demo</span>
        </div>
      </header>
      <main>
        <section aria-label="展示作品" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {demos.map((demo, index) => (
            // 最後一列只剩一張時放在中間：平板兩欄、桌面三欄的判斷不同
            <DemoCard key={demo.id} demo={demo} className={index === demos.length - 1 ? lastCardClass : ''} />
          ))}
        </section>
      </main>
    </div>
  )
}
