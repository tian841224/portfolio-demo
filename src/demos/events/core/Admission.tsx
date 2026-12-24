import { useState } from 'react'
import { ArrowRight, Check, ChevronRight, MapPin, Ticket } from 'lucide-react'
import { days, rooms } from './agenda'
import { attendees, atDoor, issue, punch, revoke, ticketNumber, type Conference } from './conference'

type Props = {
  state: Conference
  day: number
  update: (s: Conference) => void
  map: () => void
}

function TicketArt() {
  return (
    <svg viewBox="0 0 160 210" fill="none" stroke="currentColor" aria-hidden="true">
      {Array.from({ length: 27 }, (_, i) => (
        <ellipse
          key={i}
          cx="130"
          cy="105"
          rx="103"
          ry="41"
          transform={'rotate(' + i * 6 + ' 130 105)'}
          strokeWidth={i % 4 === 0 ? 1.3 : 0.75}
        />
      ))}
    </svg>
  )
}

export function Admission({ state, day, update, map }: Props) {
  const { pass, serial } = state
  const [holder, setHolder] = useState(0)
  const [when, onDay] = useState(day)
  const [confirm, ask] = useState(false)
  const [typed, enter] = useState(pass ? ticketNumber(serial) : '')
  const [error, tell] = useState('')
  const [info, done] = useState('')
  const id = ticketNumber(serial)
  const daysLeft = 2 - (pass?.days.length ?? 0)
  const message = (success: string, reason = '') => {
    tell(reason)
    done(success)
  }
  function check() {
    try {
      update(punch(state, typed, when))
      message(days[when].slice(0, 5) + ' 報到完成，請由東側入口入場。')
    } catch (err) {
      message('', err instanceof Error ? err.message : '請重新核對票號。')
    }
  }
  return (
    <>
      <div className="cr-eyebrow">2027.10.16 — 17　台北</div>
      <h2>{pass ? '我的大會通行證' : '領取大會通行證'}</h2>
      <div className="cr-pass">
        <div>
          <small>核聚 · 兩日入場</small>
          <strong>
            CORE<sup>’27</sup>
          </strong>
          {pass ? (
            <span>
              {attendees[pass.holder]}　<b>{id}</b>
            </span>
          ) : (
            <span>示範票券 · 免費</span>
          )}
        </div>
        <TicketArt />
      </div>
      {!pass ? (
        <div className="cr-issue">
          <p>這張票可在兩天各報到一次。演講及工作坊另由議程選擇，不會自動安排場次。</p>
          <label>
            示範與會者
            <select value={holder} onChange={(e) => setHolder(+e.target.value)}>
              {attendees.map((name, i) => (
                <option key={i} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <button
            className="cr-primary"
            onClick={() => {
              const next = issue(state, holder)
              update(next)
              enter(ticketNumber(next.serial))
              message('已領取兩日通行證。可模擬現場報到。')
            }}
          >
            <Ticket size={19} />
            領取兩日通行證
          </button>
        </div>
      ) : confirm ? (
        <div className="cr-issue">
          <p>取消後，票號 {id} 不能再報到。已安排的場次和候補紀錄會保留。</p>
          <div className="cr-actions">
            <button onClick={() => ask(false)}>保留通行證</button>
            <button
              className="cr-primary"
              onClick={() => {
                setHolder(pass.holder)
                update(revoke(state))
                ask(false)
                message('舊票已失效，可重新領取。')
              }}
            >
              確認取消
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="cr-days" role="group" aria-label="報到日">
            {days.map((d, i) => (
              <button
                key={i}
                aria-pressed={when === i}
                onClick={() => {
                  onDay(i)
                  message('')
                }}
              >
                <b>{d.replace(' ', ' 週')}</b>
                <small>
                  {pass.days.includes(i) ? (
                    <>
                      <Check size={15} />
                      {atDoor(i)} 已報到
                    </>
                  ) : (
                    '尚未報到'
                  )}
                </small>
              </button>
            ))}
          </div>
          {daysLeft > 0 ? (
            <form
              className="cr-door"
              onSubmit={(e) => {
                e.preventDefault()
                check()
              }}
            >
              <label>
                核對票號
                <input
                  value={typed}
                  maxLength={18}
                  onChange={(e) => {
                    enter(e.target.value)
                    message('')
                  }}
                  autoCapitalize="characters"
                  autoComplete="off"
                />
              </label>
              <button className="cr-primary" type="submit">
                模擬 {days[when].slice(0, 5)} 報到
                <ArrowRight size={15} />
              </button>
            </form>
          ) : (
            <div className="cr-good">
              <Check size={18} />
              兩天皆已完成報到
            </div>
          )}
          <div className="cr-admission-links">
            <button className="cr-inline" onClick={map}>
              <MapPin size={16} />
              查看會場
            </button>
            {daysLeft === 2 && (
              <button
                className="cr-inline"
                onClick={() => {
                  message('')
                  ask(true)
                }}
              >
                取消通行證
              </button>
            )}
          </div>
        </>
      )}
      {error && (
        <div className="cr-bad" role="alert">
          {error}
        </div>
      )}
      {info && (
        <div className="cr-good" role="status">
          {info}
        </div>
      )}
    </>
  )
}

const directions = [
  '從東側報到處沿著中廊向左，走到底就是主舞台。',
  '沿中廊走到第一個岔路右轉，設計廳在右手邊。',
  '沿中廊走到第一個岔路左轉，實驗室就在洗手間旁。',
]
export function Venue({ room, select, browse }: { room: number; select: (room: number) => void; browse: () => void }) {
  const positions = [
    [30, 25, 160, 140],
    [230, 25, 125, 140],
    [230, 230, 125, 76],
  ]
  return (
    <>
      <div className="cr-eyebrow">台北・核聚會場 1F</div>
      <h2>從報到處出發</h2>
      <div className="cr-floor" role="group" aria-label="會場平面圖">
        <svg viewBox="0 0 455 336" fill="none" aria-hidden="true">
          <path d="M445 173V10H10V326H445V227" stroke="#8791be" strokeWidth="3" />
          <path d="M210 31V303M28 197H427" stroke="#fff" strokeWidth="39" />
          <path d="M386 155H431V54H386Z M26 235H132V304H26Z M153 235H207V304H153Z" fill="#e4e8f5" />
          <g fontSize="17" fill="#323756" fontWeight="600" textAnchor="middle">
            <text x="78" y="275">
              茶水區
            </text>
            <text x="180" y="275">
              WC
            </text>
            <text x="411" y="110" transform="rotate(90 411 110)">
              報到
            </text>
            <text x="408" y="256">
              入口
            </text>
          </g>
          <circle cx="425" cy="197" r="10" fill="#2035eb" />
          <path
            key={room}
            d={['M425 197H110V152', 'M425 197H292V152', 'M425 197H292V245'][room]}
            stroke="#2035eb"
            strokeWidth="4"
            strokeDasharray="7 4"
            className="cr-way"
          />
        </svg>
        {positions.map(([x, y, w, h], i) => (
          <button
            key={i}
            onClick={() => select(i)}
            aria-pressed={room === i}
            style={{ left: x / 4.55 + '%', top: y / 3.36 + '%', width: w / 4.55 + '%', height: h / 3.36 + '%' }}
          >
            <i className={'cr-mark cr-room-' + i} />
            {rooms[i]}
          </button>
        ))}
      </div>
      <p aria-live="polite">{directions[room]}</p>
      <div className="cr-actions">
        <button className="cr-primary" onClick={browse}>
          看{rooms[room]}的場次 <ChevronRight size={17} />
        </button>
      </div>
    </>
  )
}
