import { useState, type ReactNode } from 'react'
import { ArrowRight, Check, Undo2 } from 'lucide-react'
import {
  active,
  assigned,
  binById,
  bins,
  box,
  free,
  inventory,
  item,
  nextStop,
  orderById,
  orders,
  packed,
  pending,
  people,
  picked,
  products,
  propose,
  ready,
  reasons,
  reserved,
  room,
  supply,
  supplyById,
  total,
  waiting,
  type Warehouse,
} from './warehouse'
import { Rack } from './Rack'
import { Barcode, boxStep, goods, locationStep, Product, Scanner, Station, type Work } from './Scanner'

function Split({ children, terminal }: { children: ReactNode; terminal: ReactNode }) {
  return (
    <div className="ln-split">
      <section className="ln-main">{children}</section>
      <aside>{terminal}</aside>
    </div>
  )
}
function Title({
  title,
  note,
  current,
  choices,
  change,
}: {
  title: string
  note: string
  current: string
  choices: { id: string; text: string }[]
  change: (id: string) => void
}) {
  return (
    <header className="ln-title">
      <div>
        <h1>{title}</h1>
        <p>{note}</p>
      </div>
      <select value={current} aria-label="選擇作業單" onChange={(e) => change(e.target.value)}>
        {choices.map((r) => (
          <option key={r.id} value={r.id}>
            {r.text}
          </option>
        ))}
      </select>
    </header>
  )
}
export function Receiving({ s, target, go, act }: Work) {
  const r = supplyById(target) ?? supply[0]
  const ref = r.id,
    sku = r.sku,
    p = item(sku)
  const dock = s.dock[ref] || 0,
    received = s.received[ref] || 0,
    missing = r.qty - received
  const readyBins = bins.filter((b) => b.sku === sku && room(s, b) > 0)
  const [preferred, pick] = useState('')
  const b = readyBins.find((b) => b.id === preferred) ?? readyBins[0]
  const limit = dock
    ? Math.min(dock, b ? room(s, b) : 0)
    : Math.min(missing, free(s, sku) - waiting(s, sku))
  const placed = received - dock
  const next = supply.find((v) => v !== r && ((s.received[v.id] || 0) < v.qty || s.dock[v.id]))
  const done = !dock && !missing
  const mode = done ? '上架完成' : dock ? '掃碼上架' : received ? '補收差額' : '收貨點數'
  const title = (
    <Title
      title={mode}
      note={r.vendor + '　/　' + r.truck + '  ·  ' + p.name}
      current={ref}
      choices={supply.map((v) => ({ id: v.id, text: v.id + '　' + item(v.sku).name }))}
      change={(id) => go('receive', id)}
    />
  )
  const terminal = done ? (
    <Station tag="收貨完成" actor={people.in}>
      <h2>{ref} 已全數上架</h2>
      <p>
        {p.name} {received} 箱已入庫，可供揀貨。
      </p>
      <button className="ln-primary" onClick={() => go('pick', 'new')}>
        建立揀貨批次
        <ArrowRight size={17} />
      </button>
      {next && (
        <button className="ln-link" onClick={() => go('receive', next.id)}>
          下一張入貨單 {next.id}
        </button>
      )}
    </Station>
  ) : !limit ? (
    <Station tag="暫無空位" actor={people.in}>
      <p>請先結束占用儲位的盤點，或安排揀貨騰出空位。</p>
      <button className="ln-link" onClick={() => go('stock', sku)}>
        查看庫存
      </button>
    </Station>
  ) : (
    <Scanner
      key={mode + (b?.id ?? '') + s.log.length}
      actor={people.in}
      tag={'手持終端　/　' + mode}
      steps={dock ? [locationStep(b.id), goods(sku)] : [goods(sku)]}
      limit={limit}
      info={
        <>
          <Product
            sku={sku}
            caption={dock ? '待上架' : '實收 / 應收'}
            number={dock ? dock + ' 箱' : received + ' / ' + r.qty}
          />
          {dock ? (
            <label className="ln-field">
              目的儲位
              <select value={b.id} onChange={(e) => pick(e.target.value)}>
                {readyBins.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.id}　可放 {room(s, v)} 箱
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p>
              {received
                ? '尚缺 ' + missing + ' 箱，可先揀貨，待補送時再掃碼。'
                : '掃描後輸入實收箱數，未到的數量會保留。'}
            </p>
          )}
        </>
      }
      label={dock ? '確認上架 ' + b.id : '確認收貨'}
      submit={(qty) =>
        act(
          dock ? { op: 'put', ref, sku, bin: b.id, qty } : { op: 'receive', ref, sku, qty },
          'receive',
          ref,
        )
      }
    />
  )
  return (
    <>
      {title}
      <Split
        terminal={
          <>
            {terminal}
            {!!placed && !done && (
              <button className="ln-action" onClick={() => go('pick', 'new')}>
                用現有庫存建立批次
                <ArrowRight size={17} />
              </button>
            )}
          </>
        }
      >
        <Rack
          s={s}
          focus={b?.id}
          route={readyBins.map((b) => b.id)}
          mode="in"
          inspect={(code) => go('stock', code)}
        />
        <h3>入貨單進度</h3>
        <div className="ln-progress-line">
          <span style={{ width: (placed / r.qty) * 100 + '%' }} />
          <i style={{ width: (dock / r.qty) * 100 + '%' }} />
        </div>
        <div className="ln-flow">
          <span>
            應收 <b>{r.qty}</b>
          </span>
          <span>
            未到 <b>{missing}</b>
          </span>
          <span>
            月台待上架 <b>{dock}</b>
          </span>
          <span>
            已上架 <b>{placed}</b>
          </span>
        </div>
        <div className="ln-other">
          {supply.map((v) => (
            <button key={v.id} aria-pressed={v.id === ref} onClick={() => go('receive', v.id)}>
              <b>{v.id}</b>
              <span>{item(v.sku).name}</span>
              <small>
                已收 {s.received[v.id] || 0} / {v.qty}
              </small>
            </button>
          ))}
        </div>
      </Split>
    </>
  )
}

function Build({ s, act, go, draft, selectOrders: set }: Work) {
  const open = orders.filter((o) => !s.parcels[o.id])
  const ids = draft?.filter((id) => open.some((o) => o.id === id)) ?? open.slice(0, 2).map((o) => o.id)
  const { route, short } = ids.length ? propose(s, ids) : { route: [], short: [] }
  const qty = ids.reduce((n, id) => n + total(orderById(id).lines), 0)
  return (
    <Split
      terminal={
        <Station actor={people.supervisor} tag="合併揀貨">
          <h2>選擇出貨單</h2>
          <p>同品項合併取貨，到包裝區再分單。</p>
          <div className="ln-queue">
            {open.map((o) => (
              <label key={o.id}>
                <input
                  type="checkbox"
                  checked={ids.includes(o.id)}
                  onChange={(e) =>
                    set(e.target.checked ? [...ids, o.id] : ids.filter((id) => id !== o.id))
                  }
                />
                <span>
                  <b>
                    {o.id}　{o.store}
                  </b>
                  <small>{o.lines.map((l) => item(l.sku).name + ' × ' + l.qty).join('、')}</small>
                </span>
              </label>
            ))}
          </div>
          {short.map((line) => {
            const po = supply.find(
              (r) => r.sku === line.sku && ((s.received[r.id] || 0) < r.qty || s.dock[r.id]),
            )
            return (
              <div className="ln-warn" key={line.sku}>
                {item(line.sku).name} 缺 {line.qty} 箱。
                <button onClick={() => (po ? go('receive', po.id) : go('stock', line.sku))}>
                  {po ? '前往收貨上架' : '檢查儲位與預留'} →
                </button>
              </div>
            )
          })}
          {open.length ? (
            <button
              className="ln-primary"
              disabled={!ids.length || !!short.length}
              onClick={() => act({ op: 'wave', ids }, 'pick')}
            >
              建立批次 · 預留 {qty} 箱
            </button>
          ) : (
            <button className="ln-primary" onClick={() => go('pick')}>
              查看既有批次
            </button>
          )}
        </Station>
      }
    >
      <Rack s={s} route={route.map((r) => r.bin)} mode="out" inspect={(sku) => go('stock', sku)} />
      <h3>
        現貨路線　{ids.length} 張單 · 可揀 {total(route)} / {qty} 箱
      </h3>
      <div className="ln-route-list">
        {route.map((r) => (
          <span key={r.bin}>
            <b>{r.bin}</b> {item(r.sku).name} × {r.qty}
          </span>
        ))}
      </div>
    </Split>
  )
}
export function Picking(props: Work) {
  const { s, target, go, act, ask } = props
  const wave =
    s.waves.find((w) => w.id === target) ??
    (target === 'new' ? undefined : (s.waves.find((w) => nextStop(w)) ?? s.waves.at(-1)))
  if (target.startsWith('W-') && !s.waves.some((w) => w.id === target)) {
    const rows = s.log.filter((r) => r.wave === target)
    return (
      <section className="ln-past">
        <h1>
          {target} {rows.length ? '已解除預留' : '不存在'}
        </h1>
        {rows.map((r, i) => (
          <div className="ln-entry" key={i}>
            <small>
              {r.time} {r.actor}
            </small>
            <span>
              {r.detail} {r.bin} {r.sku} {r.qty == null ? '' : r.qty + ' 箱'}
            </span>
          </div>
        ))}
        <button className="ln-link" onClick={() => go('pick', 'new')}>
          建立揀貨批次
        </button>
      </section>
    )
  }
  const stop = wave && nextStop(wave)
  const first = wave?.orders.find((id) => s.parcels[id].state !== 'shipped')
  const title = (
    <Title
      title={wave ? '揀貨批次 ' + wave.id : '建立揀貨批次'}
      note={
        wave
          ? wave.orders.length + ' 張出貨單 · 已揀 ' + picked(wave) + ' / ' + total(wave.route) + ' 箱'
          : '按儲位順序合併路線，建立後預留現貨。'
      }
      current={wave?.id ?? 'new'}
      choices={[
        { id: 'new', text: '＋ 建立批次' },
        ...s.waves.map((w) => ({ id: w.id, text: w.id + '　' + (nextStop(w) ? '揀貨中' : '已揀完') })),
      ]}
      change={(id) => go('pick', id)}
    />
  )
  if (!wave)
    return (
      <>
        {title}
        <Build {...props} />
      </>
    )
  const terminal = stop ? (
    <Scanner
      key={s.log.length}
      tag="手持終端　/　揀貨"
      actor={people.pick}
      steps={[locationStep(stop.bin), goods(stop.sku)]}
      limit={stop.qty - stop.taken}
      label="確認取貨"
      submit={(qty) =>
        act({ op: 'pick', wave: wave.id, bin: stop.bin, sku: stop.sku, qty }, 'pick', wave.id)
      }
      info={
        <>
          <Product sku={stop.sku} caption="本格待揀" number={stop.qty - stop.taken + ' 箱'} />
          <p>
            前往 {stop.bin}　·　第 {wave.route.indexOf(stop) + 1} / {wave.route.length} 站
          </p>
        </>
      }
    />
  ) : (
    <Station tag="包裝區交接" actor={people.pick}>
      <h2>{first ? '整批已揀齊' : '整批已出貨'}</h2>
      <p>
        {wave.orders.join('、')}　共 {picked(wave)} 箱
      </p>
      <button className="ln-primary" onClick={() => go('pack', first ?? wave.orders[0])}>
        {first ? '前往分箱出貨' : '查閱出貨明細'}
      </button>
    </Station>
  )
  return (
    <>
      {title}
      <Split
        terminal={
          <>
            {terminal}
            {!picked(wave) && (
              <button
                className="ln-action"
                onClick={() =>
                  ask('解除批次 ' + wave.id, '所有預留量會回到可用庫存，原出貨單回到待分批。', () =>
                    act({ op: 'release', wave: wave.id }, 'pick', 'new'),
                  )
                }
              >
                解除批次與預留
              </button>
            )}
            {orders.some((o) => !s.parcels[o.id]) && (
              <button className="ln-action" onClick={() => go('pick', 'new')}>
                建立另一批
              </button>
            )}
          </>
        }
      >
        <Rack
          s={s}
          focus={stop?.bin}
          route={wave.route.filter((r) => r.taken < r.qty).map((r) => r.bin)}
          mode="out"
          inspect={(sku) => go('stock', sku)}
        />
        <h3>路線與原單　{wave.orders.join(' / ')}</h3>
        {wave.route.map((r) => (
          <div key={r.bin} className={'ln-line ' + (r === stop ? 'is-next' : '')}>
            <b>{r.bin}</b>
            <span>{item(r.sku).name}</span>
            <small>{r.sku}</small>
            <strong>
              {r.taken === r.qty ? <Check size={17} /> : null}
              {r.taken} / {r.qty}
            </strong>
          </div>
        ))}
      </Split>
    </>
  )
}
const status = (s: Warehouse, id: string) =>
  !s.parcels[id]
    ? '待分批'
    : !ready(s, id)
      ? '揀貨中'
      : { open: '待裝箱', sealed: '已封箱', shipped: '已出貨' }[s.parcels[id].state]
export function Packing({ s, target, go, act, ask }: Work) {
  const o =
    orderById(target) ??
    orders.find((o) => ready(s, o.id) && s.parcels[o.id].state !== 'shipped') ??
    orders.find((o) => assigned(s, o.id)) ??
    orders[0]
  const ref = o.id,
    wave = assigned(s, ref)
  const p = s.parcels[ref],
    code = box(ref)
  const [desired, select] = useState('')
  const lines = p ? pending(s, o) : []
  const line = lines.find((l) => l.sku === desired) ?? lines[0]
  const other = orders.find((v) => v !== o && ready(s, v.id) && s.parcels[v.id].state !== 'shipped')
  const shipped = p?.state === 'shipped',
    sealed = p?.state === 'sealed'
  const terminal = !ready(s, ref) ? (
    <Station tag="包裝區" actor={people.pack}>
      <h2>{wave ? '此批尚未揀完' : '訂單還沒分批'}</h2>
      <p>請先完成整批揀貨，再依出貨單分箱。</p>
      <button className="ln-primary" onClick={() => go('pick', wave?.id ?? 'new')}>
        {wave ? '接續 ' + wave.id + ' 揀貨' : '建立揀貨批次'}
      </button>
    </Station>
  ) : shipped ? (
    <Station tag="出貨紀錄" actor={people.pack}>
      <h2>{code} 已出貨</h2>
      <p>
        交運單　LANE-{ref.slice(-3)} · {o.to}
      </p>
      <button
        className="ln-primary"
        onClick={() => (other ? go('pack', other.id) : go('stock', o.lines[0].sku))}
      >
        {other ? '接續 ' + other.id : '檢查庫存履歷'}
      </button>
    </Station>
  ) : line ? (
    <Scanner
      key={s.log.length + line.sku}
      actor={people.pack}
      tag="手持終端　/　分箱"
      steps={[boxStep(ref), goods(line.sku)]}
      label="確認裝入"
      limit={line.qty - (p.filled[line.sku] || 0)}
      submit={(qty) => act({ op: 'pack', ref, box: code, sku: line.sku, qty }, 'pack', ref)}
      info={
        <>
          <Product
            sku={line.sku}
            caption="待裝入"
            number={line.qty - (p.filled[line.sku] || 0) + ' 箱'}
          />
          <label className="ln-field">
            核對商品
            <select value={line.sku} onChange={(e) => select(e.target.value)}>
              {lines.map((l) => (
                <option value={l.sku} key={l.sku}>
                  {item(l.sku).name} · {l.sku}
                </option>
              ))}
            </select>
          </label>
        </>
      }
    />
  ) : (
    <Scanner
      key={s.log.length}
      actor={people.pack}
      tag={sealed ? '出貨覆核' : '封箱覆核'}
      steps={[boxStep(ref)]}
      label={sealed ? '確認交運出貨' : '確認封箱'}
      info={
        <>
          <h2>
            {code} {sealed ? '已封箱' : '已裝齊'}
          </h2>
          <p>
            {o.store} · 共 {total(o.lines)} 箱
          </p>
        </>
      }
      submit={() => act({ op: sealed ? 'ship' : 'seal', ref, box: code }, 'pack', ref)}
    />
  )
  return (
    <>
      <Title
        title="分箱出貨"
        note={(wave?.id ?? '待分批') + '　/　' + ref + ' · ' + o.store}
        current={ref}
        choices={orders.map((o) => ({ id: o.id, text: o.id + '　' + status(s, o.id) }))}
        change={(id) => go('pack', id)}
      />
      <Split
        terminal={
          <>
            {terminal}
            {sealed && (
              <button
                className="ln-action"
                onClick={() =>
                  ask('拆封 ' + code, '保留已裝數量。重新核對後才能再次封箱。', () =>
                    act({ op: 'open', ref, box: code }, 'pack', ref),
                  )
                }
              >
                拆封重裝
              </button>
            )}
          </>
        }
      >
        <article className="ln-slip">
          <header>
            <div>
              <small>
                {wave?.id}　{ref}　／　{status(s, ref)}
              </small>
              <h2>{o.store}</h2>
              <p>{o.to}</p>
            </div>
            <div>
              <Barcode code={code} />
              <b>{code}</b>
            </div>
          </header>
          {o.lines.map((l) => (
            <div className="ln-line" key={l.sku}>
              <b>{l.sku}</b>
              <span>{item(l.sku).name}</span>
              {p?.state === 'open' && !!p.filled[l.sku] && (
                <button
                  className="ln-link"
                  onClick={() => act({ op: 'unpack', ref, box: code, sku: l.sku, qty: 1 }, 'pack', ref)}
                >
                  <Undo2 size={14} />
                  取出一箱
                </button>
              )}
              <strong>
                {p?.filled[l.sku] || 0} / {l.qty}
              </strong>
            </div>
          ))}
          <footer>
            {line || !p ? '未裝齊，無法封箱' : '品項與數量已核對'}
            <b>
              實裝 {p ? packed(p) : 0} / {total(o.lines)} 箱
            </b>
          </footer>
        </article>
        <h3>切換出貨單</h3>
        {orders.map((v) => (
          <button
            className="ln-line"
            key={v.id}
            aria-pressed={v.id === ref}
            onClick={() => go('pack', v.id)}
          >
            <b>{v.id}</b>
            <span>{v.store}</span>
            <small>{box(v.id)}</small>
            <strong>{status(s, v.id)}</strong>
          </button>
        ))}
      </Split>
    </>
  )
}

export function Counting({ s, target, go, act, ask }: Work) {
  const b = binById(target) ?? binById(s.audits.find((a) => active(s, a.bin) === a)?.bin ?? 'C-02')
  const bin = b.id,
    sku = b.sku,
    a = active(s, bin),
    blind = a?.state === 'count' || a?.state === 'recount'
  const [reason, set] = useState('')
  const latest = [...s.audits].reverse().find((t) => t.bin === bin)
  const blocked =
    reserved(s, bin) > 0
      ? '此格有揀貨預留，請先取貨或解除批次。'
      : free(s, sku) - room(s, b) < waiting(s, sku)
        ? '月台有商品需要這一格，請先上架。'
        : ''
  const terminal = !a ? (
    <Station tag="派發盤點" actor={people.supervisor}>
      <Product sku={sku} caption="選取儲位" number={bin} />
      {latest && (
        <p>
          上次 {latest.id} ·{' '}
          {latest.state === 'cancelled'
            ? '已取消'
            : latest.reason
              ? latest.before + ' → ' + latest.second + ' 箱，' + latest.reason
              : '帳實相符'}
          。
        </p>
      )}
      {blocked ? (
        <>
          <p className="ln-warn">{blocked}</p>
          <button
            className="ln-primary"
            onClick={() =>
              reserved(s, bin)
                ? go(
                    'pick',
                    s.waves.find((w) => w.route.some((r) => r.bin === bin && r.qty > r.taken))?.id,
                  )
                : go('receive', supply.find((r) => r.sku === sku)?.id)
            }
          >
            前往處理
          </button>
        </>
      ) : (
        <>
          <p>
            開始後鎖定 {bin}，由{people.count}清點。此格最多放 {b.limit} 箱。
          </p>
          <button className="ln-primary" onClick={() => act({ op: 'assign', bin }, 'count', bin)}>
            開始盤點 {bin}
          </button>
        </>
      )}
    </Station>
  ) : blind ? (
    <Scanner
      key={s.log.length}
      actor={a.state === 'count' ? people.count : people.pick}
      tag={a.state === 'count' ? '手持終端　/　初盤' : '交接第二人複盤'}
      steps={[locationStep(bin), goods(sku)]}
      blind
      limit={b.limit}
      label={a.state === 'count' ? '提交初盤' : '提交複盤'}
      info={
        <>
          <Product sku={sku} caption="儲位" number={bin} />
          <p>
            {a.state === 'count'
              ? '請按現場實數清點，空格填 0。'
              : '初盤與帳面不符，請另一位倉員獨立重數。'}
          </p>
        </>
      }
      submit={(qty) =>
        act({ op: a.state === 'count' ? 'count' : 'recount', bin, sku, id: a.id, qty }, 'count', bin)
      }
    />
  ) : (
    <Station tag="主管複核" actor={people.supervisor}>
      <h2>
        {bin} 差異 {a.second! - a.before} 箱
      </h2>
      <p>
        帳面 {a.before}　初盤 {a.initial}　複盤 {a.second} 箱
      </p>
      <label className="ln-field">
        差異原因
        <select value={reason} onChange={(e) => set(e.target.value)}>
          <option value="">選擇原因</option>
          {reasons(a.second! - a.before).map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      <button
        className="ln-primary"
        disabled={!reason}
        onClick={() =>
          ask(
            '核准盤點調整',
            bin + ' 由 ' + a.before + ' 箱變為 ' + a.second + ' 箱。原因為' + reason + '。',
            () => act({ op: 'approve', id: a.id, reason }, 'count', bin),
          )
        }
      >
        核准調整庫存
      </button>
      <button className="ln-link" onClick={() => act({ op: 'again', id: a.id }, 'count', bin)}>
        退回重新複盤
      </button>
    </Station>
  )
  return (
    <>
      <Title
        title="盤點複核"
        note={a ? a.id + '　/　' + bin + ' 已鎖定' : '從貨架選取儲位，以箱為單位清點。'}
        choices={bins.map((b) => ({
          id: b.id,
          text: b.id + '　' + item(b.sku).name + (active(s, b.id) ? ' · 盤點中' : ''),
        }))}
        current={bin}
        change={(id) => go('count', id)}
      />
      <Split
        terminal={
          <>
            {terminal}
            {a && (
              <button
                className="ln-action"
                onClick={() =>
                  ask('取消盤點 ' + a.id, '保留已登記的清點紀錄，庫存不調整。', () =>
                    act({ op: 'cancel', id: a.id }, 'count', bin),
                  )
                }
              >
                取消盤點並解鎖
              </button>
            )}
          </>
        }
      >
        <Rack s={s} focus={bin} blind={blind} onSelect={(id) => go('count', id)} />
        <h3>盤點紀錄</h3>
        {!s.audits.length && <p>尚未派發盤點。</p>}
        {[...s.audits].reverse().map((t) => (
          <button className="ln-line" key={t.id} onClick={() => go('count', t.bin)}>
            <b>{t.id}</b>
            <span>{t.bin}</span>
            <small>{t.reason ?? ''}</small>
            <strong>
              {
                {
                  count: '初盤中',
                  recount: '待複盤',
                  approve: '待核准',
                  done: t.reason ? '已調整' : '帳實相符',
                  cancelled: '已取消',
                }[t.state]
              }
            </strong>
          </button>
        ))}
      </Split>
    </>
  )
}

export function Stock({ s, target, go }: Work) {
  const sku = item(target)?.code ?? 'F110'
  const log = s.log.filter((r) => r.sku === sku).reverse()
  const own = bins.filter((b) => b.sku === sku)
  const current = inventory(s, sku)
  return (
    <>
      <Title
        title="庫存履歷"
        note="現有量包含月台、架上、揀貨車和已裝未出貨。"
        choices={products.map((p) => ({ id: p.code, text: p.code + '　' + p.name }))}
        current={sku}
        change={(id) => go('stock', id)}
      />
      <div className="ln-tablewrap" tabIndex={0} role="region" aria-label="商品存量">
        <table>
          <thead>
            <tr>
              {[
                '商品',
                '現有',
                '月台',
                '架上',
                '預留',
                '盤點鎖定',
                '可用',
                '揀貨車',
                '裝箱',
                '已出貨',
              ].map((l) => (
                <th key={l}>{l}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const inv = inventory(s, p.code)
              return (
                <tr key={p.code} className={p.code === sku ? 'is-next' : ''}>
                  <th>
                    <button aria-pressed={p.code === sku} onClick={() => go('stock', p.code)}>
                      {p.code}　{p.name}
                    </button>
                  </th>
                  {[
                    inv.physical,
                    inv.dock,
                    inv.shelf,
                    inv.held,
                    inv.locked,
                    inv.usable,
                    inv.cart,
                    inv.packed,
                    inv.shipped,
                  ].map((n, i) => (
                    <td key={i}>{i === 5 ? <b>{n}</b> : n}</td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <small className="ln-table-tip">左右滑動查看全部庫存欄位 →</small>
      <div className="ln-history">
        <section>
          <h2>
            {item(sku).name} · 可用 {current.usable} 箱
          </h2>
          {own.map((b) => (
            <button className="ln-line" key={b.id} onClick={() => go('count', b.id)}>
              <b>{b.id}</b>
              <span>
                架上 {s.shelf[b.id]} / {b.limit}
              </span>
              <strong>{active(s, b.id) ? '盤點中' : '盤點'} →</strong>
            </button>
          ))}
          {supply
            .filter((r) => r.sku === sku)
            .map((r) => (
              <button key={r.id} className="ln-line" onClick={() => go('receive', r.id)}>
                <b>{r.id}</b>
                <span>未收 {r.qty - (s.received[r.id] || 0)} 箱</span>
                <strong>入貨 →</strong>
              </button>
            ))}
        </section>
        <section>
          <h2>異動紀錄　{sku}</h2>
          {log.map((r, i) => (
            <div className="ln-entry" key={i}>
              <small>
                {r.time}
                <br />
                {r.actor}
              </small>
              <span>
                {r.detail}
                {r.bin ? ' · ' + r.bin : ''}
                {r.qty != null ? '　' + r.qty + ' 箱' : ''}
                {r.wave && r.ref !== r.wave && <small>{r.wave}</small>}
              </span>
              <button
                className="ln-link"
                onClick={() =>
                  r.ref.startsWith('SO')
                    ? go('pack', r.ref)
                    : r.ref.startsWith('CC')
                      ? go('count', r.bin)
                      : r.wave
                        ? go('pick', r.wave)
                        : go('receive', r.ref)
                }
              >
                {r.ref} →
              </button>
            </div>
          ))}
          <div className="ln-entry">
            <small>08:00</small>
            <span>期初庫存　{own.reduce((n, b) => n + b.start, 0)} 箱</span>
          </div>
        </section>
      </div>
    </>
  )
}
