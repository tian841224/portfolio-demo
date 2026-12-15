import { useState } from 'react'
import { Choices, Reveal, Site, Wordmark, photo, scrollTo, useDays, useDemoDialog } from './shared.tsx'
import './aoba.css'

const services = [
  { name: '一般牙科', doctor: '林禾安', note: '定期檢查與洗牙，從日常清潔習慣一起認識口腔狀況。', photo: 'clinic', alt: '明亮的獨立診間', shifts: ['09:30','11:00','15:30','17:00'] },
  { name: '兒童牙科', doctor: '周以晴', note: '陪孩子熟悉診間環境，透過遊戲介紹看牙工具與刷牙方式。', photo: 'family', alt: '小朋友在兒童牙科診間接受檢查', shifts: ['10:00','14:30','16:00'] },
  { name: '矯正諮詢', doctor: '徐樹文', note: '初次面談先了解對齒列的期待，說明影像檢查與後續評估流程。', photo: 'scan', alt: '牙醫師檢視牙齒影像', shifts: ['11:30','15:00','17:30'] },
]

export default function Aoba() {
  const [service, setService] = useState(0)
  const [day, setDay] = useState(0)
  const [slot, setSlot] = useState('')
  const days = useDays(0).slice(0,5)
  const item = services[service]
  const { openDialog, dialogElement } = useDemoDialog('bg-[#145954] text-white', 'text-[#154d48]')
  return (
    <Site brand="aoba" note="青禾牙醫診所　週一至週六 09:00 – 18:30">
      <header>
        <nav aria-label="青禾導覽">
          <Wordmark brand="aoba" />
          <button onClick={() => scrollTo('aoba-visit')}>診療項目</button>
          <button onClick={() => scrollTo('aoba-faq')}>初診須知</button>
          <button className="aoba-button" onClick={() => scrollTo('aoba-visit')}>線上掛號</button>
        </nav>
        <div className="aoba-hero">
          <img src={photo('aoba','consult')} alt="牙醫師在診間和來訪者面對面談話" fetchPriority="high" />
          <div>
            <small>AOBA DENTAL CLINIC</small>
            <h1>讓每一次看牙，<br />都能安心微笑<span>。</span></h1>
            <p>從孩子的第一顆牙，到全家人的定期檢查。<br />我們留一點時間，先聽你說。</p>
            <button onClick={() => scrollTo('aoba-visit')}>查看門診時段　↓</button>
          </div>
        </div>
      </header>
      <main>
        <section id="aoba-visit">
          <h2>今天想看哪一科？</h2>
          <Choices label="診療項目" options={services.map(s => s.name)} value={service} onChange={i => { setService(i); setSlot('') }} />
          <div className="aoba-visit-grid">
            <div className="id-switch" key={service}>
              <img loading="lazy" src={photo('aoba',item.photo)} alt={item.alt} />
              <h3>{item.name}　/　{item.doctor} 醫師</h3><p>{item.note}</p>
            </div>
            <div>
              <h3>選擇門診日期</h3>
              <Choices label="門診日期" options={days.map(d => d.label)} value={day} onChange={i => { setDay(i); setSlot('') }} />
              <h3>選擇看診時段</h3>
              <div className="id-choices" role="group" aria-label="門診時段">
                {item.shifts.map((time,i) => {
                  const full = (day+1) % item.shifts.length === i
                  return <button key={time} disabled={full} aria-pressed={slot === time} onClick={() => setSlot(time)}>{time}{full && ' 已滿'}</button>
                })}
              </div>
              <button className="aoba-button" disabled={!slot} onClick={e => openDialog(e,
                `${item.name}，${item.doctor} 醫師。看診時間為 ${days[day].label} ${slot}。這是模擬掛號，未建立病歷或預約。`, '掛號預覽')}>確認掛號</button>
            </div>
          </div>
        </section>
        <Reveal>
          <section id="aoba-faq">
            <h2>初診須知</h2>
            <div>
              <details open><summary>第一次來，需要準備什麼？</summary><p>建議攜帶健保卡並提早 15 分鐘報到。展示網站不需要上傳任何資料。</p></details>
              <details><summary>孩子可以由家長陪同嗎？</summary><p>可以，初診時會保留家長陪同的位置，也可以帶一件孩子熟悉的玩具。</p></details>
              <details><summary>如何抵達診所？</summary><p>示範院址位於台中市西區青禾路 16 號，一樓入口提供無障礙坡道。</p></details>
            </div>
          </section>
        </Reveal>
      </main>
      {dialogElement}
    </Site>
  )
}
