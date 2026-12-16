import { type ReactNode, useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  ChevronRight,
  RotateCcw,
  LayoutGrid,
  Columns3,
  Users,
  Plus,
  Minus,
  Trash2,
  ChefHat,
  HandPlatter,
  Flame,
  CupSoda,
  ReceiptText,
  ArrowLeft,
  Clock3,
  History,
  ArrowRightLeft,
  X,
  Send,
  UserRound,
  ShoppingBag,
  ClipboardList,
  Layers,
  Split,
  Salad,
  Soup,
} from 'lucide-react'
import salmon from '../restaurant/photos/salmon.webp'
import edamame from '../restaurant/photos/edamame.webp'
import tamagoyaki from '../restaurant/photos/tamagoyaki.webp'
import yakitori from '../restaurant/photos/yakitori.webp'
import beef from '../restaurant/photos/beef.webp'
import tempura from '../restaurant/photos/tempura.webp'
import eel from '../restaurant/photos/eel.webp'
import oolong from '../restaurant/photos/oolong.webp'
import icecream from '../restaurant/photos/icecream.webp'
import './layout.css'

type DialogState =
  | { key: 'receipt' | 'history' | 'reset' | 'clear' }
  | { key: 'move'; idx: number }
  | { key: 'payment'; seat: number }
type Order = [table: string, no: number, stage: number, mins: number, items: number[], note: string]

const menu: [name: string, price: number, photo?: string][] = [
  ['厚切鮭魚刺身', 320, salmon],
  ['鹽味毛豆', 90, edamame],
  ['明太子玉子燒', 160, tamagoyaki],
  ['胡麻冷豆腐', 110],
  ['蔥燒雞腿串', 180, yakitori],
  ['炭燒牛小排', 480, beef],
  ['鹽烤鯖魚', 260],
  ['櫛瓜串', 80],
  ['海老天婦羅', 280, tempura],
  ['蒲燒鰻魚飯', 420, eel],
  ['親子丼', 230],
  ['鮭魚茶泡飯', 190],
  ['焙火烏龍茶', 90, oolong],
  ['柚子氣泡飲', 130],
  ['抹茶冰淇淋', 130, icecream],
  ['黑糖蕨餅', 110],
]
const groups = [
  ['前菜', Salad],
  ['炭火', Flame],
  ['主食', Soup],
  ['甘味飲品', CupSoda],
] as const
const tabs = [
  [
    '快捷點餐',
    LayoutGrid,
    'Airレジ',
    'https://airregi.jp/jp/function/order_input/',
    '送單後，切到訂單看板追蹤出餐進度。',
  ],
  [
    '訂單看板',
    Columns3,
    'Odoo 餐飲 POS',
    'https://www.odoo.com/app/point-of-sale-restaurant',
    '點選訂單下方的按鈕，更新出餐進度。',
  ],
  [
    '分席結帳',
    Split,
    'Square for Restaurants',
    'https://squareup.com/us/en/point-of-sale/restaurants',
    '點選餐點更換座位，或選擇三人均分。',
  ],
] as const
const stages = [
  ['待接單', '接單', ClipboardList],
  ['製作中', '完成製作', ChefHat],
  ['待出餐', '確認出餐', HandPlatter],
] as const
const baseOrders: Order[] = [
  ['B02', 45, 0, 3, [1, 6, 6, 10], '鯖魚一份少鹽'],
  ['外帶', 44, 0, 5, [9, 5, 15], ''],
  ['C01', 43, 1, 7, [4, 4, 8, 11, 12, 12], '烏龍茶去冰'],
  ['A04', 42, 1, 9, [0, 3, 7], ''],
  ['B01', 41, 2, 12, [2, 4, 4, 5, 11], ''],
  ['外帶', 40, 2, 14, [6, 9, 1], '餐具兩份'],
]
const orders = baseOrders.map(([table, no, stage, mins, items, note]) => ({ table, no, stage, mins, items, note }))
const money = (n: number) => '$' + n.toLocaleString('zh-TW')
const seq = (n: number) => '#A' + String(n).padStart(3, '0')
const total = (items: number[]) => items.reduce((s, id) => s + menu[id][1], 0)
const tally = (items: number[]) =>
  Array.from(new Set(items)).map((id) => [id, items.filter((i) => i === id).length])
const code = (i: number) => 'ABCD'[Math.floor(i / 4)] + ((i % 4) + 1)
function Food({ id }: { id: number }) {
  const Glyph = groups[Math.floor(id / 4)][1],
    pic = menu[id][2]
  return pic ? (
    <img src={pic} alt="" />
  ) : (
    <span className={'symbol g' + Math.floor(id / 4)}>
      <Glyph size={22} />
    </span>
  )
}
function Pop({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <section>
        <header>
          <h2>{title}</h2>
          <button onClick={close} aria-label="關閉">
            <X size={21} />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  )
}
function Logo() {
  return (
    <div className="brand">
      <svg viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <rect width="44" height="44" rx="8" fill="#b73921" />
        {[0, 5, 10].map((y) => (
          <path
            key={y}
            transform={'translate(0 ' + y + ')'}
            d="M7 19Q13 11 22 17T37 15"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        ))}
      </svg>
      <strong>澄川</strong>
      <small>SUMI</small>
    </div>
  )
}
function App() {
  const [tab, go] = useState(0),
    [lines, setLines] = useState([
      [0, 0],
      [4, 1],
      [4, 1],
      [8, 2],
    ]),
    [number, next] = useState(46)
  const [board, setBoard] = useState(orders),
    [sent, send] = useState(false),
    [mode, split] = useState(false)
  const [paid, pay] = useState([false, false, false]),
    [pop, show] = useState<DialogState | null>(null),
    [mobile, expand] = useState(false)
  const [view, setView] = useState('全部'),
    [notice, say] = useState(''),
    [time, clock] = useState(0)
  const [lane, focusLane] = useState(0)
  const queue = stages.map((_, i) =>
    board.filter((t) => t.stage === i && (view === '全部' || (view === '內用') === (t.table !== '外帶'))),
  )
  const start = useRef(Date.now())
  const ids = lines.map((l) => l[0]),
    sum = total(ids),
    sub = tally(ids),
    closed = paid.every(Boolean),
    locked = sent || paid.some(Boolean)
  const bySeat = paid.map((_, seat) => lines.map(([id, s], idx) => ({ id, s, idx })).filter((l) => l.s === seat))
  const due = bySeat.map((entries, i) =>
    mode ? Math.floor(sum / 3) + (i < sum % 3 ? 1 : 0) : total(entries.map((x) => x.id)),
  )
  const received = due.reduce((s, n, i) => s + (paid[i] ? n : 0), 0)
  const done = board.filter((x) => x.stage === 3)
  const billId = seq(number)
  const changeTab = (i: number) => {
    go(i)
    expand(false)
    show(null)
    say('')
    window.scrollTo(0, 0)
  }
  const close = () => show(null)
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => say(''), 2300)
    return () => clearTimeout(t)
  }, [notice])
  useEffect(() => {
    const t = setInterval(() => clock(Math.floor((Date.now() - start.current) / 60000)), 30000)
    return () => clearInterval(t)
  }, [])
  function reset() {
    setLines([
      [0, 0],
      [4, 1],
      [4, 1],
      [8, 2],
    ])
    send(false)
    setBoard(orders)
    focusLane(0)
    split(false)
    pay([false, false, false])
    next(46)
    expand(false)
    setView('全部')
    close()
    say('已還原範例訂單')
    start.current = Date.now()
    clock(0)
  }
  function add(id: number) {
    if (locked) return
    setLines((prev) => [...prev, [id, prev.find((l) => l[0] === id)?.[1] ?? 0]])
  }
  function remove(id: number) {
    const copy = lines.slice()
    copy.splice(ids.lastIndexOf(id), 1)
    setLines(copy)
  }
  function submit() {
    if (!sent && sum) {
      setBoard([{ no: number, table: 'A03', stage: 0, mins: -time, items: ids, note: '' }, ...board])
      send(true)
      focusLane(0)
      setView('全部')
    }
  }
  function settle(i: number) {
    submit()
    const update = paid.map((v, j) => v || j === i)
    if (due.every((n, j) => !n || update[j])) update.fill(true)
    pay(update)
    close()
    if (update.every(Boolean)) show({ key: 'receipt' })
    else say('座位 ' + (i + 1) + ' 已收款 ' + money(due[i]))
  }
  function again() {
    setLines([])
    next(number + 1)
    send(false)
    pay([false, false, false])
    split(false)
    changeTab(0)
  }
  function advance(no: number, d: 1 | -1) {
    setBoard(board.map((t) => (t.no === no ? { ...t, stage: t.stage + d } : t)))
  }
  const activeOrder = board.find((t) => t.no === number)
  const ticket = (
    <aside className="ticket">
      <header>
        <div>
          <h2>A03 桌</h2>
          <span>
            <Users size={16} />3 位
          </span>
        </div>
        <small>{billId}</small>
        <button
          className="clear"
          onClick={() => show({ key: 'clear' })}
          disabled={locked || !sum}
          aria-label="清空餐點"
        >
          <Trash2 size={18} />
        </button>
      </header>
      <div className="rows">
        {sub.map(([id, q]) => (
          <div key={id} className="row">
            <Food id={id} />
            <div>
              <b>{menu[id][0]}</b>
              <div className="qty">
                <button aria-label={'減少' + menu[id][0]} disabled={locked} onClick={() => remove(id)}>
                  <Minus size={15} />
                </button>
                {q}
                <button disabled={locked} aria-label={'增加' + menu[id][0]} onClick={() => add(id)}>
                  <Plus size={15} />
                </button>
              </div>
            </div>
            <strong>{money(menu[id][1] * q)}</strong>
          </div>
        ))}
        {!sum && <p className="empty">點選餐點加入明細</p>}
      </div>
      <div className="totals">
        <div>
          {closed ? '已收款' : (sent ? '已送單' : '合計') + ' · ' + ids.length + ' 份'}
          <strong>NT{money(sum)}</strong>
        </div>
        {closed ? (
          <button className="pay" onClick={again}>
            開下一單 <ArrowRight size={18} />
          </button>
        ) : (
          <section>
            <button disabled={!sum} onClick={() => changeTab(2)}>
              <Split size={18} />
              分帳
            </button>
            <button
              className="pay"
              disabled={!sum}
              onClick={() => {
                submit()
                changeTab(1)
                setView('全部')
                focusLane(Math.min(2, activeOrder?.stage ?? 0))
              }}
            >
              {sent ? <Columns3 size={18} /> : <Send size={18} />}
              {sent ? '查看看板' : '送單'}
            </button>
          </section>
        )}
      </div>
    </aside>
  )
  const keypad = (
    <main className="keypad">
      <div className={'ticket-wrap' + (mobile ? ' show' : '')}>
        <button
          className="collapse"
          onClick={() => {
            expand(false)
            window.scrollTo(0, 0)
          }}
        >
          <ArrowLeft size={17} />
          返回菜單
        </button>
        {ticket}
      </div>
      <section className="pad">
        <header>
          <h1>快捷點餐</h1>
          <span>
            {locked ? (closed ? '已結清' : (stages[activeOrder?.stage ?? 0]?.[0] ?? '已出餐')) : '點選品項加一份'}
          </span>
        </header>
        {locked && (
          <div className="locked">
            {closed ? '本單已結清' : '餐點已送至看板'}
            <button onClick={() => (closed ? again() : changeTab(2))}>
              {closed ? '開下一單' : '前往結帳'}
              <ArrowRight size={16} />
            </button>
          </div>
        )}
        <div className="grid">
          {groups.map(([category, Glyph], n) => (
            <div className={'band g' + n} key={n}>
              <div>
                <Glyph />
                <b>{category}</b>
              </div>
              {menu.slice(n * 4, n * 4 + 4).map(([name, price], k) => {
                const id = n * 4 + k,
                  count = ids.filter((i) => i === id).length
                return (
                  <button
                    key={name}
                    disabled={locked}
                    onClick={() => add(id)}
                    aria-label={name + ' ' + money(price)}
                  >
                    <span>
                      {code(id)}
                      {count > 0 && <em>× {count}</em>}
                    </span>
                    <b>{name}</b>
                    <strong>{money(price)}</strong>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </section>
      <button
        className="dock"
        onClick={() => {
          expand(true)
          window.scrollTo(0, 0)
        }}
      >
        <ReceiptText size={19} />
        A03 桌 · {ids.length} 份 <strong>NT{money(sum)}</strong>
        <ChevronRight size={17} />
      </button>
    </main>
  )
  const kitchen = (
    <main className="kitchen">
      <header>
        <h1>出餐管理</h1>
        <div>
          {['全部', '內用', '外帶'].map((type) => (
            <button key={type} onClick={() => setView(type)} aria-pressed={view === type}>
              {type}
            </button>
          ))}
        </div>
        <button onClick={() => show({ key: 'history' })}>
          <History size={17} />
          已出餐 {done.length}
        </button>
      </header>
      <div className="lane-tabs">
        {stages.map(([label], i) => (
          <button className={'stage' + i} key={i} onClick={() => focusLane(i)} aria-pressed={i === lane}>
            {label}
            <b>{queue[i].length}</b>
          </button>
        ))}
      </div>
      <div className="columns">
        {stages.map(([title, action, Glyph], i) => {
          const list = queue[i]
          return (
            <section className={'lane stage' + i + (lane === i ? ' current' : '')} key={title}>
              <h2>
                <Glyph size={20} />
                {title}
                <span>{list.length}</span>
              </h2>
              <div>
                {list.map((t) => (
                  <article key={t.no}>
                    <header>
                      <b>
                        {t.table === '外帶' ? (
                          <>
                            <ShoppingBag size={18} /> 外帶
                          </>
                        ) : (
                          t.table + ' 桌'
                        )}
                      </b>
                      <small>{seq(t.no)}</small>
                      <span>
                        <Clock3 size={14} />
                        {t.mins + time || 0} 分
                      </span>
                    </header>
                    <ul>
                      {tally(t.items).map(([id, q]) => (
                        <li key={id}>
                          <strong>{q}</strong>
                          {menu[id][0]}
                        </li>
                      ))}
                    </ul>
                    {t.note && <p>{t.note}</p>}
                    <footer>
                      {i > 0 && (
                        <button aria-label={'退回' + seq(t.no)} onClick={() => advance(t.no, -1)}>
                          <ArrowLeft size={17} />
                        </button>
                      )}
                      <button
                        aria-label={action + ' ' + seq(t.no)}
                        onClick={() => {
                          advance(t.no, 1)
                          say(seq(t.no) + ' 已' + ['接單', '完成製作', '出餐'][i])
                        }}
                      >
                        {action}
                        {i === 2 ? <Check size={16} /> : <ArrowRight size={16} />}
                      </button>
                    </footer>
                  </article>
                ))}
                {!list.length && <p className="empty">目前沒有{title}的訂單</p>}
              </div>
            </section>
          )
        })}
      </div>
    </main>
  )
  const checks = (
    <main className="checks">
      <header>
        <div>
          <h1>A03 桌</h1>
          <span>{billId}　·　3 位用餐</span>
        </div>
        <section>
          {['依品項分帳', '三人均分'].map((txt, i) => (
            <button key={i} disabled={paid.some(Boolean)} aria-pressed={mode === !!i} onClick={() => split(!!i)}>
              {txt}
            </button>
          ))}
        </section>
      </header>
      <div className="account">
        <div>
          帳單總額<strong>NT{money(sum)}</strong>
        </div>
        <div>
          已收款<b>{money(received)}</b>
        </div>
        <div>
          待收款<b>{money(sum - received)}</b>
        </div>
        <div className="bar">
          {due.map((n, i) => (
            <i key={i} className={'s' + i} style={{ width: (sum ? (n / sum) * 100 : 0) + '%' }} />
          ))}
        </div>
      </div>
      <div className="seats">
        {bySeat.map((group, i) => (
          <article key={i} className={'seat s' + i}>
            <header>
              <span>
                <UserRound size={20} />
              </span>
              <h2>座位 {i + 1}</h2>
              <small>{paid[i] ? (due[i] ? '已收款' : '無應收') : mode ? '均分' : group.length + ' 份'}</small>
            </header>
            <div>
              {mode ? (
                <div className="equal">
                  <Users size={28} />
                  <p>共 {ids.length} 份餐點，三人均分</p>
                  <strong>NT{money(due[i])}</strong>
                </div>
              ) : (
                group.map(({ id, idx }) => (
                  <button
                    className="dish"
                    key={idx}
                    aria-label={menu[id][0] + '，座位 ' + (i + 1)}
                    disabled={paid[i] || paid.filter(Boolean).length >= 2}
                    onClick={() => show({ key: 'move', idx })}
                  >
                    <Food id={id} />
                    <span>
                      {menu[id][0]}
                      <small>{money(menu[id][1])}</small>
                    </span>
                    {!paid[i] && paid.filter(Boolean).length < 2 && <ArrowRightLeft size={16} />}
                  </button>
                ))
              )}
              {!mode && !group.length && <p className="empty">尚未分配餐點</p>}
            </div>
            <footer>
              <span>
                小計<strong>{money(due[i])}</strong>
              </span>
              <button
                className="pay"
                disabled={paid[i] || !due[i]}
                onClick={() => show({ key: 'payment', seat: i })}
              >
                {paid[i] ? (
                  <>
                    <Check size={16} />
                    {due[i] ? '已收款' : '無應收'}
                  </>
                ) : (
                  '座位 ' + (i + 1) + ' 收款'
                )}
              </button>
            </footer>
          </article>
        ))}
      </div>
      <footer>
        <button
          onClick={() => {
            changeTab(0)
            expand(true)
          }}
        >
          <ArrowLeft size={16} />
          查看明細
        </button>
        {closed ? (
          <button onClick={() => show({ key: 'receipt' })}>
            查看收據 <ReceiptText size={18} />
          </button>
        ) : (
          <p>
            {paid.some(Boolean)
              ? '已收款的座位無法更動。'
              : mode
                ? '不足整元的差額由前面的座位依序分攤。'
                : '點選餐點可移到其他座位。'}
          </p>
        )}
      </footer>
    </main>
  )
  return (
    <div className={'app page' + tab}>
      <nav>
        <div>
          <Layers size={19} />
          <b>POS 版面比較</b>
        </div>
        <section>
          {tabs.map(([name, Glyph], i) => (
            <button key={name} aria-pressed={tab === i} onClick={() => changeTab(i)}>
              <Glyph size={17} />
              {name}
            </button>
          ))}
        </section>
        <button aria-label="重設示範" onClick={() => show({ key: 'reset' })}>
          <RotateCcw size={16} />
          <span>重設</span>
        </button>
      </nav>
      <div className="frame">
        <div className="meta">
          <Logo />
          <span>
            {tab === 0 && locked
              ? '已送單的餐點可在訂單看板查看。'
              : tab === 2 && paid.some(Boolean)
                ? '已收款的座位無法更動。'
                : tabs[tab][4]}
          </span>
          <a href={tabs[tab][3]} target="_blank" rel="noreferrer">
            {tabs[tab][2]}
            <ArrowUpRight size={15} />
          </a>
        </div>
        {[keypad, kitchen, checks][tab]}
      </div>
      {notice && (
        <div role="status" className="notice">
          <Check size={18} />
          {notice}
        </div>
      )}
      {pop?.key === 'reset' && (
        <Pop title="重設示範" close={close}>
          <p>三個版面都會回到原本的範例訂單。</p>
          <button className="pay" onClick={reset}>
            確認重設
          </button>
        </Pop>
      )}
      {pop?.key === 'clear' && (
        <Pop title="清空餐點" close={close}>
          <p>移除 A03 桌尚未送出的所有餐點。</p>
          <button
            className="pay"
            onClick={() => {
              setLines([])
              expand(false)
              close()
            }}
          >
            確認清空
          </button>
        </Pop>
      )}
      {pop?.key === 'history' && (
        <Pop title="已出餐" close={close}>
          {!done.length && <p>尚無出餐紀錄。</p>}
          {done.map((t) => (
            <button
              className="move"
              key={t.no}
              onClick={() => {
                advance(t.no, -1)
                setView('全部')
                focusLane(2)
                close()
              }}
            >
              {seq(t.no)}　{t.table}
              <b>退回待出餐</b>
            </button>
          ))}
        </Pop>
      )}
      {pop?.key === 'move' && (
        <Pop title="更換座位" close={close}>
          <p>
            {menu[lines[pop.idx][0]][0]}　{money(menu[lines[pop.idx][0]][1])}
          </p>
          {paid.map((v, i) => (
            <button
              className="move"
              key={i}
              disabled={v || lines[pop.idx][1] === i}
              onClick={() => {
                setLines(lines.map(([id, s], idx) => [id, idx === pop.idx ? i : s]))
                close()
              }}
            >
              座位 {i + 1}
              <b>{v ? '已收款' : lines[pop.idx][1] === i ? '目前座位' : '移到此座位'}</b>
            </button>
          ))}
        </Pop>
      )}
      {pop?.key === 'payment' && (
        <Pop title={'座位 ' + (pop.seat + 1) + ' · 模擬收款'} close={close}>
          <h3>NT{money(due[pop.seat])}</h3>
          <p>{!sent ? '確認時，將同時送出 A03 的訂單。' : ''}此操作只供示範，不會實際扣款。</p>
          <button className="pay" onClick={() => settle(pop.seat)}>
            確認收款
          </button>
        </Pop>
      )}
      {pop?.key === 'receipt' && (
        <Pop title="A03 桌已結清" close={close}>
          {due.map((n, i) => (
            <div key={i} className="move">
              座位 {i + 1}
              <b>{money(n)}</b>
            </div>
          ))}
          <h3>合計 NT{money(sum)}</h3>
          <button className="pay" onClick={again}>
            開下一單
          </button>
        </Pop>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
