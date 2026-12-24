import { useState } from 'react'
import { ArrowRight, ChevronRight, Printer, Search } from 'lucide-react'
import { format, holds, overdue, ready, serial, spots, workers, trades, type Issue } from './docket'
import type { Scope } from './Inspect'
import { Events, Photo } from './Evidence'
import { Facts, Summary, Tag } from './Record'

export function List({ s, go }: Scope) {
  const [filter, choose] = useState('全部')
  const [trade, pick] = useState(-1)
  const [q, search] = useState('')
  const groups = ['全部', '阻擋交屋', '逾期', '待登記', '待改善', '待複驗', '已通過']
  const source = s.items.filter((x) => {
    const assigned = x.status !== '待登記'
    if (trade !== -1 && (!assigned || trade !== x.trade)) return false
    return [
      serial(x.id),
      x.title,
      spots[x.id].room,
      spots[x.id].location,
      assigned ? workers[x.trade] : '',
      assigned ? trades[x.trade] : '',
    ]
      .join(' ')
      .includes(q.trim())
  })
  function subset(label: string) {
    return source.filter((x) => {
      if (label === '全部') return true
      if (label === '阻擋交屋') return !!holds([x])
      if (label === '逾期') return overdue(x, s.day)
      if (label === '待改善') return ['待接單', '改善中', '退回改善'].includes(x.status)
      return x.status === label
    })
  }
  const rows = subset(filter)
  return (
    <section className="pu-list">
      <div className="pu-search">
        <h2>缺失清冊</h2>
        <label>
          <Search size={17} />
          <input
            aria-label="查詢缺失"
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder="位置、編號或缺失內容"
            maxLength={60}
          />
        </label>
        <select value={trade} onChange={(e) => pick(+e.target.value)} aria-label="篩選責任工班">
          <option value={-1}>所有工班</option>
          {trades.map((t, i) => (
            <option key={i} value={i}>
              {t}・{workers[i]}
            </option>
          ))}
        </select>
      </div>
      <div className="pu-filters">
        {groups.map((t) => (
          <button key={t} aria-pressed={filter === t} onClick={() => choose(t)}>
            {t} <b>{subset(t).length}</b>
          </button>
        ))}
      </div>
      <div className="pu-captions">
        <span>查驗位置</span>
        <span>責任工班</span>
        <span>改善期限</span>
        <span>進度</span>
      </div>
      {rows.map((x) => {
        const p = spots[x.id]
        const open = x.status !== '待登記'
        return (
          <button key={x.id} className="pu-list-row" onClick={() => go('record', x.id)}>
            <span>
              <Photo x={x} />
              <span>
                <small>
                  {serial(x.id)}　{p.room}・{p.location}
                </small>
                <b>{x.title}</b>
              </span>
            </span>
            <span>{open ? workers[x.trade] : '未派工'}</span>
            <span>{open ? format(x.due) : '—'}</span>
            <Tag x={x} s={s} />
            <ChevronRight size={17} />
          </button>
        )
      })}
      {!rows.length && (
        <div className="pu-empty">
          <p>沒有符合條件的查驗位置。</p>
          <button
            className="pu-outline"
            onClick={() => {
              choose('全部')
              pick(-1)
              search('')
            }}
          >
            清除篩選
          </button>
        </div>
      )}
    </section>
  )
}

function result(items: Issue[]) {
  const count = holds(items)
  if (ready(items)) return '已驗畢'
  if (count) return '阻擋交屋 ' + count + ' 項'
  if (items.some((i) => i.status === '待登記')) return '尚有未登記位置'
  return '仍有未通過項目'
}

export function Report({ s, go, role, handover }: Scope & { handover: () => void }) {
  const [room, select] = useState(-1)
  const [sign, confirm] = useState(false)
  const whole = room === -1
  const rows = s.items.filter((x) => whole || room === x.id)
  const open = s.items.filter((x) => x.status !== '已通過')
  const can = ready(s.items)
  return (
    <section className="pu-report">
      <div className="pu-printbar">
        <select
          value={room}
          onChange={(e) => {
            select(+e.target.value)
            confirm(false)
          }}
          aria-label="報告範圍"
        >
          <option value={-1}>全戶報告</option>
          {spots.map((v, i) => (
            <option value={i} key={i}>
              分區・{v.room}
            </option>
          ))}
        </select>
        <button className="pu-outline" onClick={() => window.print()}>
          <Printer size={16} />
          列印{whole ? '全戶' : '分區'}報告
        </button>
      </div>
      <div className="pu-page">
        <div className="pu-paperhead">
          <div>
            <b>築點驗收　／　青澄寓 7F</b>
            <h2>{whole ? '全戶' : spots[room].room}竣工查驗報告</h2>
            <p>查驗日期　2026/{format(s.day)}　　圖號 A-02</p>
          </div>
          <div>
            <strong>{s.closed ? '已交屋' : result(rows)}</strong>
            <p>
              已通過 {rows.filter((x) => x.status === '已通過').length} / {rows.length}
            </p>
          </div>
        </div>
        <div className="pu-decision">
          {!whole && (
            <p>
              全戶狀態　{s.closed ? '已交屋' : can ? '可交屋' : result(s.items)}
              。分區查驗結果只適用於選取的區域。
            </p>
          )}
          {whole && !can && (
            <>
              <p>尚有 {open.length} 處未通過，所有查驗位置確認後才能辦理交屋。</p>
              <div className="pu-remaining">
                {open.map((x) => (
                  <button key={x.id} onClick={() => go('record', x.id)}>
                    {spots[x.id].room}・{x.status}
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
            </>
          )}
          {whole &&
            can &&
            !s.closed &&
            (role !== 'lead' ? (
              <button className="pu-outline" onClick={() => go('report', 0, 'lead')}>
                切換監造辦理交屋
                <ArrowRight size={16} />
              </button>
            ) : sign ? (
              <div>
                <p>確認所有位置與改善紀錄無誤？交屋後會封存全戶紀錄。</p>
                <div className="pu-pair">
                  <button aria-pressed={false} onClick={() => confirm(false)}>
                    返回核對
                  </button>
                  <button aria-pressed onClick={handover}>
                    確認交屋並封存
                  </button>
                </div>
              </div>
            ) : (
              <button className="pu-primary" onClick={() => confirm(true)}>
                辦理全戶交屋
                <ArrowRight size={16} />
              </button>
            ))}
          {s.closed && <p>2026/{format(s.day)}　監造周主任已確認交屋，查驗紀錄已封存。</p>}
        </div>
        {rows.map((x) => (
          <article className="pu-report-row" key={x.id}>
            <div className="pu-report-heading">
              <Summary x={x} s={s} />
              {x.status !== '待登記' ? <Facts x={x} /> : <p>照片尚未由監造登記開單。</p>}
              {x.status === '已通過' && (
                <p>
                  通過紀錄　{format(x.events.at(-1)!.day)}　{x.events.at(-1)!.person}
                </p>
              )}
            </div>
            <div className="pu-pictures">
              <figure>
                <Photo x={x} point={x.point} />
                <figcaption>首驗・{spots[x.id].location}</figcaption>
              </figure>
              {x.last > 0 && (
                <figure>
                  <Photo x={x} picture={x.last} />
                  <figcaption>
                    第 {x.round} 次回報・{x.status === '已通過' ? '已通過' : x.status}
                  </figcaption>
                </figure>
              )}
            </div>
            {x.events.length > 0 && <Events x={x} includePhoto />}
            <button className="pu-more" onClick={() => go('record', x.id)}>
              查看處理畫面
              <ChevronRight size={16} />
            </button>
          </article>
        ))}
        <p className="pu-disclaimer">
          築點驗收　／　虛構示範資料及影像，僅供介面體驗，無實際工程或交付效力。
        </p>
      </div>
    </section>
  )
}
