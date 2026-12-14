import { demos } from '../demos/registry.ts'
import { DemoCard } from './DemoCard.tsx'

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
          {demos.map((demo) => (
            <DemoCard key={demo.id} demo={demo} />
          ))}
        </section>
      </main>
    </div>
  )
}
