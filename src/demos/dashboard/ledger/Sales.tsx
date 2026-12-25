import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  CalendarDays,
  Check,
  ChevronRight,
  Columns3,
  FilePenLine,
  List,
  NotebookText,
  Pencil,
  Plus,
  Undo2,
} from 'lucide-react'
import {
  dealTarget,
  Empty,
  Filter,
  findClient,
  Link,
  matches,
  offerTarget,
  Return,
  Symbol,
  type Workspace,
} from './kit'
import {
  income,
  latest,
  live,
  money,
  nextTask,
  owners,
  quoteID,
  short,
  stage,
  status,
  totals,
  type Deal,
} from './model'

export const stages = ['初次接洽', '提案中', '擬報價', '已報價', '已成交', '未成交']
export function rows(w: Pick<Workspace, 'params' | 'data' | 'day'>) {
  const { params, data, day } = w
  const who = params.get('owner'),
    filter = params.get('stage')
  const list = data.deals.filter(
    (d) =>
      (!who || d.owner === who) &&
      (!filter ||
        (filter === '待跟進'
          ? (nextTask(d)?.due || 'z') <= day
          : filter === '進行中'
            ? live(d)
            : filter === stage(d))) &&
      matches(params.get('q') || '', d.id, d.title, d.owner, findClient(data, d).name, d.brief),
  )
  const sort = params.get('sort')
  const direction = params.get('reverse') === '1' ? -1 : 1
  if (sort === '金額') list.sort((a, b) => direction * (income(b) - income(a)))
  if (sort === '日期') list.sort((a, b) => a.close.localeCompare(b.close))
  if (sort === '跟進')
    list.sort((a, b) => {
      const left = nextTask(a)?.due,
        right = nextTask(b)?.due
      if (!left || !right) return Number(!left) - Number(!right)
      return direction * left.localeCompare(right)
    })
  return list
}

const sortOptions = [
  { key: '跟進', label: '下次跟進', normal: '由早到晚', reversed: '由晚到早' },
  { key: '金額', label: '未稅金額', normal: '由大到小', reversed: '由小到大' },
]
function SortHeader({ params, patch }: Pick<Workspace, 'params' | 'patch'>) {
  const current = sortOptions.find((field) => field.key === params.get('sort'))
  const reversed = params.get('reverse') === '1'
  const direction = reversed ? current?.reversed : current?.normal
  const next = reversed ? '再按還原' : '再按反向'
  return (
    <div className="ld-table-head" role="group" aria-label="商機清單排序">
      <div>
        <span className="ld-column">客戶與商機</span>
        {!current && <span className="ld-mobile-sort">排序</span>}
        <span className="ld-sort-note" role="status">
          {current && (
            <>
              <span className="sr-only">{current.label}</span>
              {direction}
              <span>{next}</span>
            </>
          )}
        </span>
      </div>
      <span className="ld-column">階段</span>
      {sortOptions.map((field) => {
        const active = field === current
        const Icon = !active ? ArrowUpDown : (field.key === '跟進') !== reversed ? ArrowUp : ArrowDown
        return (
          <button
            key={field.key}
            type="button"
            aria-pressed={active}
            aria-controls="ld-leads"
            title={active ? direction + '，' + next : '依' + field.label + field.normal + '排序'}
            onClick={(event) => {
              // 捲到清單中段再排序時，讓第一筆落在固定欄頭下方。
              const list = document.getElementById('ld-leads')
              if (
                list &&
                list.getBoundingClientRect().top <
                  event.currentTarget.getBoundingClientRect().bottom - 1
              ) {
                list.scrollIntoView({ block: 'start' })
              }
              patch({
                sort: active && reversed ? '' : field.key,
                reverse: active && !reversed ? '1' : '',
              })
            }}
          >
            {field.label}
            <Icon size={15} aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}

function Opportunity({ w, d }: { w: Workspace; d: Deal }) {
  const { data, go, show, day, patch, params } = w
  const q = latest(d),
    c = findClient(data, d),
    active = live(d)
  const label = q && status(d, q, day)
  const pending = d.tasks.filter((t) => !t.result).sort((a, b) => a.due.localeCompare(b.due))
  function create() {
    if (q) show({ type: 'draft' })
    else w.run({ kind: 'draft', previous: 0, id: d.id }, () => offerTarget(d, 1))
  }
  const action =
    label === '待簽回' ? '檢視報價' : label === '草稿' ? '繼續編輯' : q ? '修訂報價' : '建立報價'
  const timeline = [...d.entries]
  return (
    <aside className="ld-opportunity" key={d.id} aria-label="商機內容">
      <Return back={() => patch({ id: '' })}>{params.get('board') ? '回到看板' : '回到商機'}</Return>
      <div className="ld-spread">
        <span className="ld-id">
          {d.id}　/　{stage(d)}
        </span>
        {active && (
          <button onClick={() => show({ type: 'edit' })} className="ld-link">
            <Pencil size={14} />
            編輯商機
          </button>
        )}
      </div>
      <h2>{d.title}</h2>
      <button onClick={() => go({ view: 'clients', id: c.id })} className="ld-who">
        <Symbol id={c.id} />
        {c.name}
        <span>／ {c.contact}</span>
        <ChevronRight size={15} />
      </button>
      <p>{d.brief}</p>
      <dl className="ld-data">
        <div>
          <dt>負責人</dt>
          <dd>{d.owner}</dd>
        </div>
        <div>
          <dt>{active ? '預計成交' : '結案日期'}</dt>
          <dd>{short(d.order?.day || d.lost?.day || d.close)}</dd>
        </div>
        <div>
          <dt>機率</dt>
          <dd>{d.order ? 100 : d.lost ? 0 : d.probability}%</dd>
        </div>
        <div>
          <dt>未稅金額</dt>
          <dd>{money(income(d))}</dd>
        </div>
      </dl>
      {d.lost ? (
        <div className="ld-remark">
          <b>未成交</b>
          <p>{d.lost.reason}</p>
          <button className="ld-secondary" onClick={() => show({ type: 'reopen' })}>
            <Undo2 size={15} />
            重新開啟
          </button>
        </div>
      ) : d.order ? (
        <button className="ld-primary" onClick={() => go({ view: 'orders', id: d.id })}>
          查看訂單 {d.order.id}
          <ArrowRight size={16} />
        </button>
      ) : (
        <div className="ld-tools">
          <button
            className="ld-primary"
            onClick={() =>
              q && (label === '待簽回' || label === '草稿') ? go(offerTarget(d)) : create()
            }
          >
            <FilePenLine size={16} />
            {action}
          </button>
          <button className="ld-secondary" onClick={() => show({ type: 'task' })}>
            <CalendarDays size={16} />
            安排跟進
          </button>
        </div>
      )}
      {q && (
        <>
          <div className="ld-spread ld-last">
            <h3>最近報價</h3>
            <span className="ld-state" data-phase={label}>
              {label}
            </span>
          </div>
          <button className="ld-paper-link" onClick={() => go(offerTarget(d))}>
            <NotebookText size={19} />
            <span>{quoteID(d, q)}</span>含稅 {money(totals(q).total)}
            <ChevronRight size={16} />
          </button>
          {q.feedback && (
            <blockquote>
              <b>{q.client.contact} 的修改意見</b>
              <p>{q.feedback}</p>
            </blockquote>
          )}
          {label === '已過期' && <p>已於 {q.expires} 到期，修訂後可重新送交。</p>}
        </>
      )}
      {active && (
        <>
          <h3>
            待跟進 <span>{pending.length}</span>
          </h3>
          {pending.map((t) => (
            <div className="ld-task" key={d.tasks.indexOf(t)}>
              <div>
                <small data-late={t.due < day}>
                  {t.due === day ? '今天' : short(t.due)}　{t.method} · {t.owner}
                </small>
                <span>{t.text}</span>
              </div>
              <button
                className="ld-secondary"
                onClick={() => show({ type: 'finish', index: d.tasks.indexOf(t) })}
              >
                <Check size={15} />
                完成
              </button>
            </div>
          ))}
          {!pending.length && <small>尚無待跟進事項</small>}
        </>
      )}
      <h3>往來紀錄</h3>
      <ol className="ld-trail">
        {timeline.map((e, i) => (
          <li key={i}>
            <small>
              {e.day}　·　{e.by}
            </small>
            {e.body}
          </li>
        ))}
      </ol>
      {active && (
        <button className="ld-link ld-loss" onClick={() => show({ type: 'lost' })}>
          標記未成交
        </button>
      )}
    </aside>
  )
}

function Board({ w, list }: { w: Workspace; list: Deal[] }) {
  return (
    <div className="ld-board">
      {stages.map((phase) => {
        const deals = list.filter((d) => stage(d) === phase)
        if (!deals.length) return null
        return (
          <section key={phase}>
            <h2 className="ld-state" data-phase={phase}>
              {phase}　{deals.length}
            </h2>
            <small>未稅 {money(deals.reduce((sum, d) => sum + income(d), 0))}</small>
            {deals.map((d) => (
              <button key={d.id} onClick={() => w.patch({ id: d.id })}>
                <Symbol id={d.client} />
                <b>{d.title}</b>
                <span>{findClient(w.data, d).name}</span>
                <strong>{money(income(d))}</strong>
                <small>
                  {d.owner}　·　{short(d.order?.day || d.lost?.day || d.close)}
                </small>
              </button>
            ))}
          </section>
        )
      })}
    </div>
  )
}

export function Pipeline({ w }: { w: Workspace }) {
  const { patch, params, deal, show, day, data } = w
  const board = params.get('board') === '1'
  const list = rows(w)
  const first = deal || list[0]
  const unselected = board && !deal
  const filter = params.get('stage') || ''
  const active = data.deals.filter(live)
  const due = active.filter((d) => (nextTask(d)?.due || 'z') <= day)
  return (
    <main
      className="ld-split"
      data-detail={!!deal}
      data-mode={unselected ? 'board' : board ? 'focus' : 'list'}
    >
      <section className="ld-cases">
        <div className="ld-spread ld-head">
          <h1>商機管理</h1>
          <button className="ld-primary" onClick={() => show({ type: 'new' })}>
            <Plus size={18} />
            新增商機
          </button>
        </div>
        <div className="ld-filters">
          <div className="ld-tabs">
            {[
              ['全部', data.deals.length],
              ['進行中', active.length],
              ['待跟進', due.length],
            ].map(([name, n]) => (
              <button
                key={name}
                aria-pressed={(filter || '全部') === name}
                onClick={() => patch({ stage: name === '全部' ? '' : String(name), id: '' })}
              >
                {name}
                <span>{n}</span>
              </button>
            ))}
          </div>
          <div className="ld-views">
            <button
              className="ld-icon"
              aria-label="清單檢視"
              aria-pressed={!board}
              onClick={() => patch({ board: '', id: '' })}
            >
              <List size={19} />
            </button>
            <button
              className="ld-icon"
              aria-label="看板檢視"
              aria-pressed={board}
              onClick={() => patch({ board: '1', id: '' })}
            >
              <Columns3 size={17} />
            </button>
          </div>
        </div>
        <div className="ld-query">
          <Filter w={w} label="搜尋案名或客戶" />
          <select
            aria-label="篩選負責人"
            value={params.get('owner') || ''}
            onChange={(e) => patch({ owner: e.target.value, id: '' })}
          >
            <option value="">全員</option>
            {owners.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          <select
            aria-label="篩選階段"
            value={stages.includes(filter) ? filter : ''}
            onChange={(e) => patch({ stage: e.target.value, id: '' })}
          >
            <option value="">所有階段</option>
            {stages.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        {filter === '待跟進' && (
          <small className="ld-filter-note">僅列出今天到期或已逾期的跟進事項。</small>
        )}
        {!list.length ? (
          <Empty w={w} />
        ) : board ? (
          <Board w={w} list={list} />
        ) : (
          <>
            <SortHeader params={params} patch={patch} />
            <div id="ld-leads" className="ld-leads">
              {list.map((d) => {
                const t = nextTask(d)
                const client = findClient(data, d)
                return (
                  <button
                    key={d.id}
                    onClick={() => patch({ id: d.id })}
                    aria-pressed={first === d}
                    className="ld-lead"
                  >
                    <div className="ld-company">
                      <Symbol id={d.client} />
                      <span>
                        <b>{d.title}</b>
                        <small>
                          {client.name} · {d.owner}
                        </small>
                      </span>
                    </div>
                    <span className="ld-state" data-phase={stage(d)}>
                      {stage(d)}
                    </span>
                    <span className="ld-next" data-late={!!t && t.due < day}>
                      {t ? (day === t.due ? '今天' : short(t.due)) : '—'}
                      {t && <small>{t.method}</small>}
                    </span>
                    <strong>
                      {money(income(d))}
                      <small>{live(d) ? d.probability + '%' : d.order ? '100%' : '0%'}</small>
                    </strong>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </section>
      {first && !unselected && <Opportunity key={first.id} w={{ ...w, deal: first }} d={first} />}
    </main>
  )
}
export function Clients({ w }: { w: Workspace }) {
  const { data, params, go, patch, show } = w
  const list = data.clients.filter((c) => matches(w.query, c.name, c.contact, c.mail, c.sector))
  const selected = list.find((c) => c.id === params.get('id'))
  const c = selected || list[0]
  const deals = c && data.deals.filter((d) => d.client === c.id)
  return (
    <main className="ld-split" data-detail={!!selected}>
      <section className="ld-cases">
        <div className="ld-spread ld-head">
          <h1>客戶名冊</h1>
          <button className="ld-primary" onClick={() => show({ type: 'client' })}>
            <Plus size={17} />
            新增客戶
          </button>
        </div>
        <div className="ld-query">
          <Filter w={w} label="搜尋公司、聯絡窗口或產業" />
        </div>
        {!list.length ? (
          <Empty w={w} />
        ) : (
          list.map((c) => (
            <button
              key={c.id}
              className="ld-account"
              aria-pressed={c === selected || (c === list[0] && !selected)}
              onClick={() => patch({ id: c.id })}
            >
              <Symbol id={c.id} />
              <span>
                <b>{c.name}</b>
                <small>{c.sector}</small>
              </span>
              <span>{c.contact}</span>
              <small>{data.deals.filter((d) => d.client === c.id).length} 件商機</small>
              <ChevronRight size={17} />
            </button>
          ))
        )}
      </section>
      {c && (
        <aside className="ld-opportunity" key={c.id}>
          <Return back={() => patch({ id: '' })}>回到客戶名冊</Return>
          <div className="ld-spread">
            <Symbol id={c.id} />
            <button onClick={() => show({ type: 'client', client: c })} className="ld-link">
              <Pencil size={14} />
              編輯客戶
            </button>
          </div>
          <h2>{c.name}</h2>
          <p>
            {c.sector}　·　{c.contact}
            <br />
            {c.mail}
          </p>
          <button className="ld-primary" onClick={() => show({ type: 'new', client: c.id })}>
            <Plus size={16} />
            新增商機
          </button>
          <h3>
            往來商機 <span>{deals.length}</span>
          </h3>
          {deals.map((d) => (
            <button className="ld-cross" key={d.id} onClick={() => go(dealTarget(d))}>
              <span>
                {d.title}
                <small>
                  {stage(d)}　·　{d.owner}
                </small>
              </span>
              <b>{money(income(d))}</b>
              <ChevronRight size={16} />
            </button>
          ))}
          {!deals.length && <small>這間公司尚未建立商機。</small>}
        </aside>
      )}
    </main>
  )
}

export function Orders({ w }: { w: Workspace }) {
  const { data, go, deal, patch } = w
  const list = data.deals.filter(
    (d) => d.order && matches(w.query, d.order.id, latest(d)!.client.name, latest(d)!.title),
  )
  const d = deal?.order ? deal : list[0],
    q = d && latest(d),
    o = d?.order
  return (
    <main className="ld-split" data-detail={!!deal?.order}>
      <section className="ld-cases">
        <div className="ld-head">
          <h1>已簽訂單</h1>
        </div>
        <div className="ld-query">
          <Filter w={w} label="搜尋訂單編號、案名或客戶" />
        </div>
        {!list.length ? (
          <Empty w={w} />
        ) : (
          list.map((v) => (
            <button
              className="ld-account"
              key={v.id}
              aria-pressed={v === d}
              onClick={() => patch({ id: v.id })}
            >
              <Symbol id={v.client} />
              <span>
                {latest(v)!.title}
                <small>
                  {v.order!.id}　{v.order!.day}
                </small>
              </span>
              <span>{v.order!.closed ? '已交付' : v.order!.started ? '執行中' : '待執行'}</span>
              <b>{money(totals(latest(v)!).total)}</b>
              <ChevronRight size={17} />
            </button>
          ))
        )}
      </section>
      {o && q && (
        <aside className="ld-opportunity" key={o.id}>
          <Return back={() => patch({ id: '' })}>回到訂單</Return>
          <span className="ld-id">{o.id}</span>
          <h2>{q.title}</h2>
          <p>
            {q.client.name}　·　{o.signer} 於 {o.day} 簽回
          </p>
          <Link onClick={() => go(offerTarget(d))}>查看簽回報價 {quoteID(d, q)}</Link>
          <h3>應收金額</h3>
          {[
            ['合計（含稅）', totals(q).total],
            ['訂金 ' + q.deposit + '%', totals(q).first],
            ['尾款', totals(q).balance],
          ].map(([label, n]) => (
            <div key={label} className="ld-spread ld-sum">
              {label}
              <b>{money(+n)}</b>
            </div>
          ))}
          <h3>交付進度</h3>
          <p>
            {q.delivery}
            <br />
            {q.note}
          </p>
          {o.started && <p>{o.started}　開始執行</p>}
          {o.closed ? (
            <p>{o.closed}　完成交付</p>
          ) : (
            <button
              className="ld-primary"
              onClick={() => w.run({ kind: o.started ? 'close' : 'start', id: d.id })}
            >
              {o.started ? '確認完成交付' : '開始執行'}
            </button>
          )}
          <p>
            <Link onClick={() => go(dealTarget(d))}>查看商機</Link>
          </p>
        </aside>
      )}
    </main>
  )
}
