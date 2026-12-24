import {
  ArrowLeft,
  ArrowRight,
  Check,
  CornerDownRight,
  PackageOpen,
  Truck,
  RotateCcw,
  Store,
} from 'lucide-react'
import {
  available,
  balance,
  freightIfFinal,
  group,
  held,
  inHand,
  money,
  net,
  parcel,
  pending,
  stages,
  tags,
  tickets,
  whole,
  type Order,
  type Parcel,
} from './fulfillment'
import { items, photos, type Show } from './Modals'
type Props = { o: Order; show: Show; buyer: boolean }
function state(o: Order, i: number) {
  const u = o.units[i]
  if (u.refund) return o.grants.find((g) => g.id === u.refund)?.done ? '已退款' : '待退款'
  if (u.ticket) {
    const t = o.tickets.find((t) => t.id === u.ticket)!
    return t.kind + ' · ' + tickets[t.stage]
  }
  if (!u.parcel) return u.hold ? '預購中' : '待出貨'
  return stages[parcel(o, u.parcel)!.stage]
}
function Products({ o }: { o: Order }) {
  return (
    <section className="pi-products">
      <h2>
        訂購商品 <span>共 {o.units.length} 件</span>
      </h2>
      {group(o, whole(o)).map((i) => {
        const labels = [...new Set(i.ids.map((id) => state(o, id)))]
        return (
          <div className="pi-line" key={i.sku}>
            <img src={photos[i.index]} alt="" />
            <div className="pi-name">
              <strong>{i.name}</strong>
              <small>
                {i.variant} · {money(i.price)} × {i.count}
              </small>
            </div>
            <div className="pi-states">
              {labels.map((label) => (
                <span key={label} data-status={label}>
                  {i.ids.filter((id) => state(o, id) === label).length} 件{label}
                </span>
              ))}
            </div>
            <div className="pi-price">
              <b>{money(i.paid)}</b>
              <small>折抵 {money(i.price * i.count - i.paid)}</small>
            </div>
          </div>
        )
      })}
    </section>
  )
}
function Totals({ o, buyer }: Pick<Props, 'o' | 'buyer'>) {
  const { goods, paid, refunded, due, retained } = balance(o)
  return (
    <section className="pi-receipt">
      <div className="pi-between">
        <h2>付款明細</h2>
        <span className="pi-stamp">{!retained ? '已退清' : refunded ? '部分退款' : '已付款'}</span>
      </div>
      <dl>
        <dt>商品金額</dt>
        <dd>{money(goods)}</dd>
        <dt>訂單折扣</dt>
        <dd>−{money(o.discount)}</dd>
        <dt>{o.home ? '宅配' : '超商'}運費</dt>
        <dd>{money(o.freight)}</dd>
        <dt>信用卡已付</dt>
        <dd>{money(paid)}</dd>
        {refunded > 0 && (
          <>
            <dt>已刷退</dt>
            <dd>−{money(refunded)}</dd>
          </>
        )}
        {due > 0 && (
          <>
            <dt className="pi-red">待退回</dt>
            <dd className="pi-red">{money(due)}</dd>
          </>
        )}
      </dl>
      <div className="pi-between">
        <b>{buyer ? '目前實付' : '目前實收'}</b>
        <strong>NT{money(retained)}</strong>
      </div>
      {due > 0 && <small>完成退款後 {money(retained - due)}</small>}
    </section>
  )
}
function History({ o, buyer }: Pick<Props, 'o' | 'buyer'>) {
  return (
    <section className="pi-history">
      <h2>{buyer ? '訂單動態' : '處理紀錄'}</h2>
      <ol>
        {o.history
          .filter((e) => !buyer || !e.internal)
          .reverse()
          .map((e, i) => (
            <li key={e.date + i}>
              <time>{e.date}</time>
              {e.message}
            </li>
          ))}
      </ol>
    </section>
  )
}
function Refunds({ o, buyer, show }: Props) {
  if (!o.grants.length) return null
  return (
    <section className="pi-tasks">
      <h2>退款紀錄</h2>
      {o.grants
        .slice()
        .reverse()
        .map((g) => (
          <div className="pi-job" key={g.id}>
            <div className="pi-between">
              <strong>{g.origin}</strong>
              <b className={!g.done ? 'pi-red' : ''}>
                {g.done ? '已退款' : buyer || !g.attempts ? '待退款' : '刷退失敗'} · {money(g.value)}
              </b>
            </div>
            <p>
              {items(o, g.ids)} ・ {money(net(o, g.ids))}
              {g.freight > 0 ? ' ＋ 運費 ' + money(g.freight) : ''}
            </p>
            <small>
              {g.id} · 原信用卡{!buyer && g.attempts ? ' · 已送出 ' + g.attempts + ' 次' : ''}
            </small>
            {!buyer && !g.done && (
              <div className="pi-tools">
                <button
                  className="pi-action"
                  onClick={() =>
                    show({
                      title: '核對原卡刷退',
                      body:
                        g.id +
                        ' · ' +
                        items(o, g.ids) +
                        '。退回 ' +
                        money(g.value) +
                        (g.freight ? '，含原始運費 ' + money(g.freight) : '') +
                        '，本筆完成後不再重複退款。',
                      cmd: { type: 'refund', grant: g.id, fail: false },
                      confirm: '確認刷退 ' + money(g.value),
                    })
                  }
                >
                  {g.attempts ? '重試刷退' : '原卡退款'}
                </button>
                <button
                  onClick={() =>
                    show({
                      title: '模擬刷退失敗',
                      body: '模擬金流未回應，保留待退款和原有實收。顧客端仍會看到待退款。',
                      cmd: { type: 'refund', grant: g.id, fail: true },
                      confirm: '模擬失敗',
                    })
                  }
                >
                  模擬失敗
                </button>
              </div>
            )}
          </div>
        ))}
    </section>
  )
}
function Returns({ o, buyer, show }: Props) {
  if (!o.tickets.length) return null
  return (
    <section className="pi-tasks">
      <h2>退換貨進度</h2>
      {o.tickets
        .slice()
        .reverse()
        .map((t) => (
          <div className="pi-job" key={t.id}>
            <div className="pi-between">
              <strong>
                {t.kind} · {t.id}
              </strong>
              <b>{tickets[t.stage]}</b>
            </div>
            <p>
              {items(o, t.ids)} · {t.reason}
            </p>
            <small>
              原包裹 {t.parcel} · 實付 {money(net(o, t.ids))}
            </small>
            {buyer && t.stage === 'shipping' && <p>已安排宅配到府收回，請備妥商品。</p>}
            {buyer && t.stage === 'open' && (
              <button
                className="pi-sub"
                onClick={() =>
                  show({
                    title: '撤回申請',
                    body: t.id + ' 將結案，商品會恢復可申請狀態。',
                    cmd: { type: 'withdraw', ticket: t.id },
                    confirm: '確認撤回',
                  })
                }
              >
                撤回申請
              </button>
            )}
            {!buyer && t.stage === 'open' && (
              <button
                className="pi-action"
                onClick={() =>
                  show({
                    title: '受理' + t.kind,
                    body: t.id + ' · ' + items(o, t.ids) + '。安排宅配到府取回，收到退件後再驗收。',
                    cmd: { type: 'accept', ticket: t.id },
                    confirm: '安排收回',
                  })
                }
              >
                受理{t.kind}
              </button>
            )}
            {!buyer && t.stage === 'shipping' && (
              <button
                className="pi-action"
                onClick={() =>
                  show({
                    title: '退件驗收',
                    body:
                      '模擬收回 ' +
                      items(o, t.ids) +
                      '，品項與件數相符。' +
                      (t.kind === '換貨'
                        ? '通過後可補寄同款。'
                        : '核准退款 ' +
                          money(net(o, t.ids) + freightIfFinal(o, t.ids)) +
                          '，仍需辦理原卡退款。'),
                    cmd: { type: 'inspect', ticket: t.id },
                    confirm: '驗收通過',
                  })
                }
              >
                模擬收回並驗收
              </button>
            )}
            {!buyer && t.stage === 'exchange' && (
              <button
                className="pi-action"
                onClick={() =>
                  show({
                    title: '換貨補寄',
                    body:
                      items(o, t.ids) +
                      ' · ' +
                      parcel(o, t.parcel)?.dest +
                      '，保留原折扣及實付，免運費。',
                    cmd: { type: 'replace', ticket: t.id },
                    confirm: '確認補寄',
                  })
                }
              >
                補寄同款
              </button>
            )}
          </div>
        ))}
    </section>
  )
}
function Tracking({ p }: { p: Parcel }) {
  const missed = ['missed', 'resent', 'void'].includes(p.stage)
  const last = missed ? '未取退回' : '已收件'
  const labels = p.dest.startsWith('宅配') ? ['已交寄', '配送中', last] : ['已交寄', '已到店', last]
  return (
    <div className="pi-track" data-failed={missed}>
      {labels.map((s, i) => {
        const on =
          i === 0 ||
          (i === 1 && (p.stage !== 'sent' || p.dest.startsWith('宅配'))) ||
          p.stage === 'done' ||
          missed
        return (
          <div key={s} data-done={on}>
            <span>{on && <Check size={13} />}</span>
            {s}
          </div>
        )
      })}
    </div>
  )
}
function Shipments({ o, buyer, show }: Props) {
  if (!o.parcels.length) return null
  return (
    <section className="pi-shipments">
      <h2>
        {buyer ? '包裹追蹤' : '分批出貨'} <span>{o.parcels.length} 包</span>
      </h2>
      {o.parcels
        .slice()
        .reverse()
        .map((p, index) => {
          const step = (to: 'store' | 'done' | 'missed', title: string) => (
            <button
              className={to === 'missed' ? 'pi-link' : 'pi-sub'}
              onClick={() =>
                show({
                  title,
                  body:
                    p.id +
                    ' · ' +
                    p.dest +
                    '。' +
                    (to === 'missed'
                      ? '超過取件期限，包裹已退回店家，可另安排重寄或取消。'
                      : '更新後店家與顧客可同步查看進度。'),
                  cmd: { type: 'step', parcel: p.id, to },
                  confirm: '確認' + stages[to],
                })
              }
            >
              {title}
            </button>
          )
          return (
            <div className="pi-job" key={p.id}>
              <div className="pi-between">
                <strong>
                  包裹 {o.parcels.length - index} · {p.id}
                </strong>
                <b className={p.stage === 'missed' ? 'pi-red' : ''}>{stages[p.stage]}</b>
              </div>
              <small>
                {p.date} 交寄 · {p.dest}
              </small>
              {p.origin && <small>補寄來源 {p.origin}</small>}
              <div className="pi-manifest">
                {group(o, p.ids).map((i) => (
                  <span key={i.sku}>
                    <img alt="" src={photos[i.index]} />
                    {i.name} × {i.count}
                  </span>
                ))}
              </div>
              {buyer && <Tracking p={p} />}
              {p.stage === 'sent' && (
                <div className="pi-tools">
                  {o.home ? step('done', '模擬宅配簽收') : step('store', '模擬到店')}
                </div>
              )}
              {p.stage === 'store' && (
                <div className="pi-tools">
                  {step('done', '模擬取件')}
                  {step('missed', '模擬未取退回')}
                </div>
              )}
              {p.stage === 'missed' && !buyer && (
                <div className="pi-tools">
                  <button
                    className="pi-action"
                    onClick={() => show({ title: '改門市重寄', parcel: p })}
                  >
                    改門市重寄
                  </button>
                  <button
                    onClick={() =>
                      show({
                        title: '取消未取包裹',
                        body:
                          items(o, p.ids) +
                          '。核准退款 ' +
                          money(net(o, p.ids) + freightIfFinal(o, p.ids)) +
                          '，之後無法重寄。',
                        cmd: { type: 'void', parcel: p.id },
                        confirm: '取消包裹並核退',
                      })
                    }
                  >
                    取消此包裹
                  </button>
                </div>
              )}
              {p.stage === 'missed' && buyer && <small>退回店家，待客服協助重寄或退款。</small>}
              {buyer && inHand(o, p).length > 0 && (
                <button className="pi-sub" onClick={() => show({ title: '申請退換貨', parcel: p })}>
                  申請退換貨
                </button>
              )}
            </div>
          )
        })}
    </section>
  )
}
function Waiting({ o, buyer, show }: Props) {
  const ready = available(o).length,
    pre = held(o).length
  if (!pre && !ready) return null
  return (
    <div className="pi-ready">
      <PackageOpen size={25} strokeWidth={1.6} />
      <div>
        <strong>{ready ? ready + ' 件' + (buyer ? '備貨中' : '現貨可先寄') : '等待預購到貨'}</strong>
        <p>{pre ? pre + ' 件年誌預購 · 預計 11/18 到貨' : '分批寄送不加收運費'}</p>
      </div>
      {!buyer && (
        <button className="pi-action" onClick={() => show({ title: ready ? '分批出貨' : '預購到貨' })}>
          {ready ? '安排出貨' : '預購到貨'} <ArrowRight size={17} />
        </button>
      )}
    </div>
  )
}
export default function Detail({
  o,
  buyer,
  show,
  switchRole,
  back,
}: { switchRole: () => void; back: () => void } & Props) {
  const props = { o, buyer, show }
  const { retained, due, refunded } = balance(o)
  const exception = tags(o).some((t) => ['退換貨', '未取退回', '待退款'].includes(t))
  return (
    <article className="pi-detail">
      <header>
        <div className="pi-mobile">
          {!buyer && (
            <button className="pi-back" onClick={back}>
              <ArrowLeft size={17} />
              訂單列表
            </button>
          )}
          <small>
            {due > 0 ? '待退款 ' + money(due) + ' · ' : ''}
            {refunded > 0 ? '實付' : '已付'} NT{money(retained)}
          </small>
        </div>
        <div className="pi-heading">
          <div>
            <small>{o.history[0].date} 下單</small>
            <h1>
              {buyer ? '我的訂單 ' : ''}
              {o.id}
              {!buyer && <span>{o.buyer}</span>}
            </h1>
          </div>
          <button className="pi-switch" onClick={switchRole}>
            {buyer ? <Store size={18} /> : <Truck size={18} />}
            {buyer ? '回店家訂單' : '顧客追蹤頁'}
            <ArrowRight size={16} />
          </button>
        </div>
      </header>
      <div className="pi-paper">
        <div className="pi-goods">
          {!exception && <Waiting {...props} />}
          {buyer && !pending(o).length && tags(o)[0] === '結案' && (
            <p className="pi-notice">
              {balance(o).retained
                ? '訂單已完成。需要退換貨，可從各包裹提出申請。'
                : '本單已全額退款。'}
            </p>
          )}
          <Refunds {...props} />
          <Returns {...props} />
          {(buyer || exception) && <Shipments {...props} />}
          {exception && <Waiting {...props} />}
          <Products o={o} />
          {!buyer && !!pending(o).length && (
            <div className="pi-foot-actions">
              {held(o).length > 0 && available(o).length > 0 && (
                <button onClick={() => show({ title: '預購到貨' })}>
                  <CornerDownRight size={16} />
                  預購到貨
                </button>
              )}
              <button onClick={() => show({ title: '取消未寄商品' })}>取消未寄商品</button>
            </div>
          )}
          {!buyer && !exception && <Shipments {...props} />}
          {!buyer && o.parcels.some((p) => inHand(o, p).length > 0) && (
            <button className="pi-sub" onClick={switchRole}>
              <RotateCcw size={16} />
              切換顧客申請退換貨
            </button>
          )}
        </div>
        <aside>
          <Totals {...props} />
          <section className="pi-address">
            <h2>收件資訊</h2>
            <strong>{o.home ? '宅配到府' : '超商取貨'}</strong>
            <p>
              {o.buyer} · {o.dest}
            </p>
          </section>
          <History {...props} />
        </aside>
      </div>
    </article>
  )
}
