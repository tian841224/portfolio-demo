import type { ReactNode } from 'react'
import type { DemoId } from '../demos/registry.ts'
import './thumbnails.css'

// 固定尺寸的舞台：游標路徑以 px 寫在 thumbnails.css，座標不能隨卡片寬度改變
function Stage({ background, children }: { background: string; children: ReactNode }) {
  return (
    <div className={`flex h-[220px] justify-center overflow-hidden ${background}`}>
      <div className="relative h-[220px] w-[320px] shrink-0">{children}</div>
    </div>
  )
}

function Cursor({ demo }: { demo: DemoId }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`anim-${demo}-cursor pointer-events-none absolute top-0 left-0 z-10 h-7 w-7 opacity-0 drop-shadow`}
    >
      <path d="M4 2l16 9-7 2-3 7z" fill="#FFFFFF" stroke="#12141A" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

function Check({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-9 w-9">
      <circle cx="12" cy="12" r="11" fill={color} />
      <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

function ShopThumbnail() {
  const items = [
    { card: 'left-5 h-[160px]', block: 'h-[90px] bg-[#1F5C46]' },
    { card: 'left-[115px] h-[190px]', block: 'h-[116px] bg-[#D9A441]' },
    { card: 'left-[210px] h-[140px]', block: 'h-[72px] bg-[#9DBFAE]' },
  ]
  return (
    <Stage background="bg-[#E3EEE8]">
      {items.map((item) => (
        <div key={item.block} className={`absolute bottom-0 w-[90px] rounded-t-2xl bg-white p-3 ${item.card}`}>
          <div className={`rounded-lg ${item.block}`} />
        </div>
      ))}
      <div className="anim-shop-badge absolute top-2 right-6 flex h-7 w-7 items-center justify-center rounded-full bg-[#1F5C46] text-xs font-bold text-white opacity-0">
        1
      </div>
      <div className="anim-shop-item absolute top-[80px] left-[144px] h-8 w-8 rounded-lg bg-[#D9A441] opacity-0" />
      <Cursor demo="shop" />
    </Stage>
  )
}

function BrandThumbnail() {
  return (
    <Stage background="bg-[#17122B]">
      <div className="anim-brand-page absolute inset-x-0 top-0 px-7">
        <div className="flex h-[220px] flex-col items-center justify-center gap-6">
          <div className="text-center text-[24px] leading-snug font-light text-[#F6CFE3]">
            與霧白一起，
            <br />
            綻放自然魅力
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#F6CFE3]/60 text-[#F6CFE3]">↓</div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="h-[150px] bg-[#2A2140]" />
          <div className="h-[150px] bg-[#4A3350]" />
          <div className="h-[150px] bg-[#33294A]" />
        </div>
      </div>
      <Cursor demo="brand" />
    </Stage>
  )
}

function ProductThumbnail() {
  const image = (color: string) => `${import.meta.env.BASE_URL}product/thumb/hero-${color}.png`
  return (
    <Stage background="bg-black">
      <img src={image('silver')} alt="" className="absolute top-3 left-[70px] w-[180px]" />
      <img src={image('night')} alt="" className="anim-product-night absolute top-3 left-[70px] w-[180px] opacity-0" />
      <img src={image('sand')} alt="" className="anim-product-sand absolute top-3 left-[70px] w-[180px] opacity-0" />
      {['left-[118px] bg-[#C7C7CC]', 'left-[149px] bg-[#3A4C70]', 'left-[180px] bg-[#C9A87E]'].map((dot) => (
        <div key={dot} className={`absolute top-[184px] h-[22px] w-[22px] rounded-full ${dot}`} />
      ))}
      <Cursor demo="product" />
    </Stage>
  )
}

function PosThumbnail() {
  const tiles = ['top-[22px] left-5', 'top-[22px] left-[112px]', 'top-[116px] left-5', 'top-[116px] left-[112px]']
  return (
    <Stage background="bg-[#151A21]">
      {tiles.map((tile) => (
        <div key={tile} className={`absolute h-[82px] w-[84px] rounded-[10px] bg-[#252D38] ${tile}`} />
      ))}
      <div className="anim-pos-tap1 absolute top-[22px] left-5 h-[82px] w-[84px] rounded-[10px] bg-[#FFB020] opacity-0" />
      <div className="anim-pos-tap2 absolute top-[116px] left-[112px] h-[82px] w-[84px] rounded-[10px] bg-[#FFB020] opacity-0" />
      <div className="absolute top-[22px] left-[208px] flex h-[176px] w-[92px] flex-col gap-2 rounded-[10px] bg-white p-2.5">
        <div className="anim-pos-line1 h-4 rounded bg-[#C9CDD5] opacity-0" />
        <div className="anim-pos-line2 h-4 rounded bg-[#C9CDD5] opacity-0" />
        <div className="anim-pos-pay mt-auto h-[30px] rounded-md bg-[#FFB020]" />
      </div>
      <div className="anim-pos-done absolute top-[84px] left-[236px] opacity-0">
        <Check color="#1F8A5B" />
      </div>
      <Cursor demo="pos" />
    </Stage>
  )
}

function OrderingThumbnail() {
  return (
    <Stage background="bg-[#FBE4DD]">
      <div className="absolute top-[30px] left-[90px] h-[190px] w-[140px] overflow-hidden rounded-t-3xl border-6 border-b-0 border-[#12141A] bg-white">
        <div className="m-2 h-[50px] rounded-[10px] bg-[#C9361F]" />
        {[1, 2].map((row) => (
          <div key={row} className="mx-2 mb-2 flex h-[34px] items-center justify-end rounded-lg bg-[#F1EBE9] pr-2">
            <div className="h-4 w-4 rounded-full bg-[#C9361F]" />
          </div>
        ))}
        <div className="anim-ordering-cart absolute inset-x-2 bottom-2 h-7 rounded-lg bg-[#231A18] opacity-0" />
        <div className="anim-ordering-done absolute inset-0 flex items-center justify-center bg-white opacity-0">
          <Check color="#C9361F" />
        </div>
      </div>
      <Cursor demo="ordering" />
    </Stage>
  )
}

function AssistantThumbnail() {
  return (
    <Stage background="bg-[#EEE8FB]">
      <div className="anim-ai-chat-question absolute top-8 right-5 h-9 w-[150px] rounded-[18px] rounded-br bg-[#6D3FD9]" />
      <div className="anim-ai-chat-typing absolute top-[82px] left-5 flex h-9 w-16 items-center justify-center gap-1.5 rounded-[18px] rounded-bl bg-white opacity-0">
        {[1, 2, 3].map((dot) => (
          <div key={dot} className="h-2 w-2 rounded-full bg-[#6D3FD9]" />
        ))}
      </div>
      <div className="anim-ai-chat-reply absolute top-[82px] left-5 flex h-14 w-[210px] flex-col justify-center gap-2 rounded-[18px] rounded-bl bg-white px-4">
        <div className="h-2 w-full rounded-full bg-[#E7E2F5]" />
        <div className="h-2 w-2/3 rounded-full bg-[#E7E2F5]" />
      </div>
      <div className="anim-ai-chat-chip absolute top-[154px] left-5 h-[30px] w-20 rounded-full bg-white" />
      <Cursor demo="ai-chat" />
    </Stage>
  )
}

function BookingThumbnail() {
  return (
    <Stage background="bg-[#DDF1EE]">
      <div className="absolute top-6 left-[26px] h-4 w-24 rounded-full bg-[#0F766E]" />
      <div className="absolute top-[50px] left-[26px] grid w-[268px] grid-cols-7 gap-[5px]">
        {Array.from({ length: 21 }, (_, day) => (
          <div key={day} className={`h-7 rounded-md ${day === 9 ? 'border-2 border-[#0F766E] bg-white' : 'bg-white'}`} />
        ))}
      </div>
      <div className="anim-booking-day absolute top-[83px] left-[182px] h-7 w-[34px] rounded-md bg-[#0F766E] opacity-0" />
      <div className="absolute top-[162px] left-[26px] h-7 w-16 rounded-full bg-white" />
      <div className="absolute top-[162px] left-[98px] h-7 w-16 rounded-full bg-white" />
      <div className="anim-booking-time absolute top-[162px] left-[98px] h-7 w-16 rounded-full bg-[#0F766E] opacity-0" />
      <div className="anim-booking-done absolute top-[60px] left-[80px] flex h-[100px] w-40 flex-col items-center justify-center gap-2 rounded-2xl bg-white opacity-0 shadow-lg">
        <Check color="#0F766E" />
        <div className="h-2 w-20 rounded-full bg-[#C7E5E0]" />
      </div>
      <Cursor demo="booking" />
    </Stage>
  )
}

export const thumbnails: Record<DemoId, () => ReactNode> = {
  shop: ShopThumbnail,
  brand: BrandThumbnail,
  product: ProductThumbnail,
  pos: PosThumbnail,
  ordering: OrderingThumbnail,
  'ai-chat': AssistantThumbnail,
  booking: BookingThumbnail,
}
