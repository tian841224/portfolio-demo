import { useState } from 'react'
import { Reveal, useShowroom, Site, Wordmark, photo, scrollTo } from './shared.tsx'
import './aoba.css'

const services = [
  {
    name: '一般牙科',
    doctor: '林禾安',
    note: '定期檢查與洗牙，從日常清潔習慣一起認識口腔狀況。林醫師會用口內照片指出這次觀察到的地方，讓你能對著鏡子找到同一個位置。',
    photo: 'clinic',
    alt: '明亮的獨立診間',
  },
  {
    name: '兒童牙科',
    doctor: '周以晴',
    note: '陪孩子熟悉診間環境，透過遊戲介紹看牙工具與刷牙方式。周醫師習慣讓孩子先拿著小鏡子照一照，再決定今天可以試到哪一步。',
    photo: 'family',
    alt: '小朋友在兒童牙科診間接受檢查',
  },
  {
    name: '矯正諮詢',
    doctor: '徐樹文',
    note: '初次面談先了解對齒列的期待，說明影像檢查與後續評估流程。徐醫師會對照模型討論咬合、日常清潔和作息，整理出還需要確認的問題。',
    photo: 'scan',
    alt: '牙醫師檢視牙齒影像',
  },
]

export default function Aoba() {
  const [department, setDepartment] = useState(-1)
  const current = services[department]
  const hours = '青禾牙醫診所　週一至週六 09:00 – 18:30'
  const { wide, page, link, contact } = useShowroom('aoba', hours)
  const first = (
    <>
      <div>
        <h2>第一次來到青禾</h2>
        <p>
          有人在意器械的聲音，有人擔心躺下來就說不了話。青禾的每間診室都有一張面對醫師的椅子。剛進門的幾分鐘，我們會先坐在這裡聊聊。
        </p>
      </div>
      <ol>
        <li>
          <h3>從最近一次看牙聊起</h3>
          <p>櫃台先協助核對基本資料。進入獨立診間後，可以告訴醫師最想處理的問題，以及過去看牙時讓你不自在的經驗。</p>
        </li>
        <li>
          <h3>先約好暫停的手勢</h3>
          <p>開始檢查前，醫師會先介紹用到的器具。過程中想休息或有問題，可以舉起左手，讓團隊知道你需要停一下。</p>
        </li>
        <li>
          <h3>一起回顧檢查結果</h3>
          <p>離開診間前，醫師會把觀察結果、後續選擇和需要留意的事分開說明，並留一段時間讓本人和陪同家人提問。</p>
        </li>
      </ol>
    </>
  )
  const faq = (
    <>
      <h2>初診須知</h2>
      <div>
        <details open>
          <summary>第一次來，需要準備什麼？</summary>
          <p>建議攜帶健保卡並提早 15 分鐘報到。如果手邊有近期檢查資料、用藥清單或過敏紀錄，也可以一併帶來。</p>
        </details>
        <details>
          <summary>孩子可以由家長陪同嗎？</summary>
          <p>可以，初診時會保留家長陪同的位置，也可以帶一件孩子熟悉的玩具。</p>
        </details>
        <details>
          <summary>如何抵達診所？</summary>
          <p>院址位於台中市西區青禾路 16 號，一樓入口提供無障礙坡道。</p>
        </details>
      </div>
    </>
  )

  if (wide)
    return page(
      <>
        <nav>
          <Wordmark brand="aoba" />
          <span>週一至週六　09:00 – 18:30</span>
          {link('第一次來看診')}
          {contact('診所資訊')}
        </nav>
        <div className="reception">
          <h1>
            先坐下來，
            <br />
            聊聊你的牙齒。
          </h1>
          <div>
            {['門診環境', ...services.map((s) => s.name)].map((name, i) => (
              <button key={name} onClick={() => setDepartment(i - 1)} aria-pressed={i === department + 1}>
                <span>0{i + 1}</span>
                {name}　↗
              </button>
            ))}
          </div>
        </div>
        <figure key={department}>
          <img src={photo('aoba', current?.photo ?? 'consult')} alt={current?.alt ?? '牙醫師與來訪者面對面諮詢'} />
          <figcaption>
            <h2>{current ? current.doctor + ' 醫師　/　' + current.name : '青禾的獨立診間'}</h2>
            <p>{current ? current.note : '每間診室都有一張面對醫師的椅子。剛進門的幾分鐘，我們會先坐在這裡聊聊。'}</p>
          </figcaption>
        </figure>
        <aside>{faq}</aside>
      </>,
      <section className="aoba-timeline" id="chapter" tabIndex={-1}>
        {first}
      </section>,
    )
  return (
    <Site brand="aoba" note={hours}>
      <header>
        <nav aria-label="青禾導覽">
          <Wordmark brand="aoba" />
          <button onClick={() => scrollTo('aoba-faq')}>初診須知</button>
          <button className="aoba-button" onClick={() => scrollTo('contact')}>
            診所資訊
          </button>
        </nav>
        <div className="aoba-clinic">
          <div>
            <small>AOBA DENTAL CLINIC</small>
            <h1>
              先坐下來，
              <br />
              聊聊你的牙齒。
            </h1>
            <p>週一至週六　09:00 – 18:30</p>
            <button onClick={() => scrollTo('aoba-first')}>第一次來看診　↘</button>
          </div>
          <figure>
            <img
              key={current?.photo ?? 'consult'}
              src={photo('aoba', current?.photo ?? 'consult')}
              alt={current?.alt ?? '牙醫師與來訪者面對面諮詢'}
            />
            <figcaption>{current ? current.doctor + ' 醫師　/　' + current.name : '從瞭解每個人的習慣開始'}</figcaption>
          </figure>
        </div>
        <div className="aoba-nav">
          {['門診環境', ...services.map((s) => s.name)].map((name, i) => (
            <button key={name} aria-current={department === i - 1} onClick={() => setDepartment(i - 1)}>
              {name}
            </button>
          ))}
        </div>
      </header>
      <main>
        <section id="aoba-visit">
          <div className="aoba-directory">
            <h2>診療項目與醫師</h2>
            <p>
              門診時間
              <br />
              週一至週六　09:00 – 18:30
            </p>
            <button onClick={() => scrollTo('aoba-first')}>第一次來看診　↓</button>
          </div>
          <div className="aoba-visit-grid">
            {services.map((item, index) => (
              <Reveal key={item.name} delay={index * 0.1}>
                <img loading="lazy" src={photo('aoba', item.photo)} alt={item.alt} />
                <h3>
                  {item.name}　/　{item.doctor} 醫師
                </h3>
                <p>{item.note}</p>
              </Reveal>
            ))}
          </div>
        </section>
        <section id="aoba-first" className="aoba-first">
          {first}
        </section>
        <Reveal>
          <section id="aoba-faq">{faq}</section>
        </Reveal>
      </main>
    </Site>
  )
}
