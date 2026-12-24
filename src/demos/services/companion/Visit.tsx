import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Check, Clock3, Minus, Plus, X } from 'lucide-react'
import {
  baseHome,
  days,
  friends,
  full,
  imageOf,
  matches,
  slot,
  times,
  type Home,
  type Meeting,
  type Pet,
} from './friends.ts'

type Close = { close: () => void }
export function Page({ title, children, close }: Close & { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (dialog.showModal) dialog.showModal()
    else dialog.setAttribute('open', '')
    return () => dialog.close?.()
  }, [])
  useEffect(() => {
    ref.current?.querySelector('h2')?.focus()
  }, [title])
  return (
    <dialog
      className="cp-page"
      ref={ref}
      onCancel={close}
      aria-label={title}
      onClick={(event) => {
        if (event.target === ref.current) close()
      }}
    >
      <section>
        <header>
          <h2 tabIndex={-1}>{title}</h2>
          <button aria-label="關閉視窗" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  )
}

export function Choices({
  name,
  choices,
  value,
  choose,
}: {
  name: string
  choices: string[]
  value: number
  choose: (idx: number) => void
}) {
  return (
    <fieldset>
      <legend>{name}</legend>
      <div>
        {choices.map((choice, i) => (
          <button key={choice} aria-pressed={i === value} onClick={() => choose(i)}>
            {choice}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function Match({ home, apply, close }: Close & { home?: Home; apply: (home?: Home) => void }) {
  const [answers, set] = useState(home ?? baseHome)
  const hits = friends.filter((friend) => matches(friend, answers))
  const others = ['沒有', '狗狗', '貓咪']
  return (
    <Page title="生活配對" close={close}>
      <p>從六位夥伴中，找出散步或陪玩時間、獨處時數與家中動物都合適的對象。</p>
      <Choices
        name="每天能安排多少時間散步或陪玩？"
        choices={['20 分鐘', '40 分鐘', '60 分鐘以上']}
        value={answers.daily / 20 - 1}
        choose={(i) => set({ ...answers, daily: (i + 1) * 20 })}
      />
      <Choices
        name="白天最長需要獨處多久？"
        choices={['4 小時以內', '6 小時', '8 小時']}
        value={(answers.away - 4) / 2}
        choose={(i) => set({ ...answers, away: 4 + i * 2 })}
      />
      <Choices
        name="家裡已經有其他動物嗎？"
        choices={others}
        value={others.indexOf(answers.other)}
        choose={(i) => set({ ...answers, other: others[i] })}
      />
      <p className="cp-match-result" role="status">
        {hits.length
          ? '相處條件符合的有' + hits.map((p) => p.name).join('、') + '。'
          : '目前沒有適合的夥伴，可改看全部。'}
      </p>
      <button className="cp-primary" onClick={() => apply(hits.length ? answers : undefined)}>
        {hits.length ? '看看這 ' + hits.length + ' 位夥伴' : '看全部夥伴'}
        <ArrowRight size={19} />
      </button>
      {home && (
        <button className="cp-text" onClick={() => apply(undefined)}>
          清除配對條件
        </button>
      )}
    </Page>
  )
}

export function Schedule({
  pet,
  current,
  close,
  book,
}: Close & { pet: Pet; current?: Meeting; book: (v: Meeting) => void }) {
  const [day, setDay] = useState(current?.pet === pet ? current.day : 0)
  const [time, setTime] = useState(current?.pet === pet ? current.time : -1)
  const [count, setCount] = useState(current?.pet === pet ? current.count : 1)
  return (
    <Page title={(current ? '改約和' : '預約和') + pet.name + '見面'} close={close}>
      <div className="cp-meeting">
        <img alt="" src={imageOf(pet.id)} />
        <div>
          <b>台北・適居中途之家</b>
          <p>2027 年 4 月 · 每次 30 分鐘</p>
        </div>
      </div>
      {current && (
        <p>
          每次保留一筆預約。確認後，原定和{current.pet.name}在 {slot(current)} 的見面會取消。
        </p>
      )}
      <Choices
        name="見面日期"
        choices={days}
        value={day}
        choose={(i) => {
          if (i !== day) {
            setDay(i)
            setTime(-1)
          }
        }}
      />
      <fieldset>
        <legend>見面時間</legend>
        <div>
          {times.map((item, i) => {
            const busy = full(pet, day, i)
            return (
              <button key={item} disabled={busy} aria-pressed={time === i} onClick={() => setTime(i)}>
                {item}
                {busy ? ' 已滿' : ''}
              </button>
            )
          })}
        </div>
      </fieldset>
      <div className="cp-count">
        同行人數
        <button disabled={count === 1} aria-label="減少人數" onClick={() => setCount(count - 1)}>
          <Minus size={17} />
        </button>
        {count} 人
        <button disabled={count === 3} aria-label="增加人數" onClick={() => setCount(count + 1)}>
          <Plus size={17} />
        </button>
      </div>
      <button
        className="cp-primary"
        disabled={time < 0 || full(pet, day, time)}
        onClick={() => book({ pet, day, time, count })}
      >
        {current ? '確認變更' : '確認預約'}
        <ArrowRight size={18} />
      </button>
      <small>模擬預約，不會送出資料或實際保留名額。</small>
    </Page>
  )
}

export function Visit({
  current,
  close,
  change,
  remove,
  created,
  arrive,
  record,
}: Close & {
  current?: Meeting
  change: () => void
  remove: () => void
  created: boolean
  arrive: () => void
  record?: () => void
}) {
  const [cancel, setCancel] = useState(false)
  return (
    <Page title={cancel ? '確定取消這次見面？' : created ? '已完成模擬預約' : '我的預約'} close={close}>
      {current ? (
        <>
          <div className="cp-meeting">
            <img src={imageOf(current.pet.id)} alt="" />
            <div>
              <b>
                和{current.pet.name}見面 · {current.count} 人
              </b>
              <p>{slot(current)}　30 分鐘</p>
            </div>
          </div>
          {cancel ? (
            <>
              <p>取消後會釋出原本的見面時段。想換日子或人數，可以先保留預約。</p>
              <button className="cp-primary" onClick={remove}>
                確認取消預約
                <ArrowRight size={18} />
              </button>
            </>
          ) : (
            <>
              <p>台北・適居中途之家</p>
              <p>第一次見面，先讓{current.pet.name}主動靠近。志工會陪你認識牠，家中其他動物請先留在家裡。</p>
              <button className="cp-primary" onClick={arrive}>
                模擬到場見面
                <ArrowRight size={18} />
              </button>
              <small>到場後不能再改期，仍可暫停試養申請。</small>
              <button className="cp-text" onClick={change}>
                變更時間或人數
              </button>
            </>
          )}
          <button className="cp-text" onClick={() => setCancel(!cancel)}>
            {cancel ? '保留預約' : '取消預約'}
          </button>
          <small>展示版預約，不提供實際到場服務。</small>
        </>
      ) : (
        <>
          <p>目前沒有預約。先看看每位夥伴的故事，再從介紹頁預約見面。</p>
          <button className="cp-primary" onClick={close}>
            認識夥伴 <ArrowRight size={18} />
          </button>
          {record && (
            <button className="cp-text" onClick={record}>
              查看過往紀錄
            </button>
          )}
        </>
      )}
    </Page>
  )
}

export function Guide({ close }: Close) {
  return (
    <Page title="認養之前" close={close}>
      <h3>01　一起評估生活條件</h3>
      <p>先確認租約、家人意願和每月醫療預算，再看看陪伴時間、住家防護與其他動物能否配合。</p>
      <h3>
        02　預約見面 <Clock3 size={16} /> 30 分鐘
      </h3>
      <p>每次最多三人。先讓志工帶你和牠互動，了解散步、餵食與健康紀錄。初次見面請勿攜帶家中的動物。</p>
      <h3>03　準備一起生活</h3>
      <p>和志工安排家訪、確認環境，為牠準備用品和安全的休息空間。一次只能照顧一位試養夥伴。</p>
      <h3>04　寫下七天試養日記</h3>
      <p>從見面隔天開始，記下吃飯、心情和生活小事。七天後能討論正式認養。若有困難，隨時可安排交回中途。</p>
      <button className="cp-primary" onClick={close}>
        <Check size={18} />
        我知道了
      </button>
      <small>展示版為虛構機構，流程僅供模擬。</small>
    </Page>
  )
}
