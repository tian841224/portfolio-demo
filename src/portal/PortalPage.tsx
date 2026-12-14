import { demos, type Demo } from '../demos/registry.ts'
import { thumbnails } from './thumbnails.tsx'

function DemoCard({ demo }: { demo: Demo }) {
  const Thumbnail = thumbnails[demo.id]
  return (
    <article
      className={`overflow-hidden rounded-3xl bg-white shadow-sm ${demo.wide ? 'lg:col-span-3' : 'lg:col-span-2'}`}
    >
      <div aria-hidden="true">
        <Thumbnail />
      </div>
      <div className="flex items-center justify-between gap-3 px-7 py-5">
        <h2 className="text-[22px] font-bold">{demo.name}</h2>
        <span className="shrink-0 rounded-full bg-[#EDEEF2] px-3 py-1 text-sm font-medium text-[#4A4F5C]">
          即將推出
        </span>
      </div>
    </article>
  )
}

export function PortalPage() {
  return (
    <div className="mx-auto flex max-w-[1216px] flex-col gap-14 px-5 pb-16 sm:px-8">
      <header className="pt-7">
        <div className="font-display text-[22px] font-bold">
          studio<span className="text-[#4338CA]">.demo</span>
        </div>
      </header>
      <main className="flex flex-col gap-14">
        <section className="flex flex-col gap-5">
          <h1 className="text-[40px] leading-tight font-black tracking-tight sm:text-[64px]">
            先操作看看，
            <br />
            再決定怎麼做。
          </h1>
          <p className="max-w-[560px] text-[19px] leading-relaxed text-[#4A4F5C]">
            五套展示網站陸續開放，資料皆為示範，不會儲存。
          </p>
        </section>
        <section aria-label="展示作品" className="grid gap-6 md:grid-cols-2 lg:grid-cols-6">
          {demos.map((demo) => (
            <DemoCard key={demo.id} demo={demo} />
          ))}
        </section>
      </main>
    </div>
  )
}
