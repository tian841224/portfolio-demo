export const people = [
  {
    id: 'home',
    name: '林亭妤',
    unit: 'K1-A317',
    district: '新北市板橋區',
    purchased: '2026/04/23',
    until: '2028/04/22',
  },
  {
    id: 'studio',
    name: '伍子桓',
    unit: 'K1-B425',
    district: '臺北市中山區',
    purchased: '2026/08/17',
    until: '2028/08/16',
  },
  {
    id: 'store',
    name: '高雨希',
    unit: 'K1-C108',
    district: '臺北市大安區',
    purchased: '2025/10/10',
    until: '2027/10/09',
  },
]
export type Person = (typeof people)[number]
export const person = (id: string) => people.find((a) => a.id === id)!
export const stageText = {
  open: '待客服回覆',
  waiting: '待顧客回覆',
  offer: '待選收件時間',
  booked: '已預約收件',
  collected: '處理中',
  sent: '已寄回',
  closed: '已結案',
}
type Step = keyof typeof stageText
export type Service = '收回檢測' | '到府換貨'
export type Author = 'customer' | 'assistant' | 'staff' | 'internal' | 'notice'
export type Message = { author: Author; text: string; time: number }
export type Thread = { topic: string; messages: Message[]; choices: string[]; risk: boolean }
export type Ticket = Thread & {
  id: string
  user: string
  stage: Step
  due?: number
  plan?: Service
  slot?: number
  round: number
  stars?: number
  trip: number
}
export type State = { time: number; tickets: Ticket[]; threads: Record<string, Thread> }
export type Action =
  | { op: 'ask'; user: string; text: string }
  | { op: 'fresh' | 'open' | 'attach'; user: string }
  | { op: 'reply' | 'note' | 'comment' | 'reopen'; id: string; text: string }
  | { op: 'offer'; id: string; service: Service }
  | { op: 'book'; id: string; slot: number }
  | { op: 'decline' | 'collect' | 'send' | 'close'; id: string }
  | { op: 'rate'; id: string; stars: number }

const day = 1440
const pad = (n: number) => String(n).padStart(2, '0')
export function date(time: number) {
  const d = new Date(Date.UTC(2026, 10, 17, 0, time))
  return pad(d.getUTCMonth() + 1) + '/' + pad(d.getUTCDate())
}
export const hour = (time: number) => pad(Math.floor((time % day) / 60)) + ':' + pad(time % 60)
export const stamp = (time: number) => date(time) + ' ' + hour(time)
export const period = (time: number) => stamp(time) + '–' + hour(time + 180)
export function deadline(now: number, minutes: number) {
  let left = minutes,
    dayStart = Math.floor(now / day) * day
  let from = Math.max(540, now - dayStart)
  while (from + left > 1080) {
    left -= Math.max(0, 1080 - from)
    dayStart += day
    from = 540
  }
  return dayStart + from + left
}
export const status = (t: Ticket) =>
  t.stage === 'sent' && t.plan === '到府換貨' ? '已交付' : stageText[t.stage]
export const waitText = (t: Ticket, now: number) => {
  if (t.due === undefined) return status(t)
  const delta = t.due - now
  if (delta === 0) return '現在到期'
  const minutes = Math.abs(delta)
  const h = Math.floor(minutes / 60),
    m = minutes % 60
  return (delta < 0 ? '逾期 ' : '剩 ') + (h ? h + ' 小時' : '') + (m ? ' ' + m + ' 分' : '')
}
export const slots = (now: number) =>
  [1, 2, 3].flatMap((d) => [10, 14].map((h) => (Math.floor(now / day) + d) * day + h * 60))
export const tracking = (t: Ticket) => 'YR-' + t.id.slice(3) + pad(t.trip)
export const ticket = (s: State, id: string) => s.tickets.find((t) => t.id === id)!
export const active = (s: State, user: string) =>
  s.tickets.find((t) => t.user === user && t.stage !== 'closed')
export const visible = (t: Ticket, agent = false) =>
  t.messages.filter((m) => agent || m.author !== 'internal')
export const priority = (t: Ticket) => t.due ?? (t.stage === 'closed' ? Infinity : 9e8)
export const msg = (author: Author, text: string, time: number): Message => ({ author, text, time })
export const welcome = ['咖啡機不出水', '橘燈一直閃', '咖啡流速很慢', '查詢保固']
export const fresh = (): Thread => ({ topic: '', messages: [], choices: welcome, risk: false })
export function initial(): State {
  const tickets: Ticket[] = [
    {
      ...fresh(),
      id: 'YR-201',
      user: 'home',
      topic: '日常清潔',
      stage: 'closed',
      trip: 0,
      round: 1,
      stars: 5,
      messages: [
        msg('customer', '外殼可以直接沖水嗎？', 562),
        msg('staff', '請勿沖洗機身。完全冷卻且電源已斷開後，只用柔軟乾布擦拭外殼。', 566),
        msg('notice', '顧客已結案，給予 5 顆星。', 570),
      ],
    },
    {
      ...fresh(),
      id: 'YR-202',
      user: 'studio',
      topic: '咖啡流速很慢',
      stage: 'open',
      due: 623,
      trip: 0,
      round: 1,
      messages: [
        msg('customer', '早上換豆子後只滴出幾滴咖啡。', 561),
        msg('assistant', '先停止萃取，請不要在有壓力時轉動把手。', 562),
        msg('customer', '機器已關閉，想請你們收回檢測。', 563),
      ],
    },
    {
      ...fresh(),
      id: 'YR-203',
      user: 'store',
      topic: '橘燈一直閃',
      stage: 'open',
      due: 671,
      trip: 0,
      round: 1,
      messages: [
        msg('customer', '橘燈連續閃爍，水箱仍有水。', 611),
        msg('internal', '上次回電時顧客希望安排下午收件。', 613),
      ],
    },
  ]
  return { time: 634, tickets, threads: Object.fromEntries(people.map((p) => [p.id, fresh()])) }
}
// Risk checks always run before the manual, including follow-ups on an existing ticket.
const risks = [
  /火|焦|煙|烤焦|燒|爆|燃|異味|燙|冒熱|過熱|發熱|融化|熔|異音|破裂|黑掉|塑膠味|燻/,
  /漏電|觸電|電擊|電到|電我|電線|電源線|插[座頭]|跳電|跳閘|短路|有電流|麻麻|冒電|拆|故障碼/,
  /[漏滲滴積進噴淹]水|[漏滲]出|水[漏滲噴]|水從|水.*(?:底部|機底|下方|桌上)|(?:底部|機底|桌上|下方|旁邊|機身).*(?:水|濕|漏|滲|流)|一灘|滴到桌/,
  /smok|flame|leak|shock|burn|electroc|spark|fire|scald|shortcircuit|overheat|flood|melt|boiling/,
]
function danger(text: string) {
  const plain = text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^a-z0-9\p{Script=Han}]/gu, '')
  return risks.some((rule) => rule.test(plain))
}
export const hazard =
  '請立即停止使用，勿觸碰機器、插頭和附近積水。若有起火或人身危險，請遠離並撥 119。請勿拆機或再次通電。'
const riskTopic = '安全異常'
function ask(thread: Thread, p: Person, text: string, now: number) {
  const send = (subject: string, answer: string, choices: string[]) => {
    thread.topic = subject
    thread.messages.push(msg('customer', text, now), msg('assistant', answer, now))
    thread.choices = choices
  }
  if (danger(text) || thread.risk) {
    thread.risk = true
    return send(riskTopic, hazard + ' 請轉接客服安排專業檢查。', [])
  }
  if (/真人|專員|人工客服|找客服|轉接|看不清楚/.test(text)) {
    return send(
      thread.topic || '使用諮詢',
      '請按下方的客服按鈕，將對話轉交服務人員。這是本機模擬，不會連線到真人客服。',
      [],
    )
  }
  if (/保固|保修|期限|保證|保養卡/.test(text)) {
    return send(
      thread.topic || '保固查詢',
      p.unit + ' 的原廠保固到 ' + p.until + '。涵蓋正常使用下的製造瑕疵，實際範圍由服務人員檢查確認。',
      thread.topic ? thread.choices : welcome.slice(0, 3),
    )
  }
  if (/沒水|水箱空|水箱沒有水|低於|水量不足/.test(text)) {
    return send(
      '水量不足',
      '請先關機，待完全冷卻並確認已斷電後，依手冊補充常溫飲用水至上下限之間。若原本已加水仍異常，請停止使用。',
      ['補水後仍異常', '查看保固'],
    )
  }
  if (/仍異常|正常水位|(?<!沒)有水|高於|已確認|沒改善|還是|一樣/.test(text)) {
    return send(
      thread.topic || '操作異常',
      '收到，請先停用，避免反覆啟動。建議轉接客服，服務人員會一併看到前面的對話。',
      [],
    )
  }
  if (/不出水|沒有水|無法出水|沒出水|抽不上|不出咖啡|沒流|出不了水|水出不來|流不出|不流了/.test(text)) {
    return send(
      '咖啡機不出水',
      '先停止萃取，請勿鬆開把手。剛才機身右側的橘燈是什麼狀態？不需要重新啟動。',
      ['橘燈一直閃', '沒有閃爍', '不確定'],
    )
  }
  if (/沒有閃|不確定|燈|閃/.test(text)) {
    return send(
      thread.topic === '咖啡機不出水' ? thread.topic : '橘燈一直閃',
      '請保持關機，完全冷卻後從水箱外側查看水位。水位低於下限嗎？',
      ['低於下限', '正常水位', '看不清楚，請協助'],
    )
  }
  if (/流速|滴得慢|太慢|滴很慢|很慢|很少|萃取/.test(text)) {
    return send(
      '咖啡流速很慢',
      '請停止萃取，不要在有壓力時移動把手。這次使用的咖啡粉顆粒比平常細嗎？',
      ['換過更細的粉', '和平常一樣'],
    )
  }
  if (/更細/.test(text))
    return send(
      '咖啡流速很慢',
      '太細的粉會降低流速。請待機器完全冷卻、壓力解除後，依手冊選用合適粗細的咖啡粉。若仍異常請停用。',
      ['還是沒有改善'],
    )
  if (/清潔|清理|沖洗/.test(text))
    return send(
      '日常清潔',
      '保持關機、完全冷卻且斷電後，機身僅用柔軟乾布擦拭。請勿沖洗機身或自行拆卸。',
      ['查看保固'],
    )
  return send(
    thread.topic || '其他使用問題',
    '目前無法從 K1 手冊判斷這個問題。請選擇相近情形，或轉接模擬客服。',
    welcome,
  )
}
function assert(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message)
}
function clean(value: string) {
  assert(typeof value === 'string' && value.trim() && value.length <= 360, '請輸入 1 至 360 字。')
  return value.trim()
}
function waiting(t: Ticket, now: number) {
  t.stage = 'open'
  t.due = t.due ?? deadline(now, t.risk ? 15 : 60)
}
function riskMessage(t: Ticket, text: string, now: number) {
  if (!danger(text)) return
  t.risk = true
  if (t.due !== undefined) t.due = Math.min(t.due, deadline(now, 15))
  t.messages.push(msg('assistant', hazard, now))
}
export function apply(original: State, a: Action): State {
  const s = structuredClone(original)
  s.time++
  if ('user' in a) {
    const p = person(a.user)
    assert(p, '找不到登錄產品。')
    const thread = s.threads[p.id]
    if (a.op === 'ask') {
      ask(thread, p, clean(a.text), s.time)
    } else if (a.op === 'fresh') {
      s.threads[p.id] = fresh()
    } else if (a.op === 'attach') {
      const t = active(s, p.id)
      assert(t && thread.messages.length, '沒有待補充的對話。')
      const copied = thread.messages.map((m) => ({ ...m, text: '〔先前手冊〕' + m.text, time: s.time }))
      t.messages.push(...copied, msg('notice', '已補充手冊對話。', s.time))
      if (t.stage === 'waiting') t.stage = 'open'
      if (thread.risk) t.risk = true
      t.due = Math.min(t.due ?? Infinity, deadline(s.time, t.risk ? 15 : 60))
      s.threads[p.id] = fresh()
    } else {
      assert(a.op === 'open' && !active(s, p.id), '這台機器已有服務單，請從原單接續。')
      const t: Ticket = {
        ...thread,
        id: 'YR-' + (201 + s.tickets.length),
        topic: thread.topic || '使用諮詢',
        user: p.id,
        stage: 'open',
        round: 1,
        trip: 0,
      }
      waiting(t, s.time)
      t.messages.push(msg('notice', '已轉交客服，先前對話和產品資料會一併保留。', s.time))
      s.tickets.push(t)
      s.threads[p.id] = fresh()
    }
    return s
  }
  const t = ticket(s, a.id)
  assert(t, '找不到服務單。')
  const update = (text: string) => t.messages.push(msg('notice', text, s.time))
  switch (a.op) {
    case 'note':
      t.messages.push(msg('internal', clean(a.text), s.time))
      break
    case 'reply':
      assert(t.stage !== 'closed', '案件已結案。')
      t.messages.push(msg('staff', clean(a.text), s.time))
      if (t.stage === 'open') t.stage = 'waiting'
      delete t.due
      break
    case 'comment': {
      assert(t.stage !== 'closed', '請先重新開啟原單。')
      const text = clean(a.text)
      t.messages.push(msg('customer', text, s.time))
      if (t.stage === 'waiting') t.stage = 'open'
      t.due ??= deadline(s.time, t.risk ? 15 : 60)
      riskMessage(t, text, s.time)
      break
    }
    case 'offer': {
      assert(t.stage === 'open' || t.stage === 'waiting', '請先取消原收件安排。')
      assert(a.service === '收回檢測' || a.service === '到府換貨', '沒有這項服務。')
      delete t.due
      t.stage = 'offer'
      t.plan = a.service
      update('客服已提出「' + t.plan + '」。請選擇到府時間，或退回方案再討論。')
      break
    }
    case 'book':
      assert(t.stage === 'offer' || t.stage === 'booked', '目前沒有待預約的收件。')
      assert(slots(s.time).includes(a.slot) && t.slot !== a.slot, '請重新選擇可用時段。')
      assert(!s.tickets.some((x) => x.stage === 'booked' && x.slot === a.slot), '此時段已額滿。')
      if (!t.slot) t.trip++
      t.stage = 'booked'
      update(
        (t.slot ? '已改約' : '已預約') + ' ' + period(a.slot) + ' · ' + t.plan + ' · ' + tracking(t),
      )
      t.slot = a.slot
      break
    case 'decline':
      assert(t.stage === 'offer' || t.stage === 'booked', '目前沒有可取消的收件。')
      update(
        t.slot ? '已取消預約 ' + tracking(t) + '，請客服重新確認。' : '顧客退回方案，請客服重新確認。',
      )
      delete t.plan
      delete t.slot
      waiting(t, s.time)
      break
    case 'collect': {
      assert(t.stage === 'booked' && t.slot && t.plan, '請等候顧客確認時段。')
      assert(
        !s.tickets.some((x) => x.stage === 'booked' && (x.slot ?? 0) < (t.slot ?? 0)),
        '請先處理較早的收件預約。',
      )
      s.time = Math.max(t.slot, s.time)
      t.stage = t.plan === '到府換貨' ? 'sent' : 'collected'
      update(
        t.plan === '到府換貨'
          ? '已收回原機並交付同款替換機，請確認收到。'
          : '服務中心已收件，正在安排檢測。',
      )
      break
    }
    case 'send':
      assert(t.stage === 'collected', '尚未收件。')
      t.stage = 'sent'
      update('服務中心完成檢測，機器已寄回。收到後請確認服務結果。')
      break
    case 'close':
      assert(!t.due && (t.stage === 'waiting' || t.stage === 'sent'), '請先完成服務。')
      t.stage = 'closed'
      update('顧客確認問題已解決，服務單已結案。')
      break
    case 'rate':
      assert(
        t.stage === 'closed' && !t.stars && Number.isInteger(a.stars) && a.stars > 0 && a.stars <= 5,
        '無法重複評分。',
      )
      t.stars = a.stars
      update('第 ' + t.round + ' 次服務 · 顧客給予 ' + t.stars + ' 顆星。')
      break
    case 'reopen': {
      assert(t.stage === 'closed' && !active(s, t.user), '目前另有服務單處理中。')
      t.round++
      delete t.slot
      delete t.plan
      delete t.stars
      const text = clean(a.text)
      update('顧客重新開啟原單 · 第 ' + t.round + ' 次服務。')
      t.messages.push(msg('customer', text, s.time))
      waiting(t, s.time)
      riskMessage(t, text, s.time)
      break
    }
    default:
      throw new Error('不支援的操作。')
  }
  return s
}
