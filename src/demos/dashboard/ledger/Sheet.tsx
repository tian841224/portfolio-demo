import { Dialog, dealTarget, offerTarget, type Workspace } from './kit'
import { income, methods, money, owners, quoteID, shift, totals, type Owner, type Task } from './model'
const labels = {
  new: '新增商機',
  client: '新增客戶',
  task: '安排跟進',
  finish: '完成跟進',
  lost: '標記未成交',
  reopen: '重新開啟',
  edit: '編輯商機',
  draft: '建立修訂版',
  reset: '重設展示',
  return: '退回調整',
  sign: '確認簽回',
  send: '送交客戶',
}
export function SheetForm({ w, reset }: { w: Workspace; reset: () => void }) {
  const { sheet: s, show, run, day, data, error } = w
  if (!s || s.type === 'send') return null
  const d = w.deal!
  const q = d?.quotes.at(-1)
  const title = s.type === 'client' && s.client ? '編輯客戶' : labels[s.type]
  const person = s.type === 'client' ? s.client : undefined
  const deal = s.type === 'edit' ? d : undefined
  const owner = (current: Owner = owners[0]) => (
    <label>
      負責人
      <select name="owner" defaultValue={current}>
        {owners.map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
    </label>
  )
  const close = () => show()
  return (
    <Dialog title={title} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const fields = new FormData(e.currentTarget)
          const get = (name: string) => String(fields.get(name) || '').trim()
          switch (s.type) {
            case 'client':
              run(
                {
                  kind: 'client',
                  change: person?.id,
                  client: {
                    name: get('name'),
                    sector: get('sector'),
                    contact: get('contact'),
                    mail: get('mail'),
                  },
                },
                (data) => ({ view: 'clients', id: person?.id || data.clients[0].id }),
              )
              break
            case 'edit':
            case 'new': {
              const plan = {
                title: get('title'),
                brief: get('brief'),
                owner: get('owner') as Owner,
                estimate: Number(get('estimate')),
                close: get('close'),
                probability: Number(get('probability')),
              }
              if (s.type === 'edit') run({ kind: 'edit', id: d.id, plan })
              else
                run({ kind: 'deal', plan, client: get('client') }, (data) => dealTarget(data.deals[0]))
              break
            }
            case 'task':
              run({
                kind: 'task',
                id: d.id,
                task: {
                  method: get('method') as Task['method'],
                  owner: get('owner') as Owner,
                  text: get('text'),
                  due: get('due'),
                },
              })
              break
            case 'finish':
              run({ kind: 'finish', id: d.id, index: s.index, result: get('result') })
              break
            case 'lost':
              run({ kind: 'lost', id: d.id, reason: get('reason') }, () => dealTarget(d))
              break
            case 'reopen':
              run({ kind: 'reopen', id: d.id, date: get('date') }, () => dealTarget(d))
              break
            case 'draft':
              run({ kind: 'draft', id: d.id, previous: d.quotes.length }, () =>
                offerTarget(d, d.quotes.length + 1),
              )
              break
            case 'return':
              run({ kind: 'return', id: d.id, revision: q!.revision, feedback: get('feedback') })
              break
            case 'sign':
              run({ kind: 'sign', id: d.id, revision: q!.revision, accepted: get('agree') === 'on' })
              break
            case 'reset':
              reset()
              break
          }
        }}
      >
        {s.type === 'client' && (
          <>
            <p>請用虛構資料。已送出的報價會保留原聯絡窗口。</p>
            <label>
              公司名稱
              <input name="name" required maxLength={32} defaultValue={person?.name} />
            </label>
            <div className="ld-pair">
              <label>
                產業
                <input name="sector" required maxLength={18} defaultValue={person?.sector} />
              </label>
              <label>
                聯絡窗口
                <input name="contact" required maxLength={22} defaultValue={person?.contact} />
              </label>
            </div>
            <label>
              示範信箱
              <input
                name="mail"
                required
                type="email"
                defaultValue={person?.mail || 'hello@example.test'}
                maxLength={66}
              />
            </label>
          </>
        )}
        {(s.type === 'new' || s.type === 'edit') && (
          <>
            {s.type === 'new' && (
              <label>
                客戶
                <select name="client" defaultValue={s.client}>
                  {data.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              商機名稱
              <input
                name="title"
                required
                maxLength={36}
                defaultValue={deal?.title}
                placeholder="例　門市指標系統設計"
              />
            </label>
            <div className="ld-pair">
              {owner(deal?.owner)}
              <label>
                預計成交日
                <input
                  name="close"
                  required
                  type="date"
                  min={day}
                  defaultValue={deal?.close || shift(day, 28)}
                />
              </label>
              <label>
                預估未稅金額
                <input
                  name="estimate"
                  type="number"
                  required
                  min="1"
                  max="99999999"
                  defaultValue={deal?.estimate}
                />
              </label>
              <label>
                成交機率（%）
                <input
                  name="probability"
                  type="number"
                  min="1"
                  max="99"
                  required
                  defaultValue={deal?.probability ?? 30}
                />
              </label>
            </div>
            {deal && deal.quotes.some((q) => q.sent) && (
              <p>目前預測採用最近發出的未稅報價 {money(income(deal))}。</p>
            )}
            <label>
              需求摘要
              <textarea name="brief" required maxLength={180} defaultValue={deal?.brief} />
            </label>
          </>
        )}
        {s.type === 'task' && (
          <>
            <p>{d.title}</p>
            <div className="ld-pair">
              <label>
                跟進方式
                <select name="method">
                  {methods.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              {owner(d.owner)}
            </div>
            <label>
              跟進日期
              <input name="due" type="date" required min={day} defaultValue={day} />
            </label>
            <label>
              跟進內容
              <textarea name="text" required maxLength={100} />
            </label>
          </>
        )}
        {s.type === 'finish' && (
          <>
            <p>
              {d.tasks[s.index].text}　·　{d.tasks[s.index].owner}
            </p>
            <label>
              跟進結果
              <textarea name="result" required maxLength={160} />
            </label>
          </>
        )}
        {s.type === 'lost' && (
          <>
            <p>「{d.title}」將停止跟進，所有待簽報價會一併撤回。可於未成交清單重新開啟。</p>
            <label>
              未成交原因
              <textarea name="reason" required maxLength={120} />
            </label>
          </>
        )}
        {s.type === 'reopen' && (
          <>
            <p>保留未成交紀錄，原報價不恢復簽回。請重新安排跟進與報價。</p>
            <label>
              預計成交日
              <input type="date" required name="date" min={day} defaultValue={shift(day, 28)} />
            </label>
          </>
        )}
        {s.type === 'draft' && q && (
          <p>複製 {quoteID(d, q)} 的品項和條件。原版本會保留供查閱，將無法簽回。</p>
        )}
        {s.type === 'return' && q && (
          <>
            <p>退回 {quoteID(d, q)} 後，原單無法再簽回。</p>
            <label>
              修改意見
              <textarea required name="feedback" maxLength={160} />
            </label>
          </>
        )}
        {s.type === 'sign' && q && (
          <>
            <p>
              {quoteID(d, q)}　{q.title}
            </p>
            <p>
              含稅合計 NT{money(totals(q).total)}，訂金 NT{money(totals(q).first)}
              。簽回後會成立一張訂單。
            </p>
            <label className="ld-consent">
              <input type="checkbox" name="agree" required />
              我以 {q.client.name} 窗口 {q.client.contact} 的身分確認金額與條款。
            </label>
            <p>此簽回僅供模擬，無法律效力，不會扣款。</p>
          </>
        )}
        {s.type === 'reset' && <p>此分頁的格尺客戶、商機、跟進及報價紀錄會一併還原為展示範例。</p>}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" onClick={close}>
            取消
          </button>
          <button className="ld-primary">
            {s.type === 'edit' || person ? '儲存變更' : s.type === 'reset' ? '確認重設' : title}
          </button>
        </footer>
      </form>
    </Dialog>
  )
}
