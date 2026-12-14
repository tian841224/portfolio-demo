import type { ReactNode } from 'react'
import type { DemoId } from '../demos/registry.ts'

function ShopThumbnail() {
  const items = [
    { card: 'h-[180px]', block: 'h-[104px] bg-[#1F5C46]' },
    { card: 'h-[210px]', block: 'h-[132px] bg-[#D9A441]' },
    { card: 'h-[160px]', block: 'h-[90px] bg-[#9DBFAE]' },
  ]
  return (
    <div className="flex h-[250px] items-end justify-center gap-4 bg-[#E3EEE8] px-8">
      {items.map((item) => (
        <div key={item.block} className={`w-[130px] rounded-t-2xl bg-white p-3 ${item.card}`}>
          <div className={`rounded-lg ${item.block}`} />
        </div>
      ))}
    </div>
  )
}

function BrandThumbnail() {
  return (
    <div className="flex h-[250px] flex-col justify-between bg-[#0E1116] p-9">
      <div className="font-display text-[44px] leading-[1.1] font-bold text-white">
        FORM &amp;
        <br />
        FIELD
      </div>
      <div className="flex gap-2.5">
        <div className="h-9 w-[120px] rounded-full bg-[#C6F24E]" />
        <div className="h-9 w-[90px] rounded-full border border-[#4A515E]" />
      </div>
    </div>
  )
}

function PosThumbnail() {
  return (
    <div className="flex h-[220px] gap-3 bg-[#151A21] p-6">
      <div className="grid flex-1 grid-cols-2 gap-2">
        {[1, 2, 3, 4].map((key) => (
          <div key={key} className="rounded-[10px] bg-[#252D38]" />
        ))}
      </div>
      <div className="flex w-24 flex-col justify-end rounded-[10px] bg-white p-2.5">
        <div className="h-[30px] rounded-md bg-[#FFB020]" />
      </div>
    </div>
  )
}

function OrderingThumbnail() {
  return (
    <div className="flex h-[220px] items-end justify-center bg-[#FBE4DD]">
      <div className="flex h-[190px] w-[140px] flex-col gap-2 rounded-t-3xl border-6 border-b-0 border-[#12141A] bg-white p-3">
        <div className="h-[54px] rounded-[10px] bg-[#C9361F]" />
        <div className="h-[30px] rounded-lg bg-[#F1EBE9]" />
        <div className="h-[30px] rounded-lg bg-[#F1EBE9]" />
      </div>
    </div>
  )
}

function AssistantThumbnail() {
  return (
    <div className="flex h-[220px] flex-col justify-center gap-3 bg-[#EEE8FB] p-8">
      <div className="h-9 w-[150px] self-end rounded-[18px] rounded-br bg-[#6D3FD9]" />
      <div className="h-14 w-[210px] rounded-[18px] rounded-bl bg-white" />
      <div className="h-[30px] w-20 rounded-full bg-white" />
    </div>
  )
}

export const thumbnails: Record<DemoId, () => ReactNode> = {
  shop: ShopThumbnail,
  brand: BrandThumbnail,
  pos: PosThumbnail,
  ordering: OrderingThumbnail,
  'ai-chat': AssistantThumbnail,
}
