import { useState } from 'react'
import {
  ArrowRight,
  BookCheck,
  Bookmark,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  MapPin,
  RotateCcw,
} from 'lucide-react'
import {
  attached,
  books,
  branches,
  date,
  holdLimit,
  loanLimit,
  onLoan,
  overdue,
  reserved,
  sections,
  titleId,
  visibleStatus,
  year,
  type Action,
  type Branch,
} from './catalog'
import { calendar, editions, savedList, siblings, type Library, type Volume } from './library'
import { Cover } from './Covers'
import { Mark } from './Floor'

type Open = (book: Volume) => void

export function Status({ book }: { book: Volume }) {
  return (
    <span className="st-stock" data-status={book.copy.status}>
      <i />
      {visibleStatus(book.copy)}
    </span>
  )
}

function readingStatus(book: Volume, day: number) {
  const c = book.copy
  switch (c.status) {
    case 'loan':
      return overdue(book, day) ? '逾期 ' + (day - c.due) + ' 天' : date(c.due) + ' 到期'
    case 'hold':
      return '排隊第 ' + (c.ahead + 1) + ' 位'
    case 'transit':
      return date(c.arrives) + ' 到館'
    case 'ready':
      return date(c.expires) + ' 前取書'
    case 'returning':
      return date(c.arrives) + ' 送回'
    default:
      return sections[book.bay][0] + ' 架 · 第 ' + book.level + ' 層'
  }
}

export function Row({ book, day, open }: { book: Volume; day: number; open: Open }) {
  const c = book.copy
  const where = 'pickup' in c ? (c.pickup ?? book.branch) : book.branch
  return (
    <button className="st-row" type="button" data-book={book.id} onClick={() => open(book)}>
      <Cover book={books[titleId(book.id)]} />
      <span className="st-row-main">
        <strong>{book.title}</strong>
        <small>
          {editions[book.edition]} · {book.barcode}
        </small>
        <small>
          {branches[where]}
          {c.status === 'hold' || c.status === 'ready' || c.status === 'transit' ? '取書' : ''}
          {c.status === 'loan' && c.waiting ? ' · 有人預約' : ''}
        </small>
      </span>
      <span className="st-row-call">{book.call}</span>
      <span className="st-row-copy" data-late={overdue(book, day)}>
        <Status book={book} />
        <small>{readingStatus(book, day)}</small>
      </span>
      <ChevronRight size={18} />
    </button>
  )
}

export function Holdings({ book, lib, open }: { book: Volume; lib: Library; open: Open }) {
  const copies = siblings(lib, book.id)
  return (
    <div className="st-holdings" role="group" aria-label="選擇館藏複本">
      {copies.map((v) => (
        <button type="button" key={v.id} aria-pressed={book.id === v.id} onClick={() => open(v)}>
          <span>
            {v.id === book.id ? <Check size={16} /> : <i />}
            {branches[v.branch]} · {editions[v.edition]}
          </span>
          <small>{v.barcode}</small>
          <span>
            {v.copy.status === 'shelf'
              ? '在架可借'
              : visibleStatus(v.copy) +
                ' · ' +
                (v.copy.status === 'away'
                  ? v.copy.ahead + ' 人排隊'
                  : v.copy.status === 'loan'
                    ? '期限 ' + date(v.copy.due)
                    : readingStatus(v, lib.day))}
          </span>
        </button>
      ))}
    </div>
  )
}

export function Circulation({
  book,
  lib,
  act,
  open,
  pass,
}: {
  book: Volume
  lib: Library
  act: (action: Action, branch?: Branch) => void
  open: Open
  pass: () => void
}) {
  const [confirm, ask] = useState<'return' | 'cancel' | null>(null)
  const [pickup, choose] = useState<Branch>(book.branch)
  const { items, day } = lib
  const c = book.copy
  const other = attached(items, book.id)
  const related = items.find((v) => v.id === other?.id)
  const overdueLoan = items.find((v) => overdue(v, day))
  const borrowing = items.filter(onLoan).length >= loanLimit
  const holds = items.filter(reserved).length >= holdLimit
  const transfer = pickup !== book.branch
  const canRenew = c.status === 'loan' && !c.renewed && !c.waiting && !overdue(book, day)
  const description = () => {
    if (other) return '這本書已有借閱或預約。每張借閱證同一本書限一冊。'
    if (c.status === 'shelf' || c.status === 'away' || c.status === 'ready') {
      if (overdueLoan) return '有逾期未還的書，歸還後即可借閱或預約。'
      if ((c.status === 'away' || (c.status === 'shelf' && transfer)) && holds)
        return '預約已滿 3 冊，請先完成取書或取消其他預約。'
      if (((c.status === 'shelf' && !transfer) || c.status === 'ready') && borrowing)
        return '借閱已滿 5 冊，請先歸還一本。'
    }
    if (c.status === 'shelf')
      return transfer
        ? '調往' + branches[pickup] + '，預計 ' + date(day + 1) + ' 送達。'
        : '借期 28 天，請於 ' + date(day + 28) + ' 前歸還。'
    if (c.status === 'away') return '外借中，目前有 ' + c.ahead + ' 人預約。' + (transfer ? '跨館配送需多等一天。' : '')
    if (c.status === 'loan') {
      const due = overdue(book, day) ? '逾期 ' + (day - c.due) + ' 天，請盡速歸還。' : date(c.due) + ' 到期。'
      return (
        due + (c.waiting ? '已有讀者預約，無法續借。' : c.renewed ? '已續借一次。' : canRenew ? '可續借一次。' : '')
      )
    }
    if (c.status === 'hold')
      return (
        '你是第 ' +
        (c.ahead + 1) +
        ' 位。' +
        (c.ahead ? '前方還有 ' + c.ahead + ' 人。' : '下一次還書就輪到你。') +
        '取書館為' +
        branches[c.pickup ?? book.branch] +
        '。'
      )
    if (c.status === 'transit') return '預計 ' + date(c.arrives) + ' 送達' + branches[c.pickup] + '。'
    if (c.status === 'returning') return '預計 ' + date(c.arrives) + ' 送回' + branches[book.branch] + '上架。'
    return '請於 ' + date(c.expires) + ' 閉館前至' + branches[c.pickup] + '服務台取書。'
  }
  const chooseShelf = c.status === 'shelf' || c.status === 'away'
  const disableBorrow = !!overdueLoan || borrowing
  const disableHold = !!overdueLoan || holds
  return (
    <div className="st-lend">
      {chooseShelf && !other && (
        <label className="st-pick">
          <MapPin size={17} />
          取書館
          <select value={pickup} onChange={(e) => choose(+e.target.value as Branch)}>
            {branches.map((label, i) => (
              <option key={i} value={i}>
                {label}
                {i === book.branch ? '（原館）' : '（跨館）'}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="st-avail">
        <Status book={book} />
        <span>{description()}</span>
      </div>
      {confirm ? (
        <div className="st-confirm">
          <strong>{confirm === 'return' ? '把這本書歸還圖書館？' : '放棄本次預約和順序？'}</strong>
          <div>
            <button onClick={() => ask(null)}>{confirm === 'return' ? '繼續閱讀' : '保留預約'}</button>
            <button
              onClick={() => {
                act(confirm)
                ask(null)
              }}
            >
              {confirm === 'return' ? '確認歸還' : '確認取消'}
            </button>
          </div>
        </div>
      ) : (
        <div className="st-buttons">
          {related ? (
            <button className="st-under" onClick={() => open(related)}>
              查看已選的 {related.barcode}
              <ArrowRight size={16} />
            </button>
          ) : (
            <>
              {c.status === 'shelf' && transfer ? (
                <button className="st-primary" disabled={disableHold} onClick={() => act('transfer', pickup)}>
                  申請跨館調書
                  <ArrowRight size={18} />
                </button>
              ) : (
                (c.status === 'shelf' || c.status === 'ready') && (
                  <button className="st-primary" disabled={disableBorrow} onClick={() => act('borrow')}>
                    <BookCheck size={19} />
                    {c.status === 'shelf' ? '自助借閱' : '取書並借閱'}
                  </button>
                )
              )}
              {c.status === 'away' && (
                <button className="st-primary" disabled={disableHold} onClick={() => act('hold', pickup)}>
                  預約排隊
                  <ArrowRight size={18} />
                </button>
              )}
              {c.status === 'loan' && (
                <>
                  {canRenew && (
                    <button className="st-primary" onClick={() => act('renew')}>
                      續借 14 天<ArrowRight size={18} />
                    </button>
                  )}
                  <button className={canRenew ? 'st-secondary' : 'st-primary'} onClick={() => ask('return')}>
                    歸還此書
                  </button>
                  {!c.waiting && (
                    <button className="st-under" onClick={() => act('wait')}>
                      模擬他人預約
                    </button>
                  )}
                </>
              )}
              {c.status === 'hold' && (
                <button className="st-primary" onClick={() => act('advance')}>
                  模擬前位還書
                  <ArrowRight size={18} />
                </button>
              )}
              {(c.status === 'transit' || c.status === 'returning') && (
                <button className="st-primary" onClick={pass}>
                  <Clock3 size={18} />
                  模擬經過一天
                </button>
              )}
              {reserved(book) && (
                <button className="st-secondary" onClick={() => ask('cancel')}>
                  取消預約
                </button>
              )}
              {!!overdueLoan && (chooseShelf || c.status === 'ready') && (
                <button className="st-under" onClick={() => open(overdueLoan)}>
                  前往歸還逾期書
                  <ArrowRight size={15} />
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function exportDates(lib: Library) {
  const url = URL.createObjectURL(new Blob([calendar(lib)], { type: 'text/calendar;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = '川頁借閱與取書期限.ics'
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

const tabs = ['借閱與取書', '收藏書單', '流通紀錄']
type AccountProps = {
  lib: Library
  open: Open
  reset: () => void
  pass: (days: 1 | 7) => void
  tab: number
  select: (index: number) => void
}
export function Account({ lib, open, reset, pass, tab, select }: AccountProps) {
  const [ask, setAsk] = useState(false)
  const { items, day, log } = lib
  const loans = items
    .filter(onLoan)
    .sort((a, b) => (a.copy.status === 'loan' && b.copy.status === 'loan' ? a.copy.due - b.copy.due : 0))
  const holds = items.filter(reserved).sort((a, b) => {
    const when = (v: Volume) =>
      v.copy.status === 'ready' ? v.copy.expires : v.copy.status === 'transit' ? v.copy.arrives + 7 : Infinity
    return when(a) - when(b)
  })
  const deadlines = loans.some((b) => !overdue(b, day)) || holds.some((v) => v.copy.status === 'ready')
  const ready = holds.filter((b) => b.copy.status === 'ready').length
  const past = loans.filter((b) => overdue(b, day)).length
  const saved = savedList(lib)
  return (
    <div className="st-account">
      <aside>
        <div className="st-id">
          <span>
            <Mark /> 川頁圖書館
          </span>
          <h2>陳予安</h2>
          <small>示範借閱證</small>
          <i aria-hidden="true" />
          <p>CY　0017　0512</p>
        </div>
        <div className="st-date">
          <strong>
            <CalendarDays size={18} />
            {year(day)} 年 {date(day)}
          </strong>
          <span>模擬時間</span>
          <button onClick={() => pass(1)}>經過一天</button>
          <button onClick={() => pass(7)}>經過一週</button>
        </div>
        <p>借期 28 天，可續借一次 14 天。預約書到館後保留 7 天，逾期未取自動取消。</p>
        {!ask ? (
          <button type="button" onClick={() => setAsk(true)} className="st-under">
            <RotateCcw size={15} />
            重設示範借閱
          </button>
        ) : (
          <div className="st-confirm">
            <strong>還原所有示範資料？</strong>
            <div>
              <button type="button" onClick={() => setAsk(false)}>
                保留現況
              </button>
              <button
                type="button"
                onClick={() => {
                  reset()
                  setAsk(false)
                }}
              >
                確認重設
              </button>
            </div>
          </div>
        )}
      </aside>
      <div className="st-lists">
        <div className="st-tabs">
          {tabs.map((name, i) => (
            <button key={name} aria-pressed={i === tab} onClick={() => select(i)}>
              {name}
              {i === 1 && saved.length > 0 && <span>{saved.length}</span>}
            </button>
          ))}
        </div>
        {tab === 0 ? (
          <>
            {(ready > 0 || past > 0) && (
              <div className="st-due">
                {past > 0 && <span>{past} 冊逾期，請先歸還</span>}
                {ready > 0 && <span>{ready} 冊已可取書</span>}
              </div>
            )}
            <h2>
              借閱中{' '}
              <small>
                {loans.length} / {loanLimit}
              </small>
            </h2>
            {loans.map((b) => (
              <Row key={b.id} book={b} day={day} open={open} />
            ))}
            {!loans.length && <p>尚未借閱，點開館藏書架上的書即可自助借閱。</p>}
            <h2>
              預約與取書{' '}
              <small>
                {holds.length} / {holdLimit}
              </small>
            </h2>
            {holds.map((b) => (
              <Row key={b.id} book={b} day={day} open={open} />
            ))}
            {!holds.length && <p>目前沒有預約。外借中的書可加入預約，也可調閱其他館的在架書。</p>}
            {deadlines && (
              <button className="st-under" onClick={() => exportDates(lib)}>
                <CalendarDays size={16} />
                下載還書與取書期限 .ics
              </button>
            )}
          </>
        ) : tab === 1 ? (
          <>
            {saved.map((b) => (
              <Row key={b.id} book={b} day={day} open={open} />
            ))}
            {!saved.length && <p>開啟書目，按「加入收藏」留待下次閱讀。</p>}
          </>
        ) : (
          <>
            {!log.length && <p>這裡會保留本次模擬的借閱、預約與配送進度。</p>}
            {log.map((line, i) => {
              const v = items.find((b) => b.id === line.id)!
              return (
                <button key={log.length - i} className="st-event" onClick={() => open(v)}>
                  <small>{date(line.day)}</small>
                  <span>
                    <b>{v.title}</b>
                    <small>{line.summary}</small>
                  </span>
                  <small>{v.barcode}</small>
                  <ChevronRight size={17} />
                </button>
              )
            })}
          </>
        )}
      </div>
    </div>
  )
}

export function Save({ active, toggle }: { active: boolean; toggle: () => void }) {
  return (
    <button className="st-save" aria-pressed={active} onClick={toggle}>
      <Bookmark size={18} fill={active ? 'currentColor' : 'none'} />
      {active ? '移出收藏' : '加入收藏'}
    </button>
  )
}
