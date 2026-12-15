import { Reveal, Site, Wordmark, photo, scrollTo } from './shared.tsx'
import './aoba.css'

const services = [
  { name: '一般牙科', doctor: '林禾安', note: '定期檢查與洗牙，從日常清潔習慣一起認識口腔狀況。', photo: 'clinic', alt: '明亮的獨立診間' },
  { name: '兒童牙科', doctor: '周以晴', note: '陪孩子熟悉診間環境，透過遊戲介紹看牙工具與刷牙方式。', photo: 'family', alt: '小朋友在兒童牙科診間接受檢查' },
  { name: '矯正諮詢', doctor: '徐樹文', note: '初次面談先了解對齒列的期待，說明影像檢查與後續評估流程。', photo: 'scan', alt: '牙醫師檢視牙齒影像' },
]

export default function Aoba() {
  return (
    <Site brand="aoba" note="青禾牙醫診所　週一至週六 09:00 – 18:30">
      <header>
        <nav aria-label="青禾導覽">
          <Wordmark brand="aoba" />
          <button onClick={() => scrollTo('aoba-visit')}>診療項目</button>
          <button onClick={() => scrollTo('aoba-faq')}>初診須知</button>
          <button className="aoba-button" onClick={() => scrollTo('contact')}>診所資訊</button>
        </nav>
        <div className="aoba-hero">
          <img src={photo('aoba','consult')} alt="牙醫師在診間和來訪者面對面談話" fetchPriority="high" />
          <div>
            <small>AOBA DENTAL CLINIC</small>
            <h1>讓每一次看牙，<br />都能安心微笑<span>。</span></h1>
            <p>從孩子的第一顆牙，到全家人的定期檢查。<br />我們留一點時間，先聽你說。</p>
            <button onClick={() => scrollTo('aoba-visit')}>認識醫師　↓</button>
          </div>
        </div>
      </header>
      <main>
        <section id="aoba-visit">
          <h2>診療項目與醫師</h2>
          <div className="aoba-visit-grid">
            {services.map((item, index) => (
              <Reveal key={item.name} delay={index * .1}>
                <img loading="lazy" src={photo('aoba',item.photo)} alt={item.alt} />
                <h3>{item.name}　/　{item.doctor} 醫師</h3>
                <p>{item.note}</p>
              </Reveal>
            ))}
          </div>
        </section>
        <Reveal>
          <section id="aoba-faq">
            <h2>初診須知</h2>
            <div>
              <details open><summary>第一次來，需要準備什麼？</summary><p>建議攜帶健保卡並提早 15 分鐘報到。</p></details>
              <details><summary>孩子可以由家長陪同嗎？</summary><p>可以，初診時會保留家長陪同的位置，也可以帶一件孩子熟悉的玩具。</p></details>
              <details><summary>如何抵達診所？</summary><p>院址位於台中市西區青禾路 16 號，一樓入口提供無障礙坡道。</p></details>
            </div>
          </section>
        </Reveal>
      </main>
    </Site>
  )
}
