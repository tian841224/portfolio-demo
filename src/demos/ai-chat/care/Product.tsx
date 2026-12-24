import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Headphones,
  ShieldCheck,
  Star,
} from 'lucide-react'
import { useState } from 'react'
import photo from './yura.webp'
import { active, person, slots, period, status, stamp, visible, type Ticket } from './service'
import { Compose, Conversation, Empty, Summary, type Props } from './ui'

const instructions = [
  {
    part: '01',
    title: '水箱與水位',
    q: '咖啡機不出水',
    text: '水箱位於機身後側。先停機，完全冷卻並確認電源已斷開後，從外側查看水位是否在上下限之間。不要讓機器在缺水時運作。',
  },
  {
    part: '02',
    title: '橘色指示燈',
    q: '橘燈一直閃',
    text: 'K1 正面三顆按鈕的右方是狀態燈。預熱時燈號會亮起。若持續閃爍，請先停止使用並記下當時的水量，不要反覆啟動。',
  },
  {
    part: '03',
    title: '萃取流速',
    q: '咖啡流速很慢',
    text: '過細的咖啡粉可能影響流速。若萃取速度忽然變慢，請先停機，切勿在高溫或有壓力時鬆開把手。等待專人確認異常狀況。',
  },
  {
    part: '04',
    title: '日常清潔',
    q: '清潔機身',
    text: '機身完全冷卻且斷電後，以乾淨柔軟的乾布擦拭。不要沖洗、浸泡機身或拆卸機器。蒸氣管與沖煮頭有餘溫時請勿觸碰。',
  },
]
export function Product({ go, view, p }: Props) {
  return (
    <aside className="yr-product">
      <img alt="松綠色 YURA K1 義式咖啡機與奶油黃陶杯" src={photo} />
      <div>
        <p>已登錄　·　{p.unit}</p>
        <h2>K1 義式咖啡機</h2>
        <div className="yr-tools">
          <button
            aria-pressed={view === 'manual'}
            onClick={() => go(view === 'manual' ? 'help' : 'manual')}
          >
            <BookOpen size={16} />
            使用手冊
          </button>
          <button
            aria-pressed={view === 'warranty'}
            onClick={() => go(view === 'warranty' ? 'help' : 'warranty')}
          >
            <ShieldCheck size={16} />
            保固卡
          </button>
        </div>
      </div>
    </aside>
  )
}
function Guide({ view, go, p, s, run }: Props) {
  const [focus, set] = useState(0)
  const current = active(s, p.id)
  const article = instructions[focus]
  const warranty = view === 'warranty'
  return (
    <section className="yr-guide">
      <button className="yr-back" onClick={() => go('help')}>
        <ArrowLeft size={16} />
        回到對話
      </button>
      {warranty ? (
        <>
          <h1>原廠保固卡</h1>
          <p>K1 半自動義式咖啡機　·　松綠</p>
          <dl>
            {[
              ['登錄人', p.name],
              ['機身編號', p.unit],
              ['購買日期', p.purchased],
              ['保固截止', p.until],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <strong className="yr-covered">
            <ShieldCheck size={20} />
            兩年保固中
          </strong>
          <p>涵蓋正常使用下的製造瑕疵，不含耗材和外力損傷。實際保障以服務中心檢查結果為準。</p>
        </>
      ) : (
        <>
          <h1>K1 使用手冊</h1>
          <div className="yr-index">
            {instructions.map((part, i) => (
              <button key={part.title} aria-pressed={focus === i} onClick={() => set(i)}>
                <span>{part.part}</span>
                {part.title}
              </button>
            ))}
          </div>
          <h2>{article.title}</h2>
          <p>{article.text}</p>
          <p className="yr-caution">
            若有焦味、漏水或電氣異常，請停止使用，遠離機器和積水，交由專業人員檢查。
          </p>
        </>
      )}
      <button
        className="yr-primary"
        onClick={() => {
          if (current) return go('ticket', current.id)
          run({ op: 'ask', user: p.id, text: warranty ? '查看保固' : article.q }, () => go('help'))
        }}
      >
        {current ? '查看處理中的服務單' : '帶到對話中詢問'} <ArrowRight size={16} />
      </button>
    </section>
  )
}
function Help({ s, p, go, run, confirm }: Props) {
  const thread = s.threads[p.id]
  const started = !!thread.messages.length
  const open = active(s, p.id)
  function ask(text: string) {
    run({ op: 'ask', user: p.id, text })
  }
  function connect() {
    if (open) {
      if (!started) return go('ticket', open.id)
      return confirm(
        '補充對話到 ' + open.id,
        <p>將目前的手冊對話補充到處理中的服務單，請客服一併確認。</p>,
        '補充對話',
        () => run({ op: 'attach', user: p.id }, () => go('ticket', open.id)),
      )
    }
    confirm(
      '轉接模擬客服',
      <>
        <p>
          {p.name}　·　{p.unit}　·　{thread.topic || '使用諮詢'}
        </p>
        <p>這個分頁會建立一張服務單，連同對話交給客服。請切換到「客服端」模擬回覆，沒有真人連線。</p>
      </>,
      '建立服務單',
      () => {
        run({ op: 'open', user: p.id }, (after) => go('ticket', active(after, p.id)!.id))
      },
    )
  }
  return (
    <section className="yr-help">
      <div className="yr-kicker">
        <span>手冊助理　·　本機規則模擬</span>
        {started && (
          <button
            onClick={() =>
              confirm('重新提問', <p>清除目前的自助對話，保留已成立的服務單。</p>, '重新提問', () =>
                run({ op: 'fresh', user: p.id }),
              )
            }
          >
            重新提問
          </button>
        )}
      </div>
      {!started && (
        <>
          <h1>你的 K1 怎麼了？</h1>
          <p>選擇遇到的狀況，或直接描述剛才發生的事。</p>
        </>
      )}
      {open && (
        <button className="yr-live" onClick={() => go('ticket', open.id)}>
          {open.id}　{status(open)}　查看原單 <ArrowRight size={15} />
        </button>
      )}
      <Conversation thread={thread} />
      <div className={'yr-suggestions ' + (started ? 'compact' : '')}>
        {thread.choices.map((q) => (
          <button key={q} onClick={() => ask(q)}>
            {q}
            <ChevronRight size={16} />
          </button>
        ))}
      </div>
      <Compose id="yr-query" label="送出" placeholder="例如，剛剛突然不出水…" send={ask} />
      {(!open || started) && (
        <button className="yr-human" onClick={connect}>
          <Headphones size={18} />
          {open ? '補充對話到服務單' : '轉接客服'}
          <ArrowRight size={15} />
        </button>
      )}
    </section>
  )
}

function Appointment({
  s,
  t,
  run,
  confirm,
}: {
  s: Props['s']
  t: Ticket
  run: Props['run']
  confirm: Props['confirm']
}) {
  const [show, set] = useState(t.stage === 'offer')
  const [choice, choose] = useState(0)
  const booked = t.stage === 'booked'
  if (t.stage !== 'offer' && !booked) return null
  const verb = booked ? '確認改約' : '確認預約'
  const decline = booked ? '取消預約' : '退回方案'
  return (
    <div className="yr-book">
      <p>
        {t.plan}　·　{person(t.user).district} 登錄地址
      </p>
      {booked && (
        <button className="yr-link" onClick={() => set(!show)}>
          {show ? '保留原時段' : '更改時段'}
        </button>
      )}
      {show && (
        <>
          <div className="yr-slots">
            {slots(s.time + 1).map((slot) => {
              const held = s.tickets.some((x) => x.stage === 'booked' && x.slot === slot)
              return (
                <button
                  key={slot}
                  aria-pressed={choice === slot}
                  disabled={held}
                  onClick={() => choose(slot)}
                >
                  {period(slot)}
                  {held && (slot === t.slot ? ' 原時段' : ' 已滿')}
                </button>
              )
            })}
          </div>
          <button
            disabled={!choice}
            className="yr-primary"
            onClick={() =>
              confirm(
                verb,
                <p>
                  {period(choice)}　{t.plan}，模擬物流到府收件。
                </p>,
                verb,
                () => run({ op: 'book', id: t.id, slot: choice }),
              )
            }
          >
            {verb}
          </button>
        </>
      )}
      <button
        className="yr-link"
        onClick={() =>
          confirm(decline, <p>收件會取消，服務單保留並交回客服處理。</p>, decline, () =>
            run({ op: 'decline', id: t.id }),
          )
        }
      >
        {decline}
      </button>
    </div>
  )
}

function Result({ t, s, run, go, confirm }: { t: Ticket } & Props) {
  const [stars, rate] = useState(0),
    [reopen, edit] = useState(false)
  const other = active(s, t.user)
  if (t.stage === 'closed')
    return (
      <div className="yr-feedback">
        {t.stars ? (
          <strong>本次評分　{t.stars} / 5 顆星</strong>
        ) : (
          <>
            <p>這次的服務如何？</p>
            <div className="yr-stars">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  aria-label={n + ' 顆星'}
                  aria-pressed={stars === n}
                  onClick={() => rate(n)}
                >
                  <Star size={23} fill={n <= stars ? 'currentColor' : 'none'} />
                </button>
              ))}
            </div>
            <button
              className="yr-primary"
              disabled={!stars}
              onClick={() => run({ op: 'rate', id: t.id, stars })}
            >
              送出評分
            </button>
          </>
        )}
        {other ? (
          <button className="yr-link" onClick={() => go('ticket', other.id)}>
            前往處理中的 {other.id}
          </button>
        ) : (
          <>
            <button className="yr-link" onClick={() => edit(!reopen)}>
              {reopen ? '取消重開' : '問題還在，重新開單'}
            </button>
            {reopen && (
              <Compose
                label="重新開單"
                id="yr-reason"
                placeholder="告訴客服目前的情形"
                send={(text) => run({ op: 'reopen', id: t.id, text })}
              />
            )}
          </>
        )}
      </div>
    )
  return (
    <>
      <Appointment s={s} run={run} confirm={confirm} t={t} key={t.slot} />
      {!t.due && (t.stage === 'waiting' || t.stage === 'sent') && (
        <button
          className="yr-primary"
          onClick={() =>
            confirm(
              '確認結案',
              <p>
                確認問題已解決{t.stage === 'sent' ? '且已收到機器' : ''}
                。若還有問題，日後可從原單重新開啟。
              </p>,
              '確認結案',
              () => run({ op: 'close', id: t.id }),
            )
          }
        >
          已解決，結案
        </button>
      )}
      <Compose
        label="送出補充"
        id="yr-add"
        placeholder="補充狀況給客服…"
        send={(text) => run({ op: 'comment', id: t.id, text })}
      />
    </>
  )
}
function Detail(props: Props & { t: Ticket }) {
  const { t, s, go } = props
  return (
    <section className="yr-track">
      <div className="yr-topline">
        <button className="yr-back" onClick={() => go('history')}>
          <ArrowLeft size={16} />
          所有服務單
        </button>
        <button className="yr-link" onClick={() => go('desk', t.id)}>
          切換客服端回覆 <ArrowRight size={15} />
        </button>
      </div>
      <small>服務單　{t.id}</small>
      <h1>{t.topic}</h1>
      <Summary t={t} s={s} />
      <Conversation thread={t} />
      <Result {...props} key={t.stage + t.round} />
    </section>
  )
}
function History({ s, p, go }: Props) {
  const rows = s.tickets.filter((t) => t.user === p.id).reverse()
  return (
    <section className="yr-guide">
      <button className="yr-back" onClick={() => go('help')}>
        <ArrowLeft size={16} />
        裝置支援
      </button>
      <h1>我的服務單</h1>
      <p>
        {p.name}　·　{p.unit}
      </p>
      {!rows.length && <Empty />}
      {rows.map((t) => (
        <button className="yr-entry" key={t.id} onClick={() => go('ticket', t.id)}>
          <span>
            <small>
              {t.id}　·　{stamp(visible(t).at(-1)!.time)}
            </small>
            <strong>{t.topic}</strong>
          </span>
          <span>
            {status(t)} <ChevronRight size={16} />
          </span>
        </button>
      ))}
    </section>
  )
}
export default function Customer(props: Props) {
  const { view, selected } = props
  return (
    <main className="yr-customer">
      <Product {...props} />
      {view === 'manual' || view === 'warranty' ? (
        <Guide {...props} />
      ) : view === 'ticket' && selected ? (
        <Detail {...props} t={selected} key={selected.id} />
      ) : view === 'history' ? (
        <History {...props} />
      ) : (
        <Help {...props} />
      )}
    </main>
  )
}
