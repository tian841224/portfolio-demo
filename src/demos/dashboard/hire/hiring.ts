export const staff = [
  { id: 'jo', name: '江雲', title: '產品設計主管', busy: [1, 4, 8, 11, 15, 19, 23] },
  { id: 'ti', name: '葉薇', title: '材料主管', busy: [0, 6, 9, 12, 16, 18, 23] },
  { id: 'yu', name: '羅青', title: '量產工程師', busy: [3, 6, 7, 14, 17, 19, 21] },
  { id: 'ts', name: '許平', title: '產品企劃', busy: [0, 3, 5, 6, 11, 12, 16, 20, 24] },
]
export const openings = [
  {
    id: 'design',
    title: '家具設計師',
    team: '產品設計組',
    owner: 'jo',
    from: 52000,
    to: 78000,
    seats: 1,
    scope: '負責坐具與桌几從概念、人體尺度到量產打樣。每週會與木作、五金工廠檢視測試樣。',
    request: '請用一件作品說明如何從試坐或結構驗證調整設計。',
  },
  {
    id: 'materials',
    title: '材料開發工程師',
    team: '材料研究組',
    owner: 'ti',
    from: 54000,
    to: 84000,
    seats: 1,
    scope: '開發家具表面、板材與軟墊，設計測試、制定驗收標準並協調供應商。',
    request: '請說明一次驗證材料的測試方法，以及你如何處理失敗的樣本。',
  },
]
export const portfolios = [
  {
    id: 'D-18',
    job: 'design',
    name: '林緯真',
    title: '家具設計 · 莞丘木作',
    case: '迴廊椅',
    kind: 'chair',
    size: '480 × 520 × 760 mm',
    field: '櫸木、水性漆',
    intro: '參與公共空間座椅開發，主要處理曲木打樣與乘坐尺度。',
    story:
      '觀察到閱覽室讀者常向前傾，第一版靠背會頂住肩胛。我用三組曲率做全尺寸樣，將椅背下緣後退 18 mm，並修改後腳榫位，留下清楚的堆疊空間。',
    days: [0, 1, 2, 4],
  },
  {
    id: 'D-19',
    job: 'design',
    name: '方予澄',
    title: '工業設計 · 環角製作',
    case: '階地邊桌',
    kind: 'table',
    size: '420 × 400 × 480 mm',
    field: '梣木、壓鑄鋁',
    intro: '以小型家居物件為主，熟悉金屬件模具與現場試產。',
    story:
      '第一批試裝的桌腳在偏心載重下會鬆動。我把五金移到桌面內側，和工廠一起調整鑽孔公差，並做了一張可反覆使用的裝配治具。',
    days: [0, 1, 2, 3, 4],
  },
  {
    id: 'D-20',
    job: 'design',
    name: '余思安',
    title: '家具設計 · 樺山工坊',
    case: '短橋凳',
    kind: 'stool',
    size: '520 × 300 × 430 mm',
    field: '白橡木、軟木',
    intro: '設計小戶型使用的玄關與餐廳家具，負責拆裝方式與包裝驗證。',
    story:
      '為了讓使用者單手搬動，我在坐板下方加入握槽。第一次跌落測試顯示板邊容易破裂，因此改用整塊斜切的軟木護角。',
    days: [0, 1, 2, 3],
  },
  {
    id: 'D-21',
    job: 'design',
    name: '周望舒',
    title: '產品設計 · 平林研究室',
    case: '細框椅',
    kind: 'chair',
    size: '425 × 510 × 800 mm',
    field: '胡桃木、亞麻',
    intro: '規劃共享空間的會議用椅及長桌，與裁縫團隊協作可替換椅套。',
    story:
      '原本縫線集中在大腿施力點，久坐時容易摩擦。我讓接縫轉到椅面下緣，重新排布剪裁方向，經過多輪試坐後再確認車縫線。',
    days: [1, 2, 3, 4],
  },
  {
    id: 'M-12',
    job: 'materials',
    name: '徐申',
    title: '材料開發 · 餘木計畫',
    case: '拼接圓几',
    kind: 'table',
    size: '610 × 610 × 520 mm',
    field: '回收木料、天然蠟',
    intro: '規劃邊角料再利用，負責材料分級與環境變化測試。',
    story:
      '我依含水率把回收料分組，記錄三個濕度循環後桌面的翹曲。高差較大的樣本調整拼接方向，再由工廠小批驗證。',
    days: [0, 2, 3, 4],
  },
  {
    id: 'M-13',
    job: 'materials',
    name: '張牧青',
    title: '實驗專員 · 禾鏡製造',
    case: '弧面座凳',
    kind: 'stool',
    size: '440 × 325 × 445 mm',
    field: '竹積層、再生纖維',
    intro: '管理竹木材料批次測試，定期與代工廠檢討缺陷原因。',
    story:
      '竹片彎曲後有幾件出現細裂紋。我依纖維方向和膠層厚度重排檢體，再做反覆荷重測試，整理出異常樣本的剖面紀錄。',
    days: [0, 1, 2, 3, 4],
  },
  {
    id: 'M-14',
    job: 'materials',
    name: '洪子恆',
    title: '產品研發 · 遙田家居',
    case: '覆層靠背椅',
    kind: 'chair',
    size: '460 × 540 × 785 mm',
    field: '樺木、再生皮革',
    intro: '處理家具表層的耐磨與色牢度測試，建立量產色樣管理流程。',
    story:
      '我將新舊批次色樣分別做乾濕摩擦，發現濕擦時顏色易轉移。和供應商修改表層配方，小量試產後再與基準色樣複測。',
    days: [0, 1, 3, 4],
  },
]
export const week = ['一', '二', '三', '四', '五']
export const times = ['09:30', '11:00', '13:00', '14:30', '16:00']
export const venues = ['一樓會議室', '線上面談']
export const starts = ['2027/01/04', '2027/01/11', '2027/02/01']
export const reasons = [
  '現階段作品範圍與職務不同',
  '本次職缺名額已用完',
  '工作內容期望未能達成共識',
  '職缺規劃調整',
]
export const skills = ['問題拆解', '原型驗證', '跨團隊協作']
export const stageText = {
  inbox: '初審中',
  ready: '待邀約',
  invited: '待回覆',
  confirmed: '已約定',
  review: '面試評核',
  offer: '聘書待覆',
  hired: '已錄取',
  rejected: '已婉拒',
  withdrawn: '已退出',
}
export type Stage = keyof typeof stageText
export type Feedback = { by: string; skill: string; note: string }
export type Meeting = { slot: number; peer: string; venue: string }
export type Offer = { start: string; salary: number }
type Event = { text: string; private: boolean }
export type File = {
  id: string
  stage: Stage
  events: Event[]
  meeting?: Meeting
  preference?: number
  feedback: Feedback[]
  offer?: Offer
}
export type State = { files: File[]; paused: string[] }
export type Action =
  | { op: 'apply' | 'accept' | 'complete' | 'hire' | 'cancel' | 'withdraw'; id: string }
  | { op: 'publish'; job: string; listed: boolean }
  | { op: 'screen' | 'note'; id: string; note: string }
  | { op: 'invite'; id: string; meeting: Meeting }
  | { op: 'change'; id: string; day: number }
  | { op: 'feedback'; id: string; data: Feedback }
  | { op: 'offer'; id: string; terms: Offer }
  | { op: 'reject'; id: string; reason: string }

export const profile = (id: string) => portfolios.find((p) => p.id === id)!
export const opening = (id: string) => openings.find((j) => j.id === id)!
export const member = (id: string) => staff.find((p) => p.id === id)!
export const slotDay = (slot: number) => Math.floor(slot / 5)
export const date = (i: number) => '12/' + String(7 + i).padStart(2, '0') + '（' + week[i] + '）'
export const when = (slot: number) => date(slotDay(slot)) + ' ' + times[slot % 5]
export const file = (s: State, id: string) => s.files.find((f) => f.id === id)!
export const jobFiles = (s: State, id: string) => s.files.filter((f) => profile(f.id).job === id)
export const filled = (s: State, id: string) =>
  jobFiles(s, id).filter((f) => f.stage === 'hired' || f.stage === 'offer').length
export const available = (s: State, id: string) => opening(id).seats - filled(s, id)
export const listed = (s: State, id: string) => !s.paused.includes(id) && available(s, id) > 0
export const money = (amount: number) => 'NT$ ' + amount.toLocaleString('zh-TW')
export const duration = '60 分鐘'
export const canInvite = (f: File) => f.stage === 'ready'
export const scheduled = (f: File) => f.stage === 'invited' || f.stage === 'confirmed'
export const reviewers = (f: File) =>
  f.meeting ? [opening(profile(f.id).job).owner, f.meeting.peer] : []
export const evaluated = (f: File) =>
  reviewers(f).length === 2 && reviewers(f).every((by) => f.feedback.some((row) => row.by === by))
export const final = (f: File) => ['withdrawn', 'rejected', 'hired'].includes(f.stage)
export function external(f: File) {
  if (f.stage === 'ready' || f.stage === 'inbox') return '資料審閱中'
  if (f.stage === 'review') return '面談後審閱中'
  if (f.stage === 'rejected') return '招募流程已結束'
  return stageText[f.stage]
}
export const timeline = (f: File, internal = false) => f.events.filter((e) => internal || !e.private)
export type Block = { name: string; detail: string; id?: string }
export function conflict(s: State, id: string, m: Meeting): Block | undefined {
  const p = profile(id),
    lead = member(opening(p.job).owner),
    peer = member(m.peer)
  const slot = m.slot,
    day = slotDay(slot)
  if (
    !Number.isInteger(slot) ||
    slot < 0 ||
    slot >= 25 ||
    !venues.includes(m.venue) ||
    !peer ||
    !['yu', 'ts'].includes(peer.id)
  )
    return { name: '無效', detail: '請重新選擇時段與出席人員。' }
  const existing = s.files.find((f) => {
    const old = f.meeting
    return (
      old &&
      old.slot === slot &&
      (old.peer === m.peer ||
        opening(profile(f.id).job).owner === lead.id ||
        (old.venue === venues[0] && m.venue === venues[0]))
    )
  })
  if (existing) {
    const person = profile(existing.id)
    return {
      name: person.name,
      detail:
        person.name +
        ' · ' +
        (scheduled(existing) ? stageText[existing.stage] : '已面談') +
        ' · ' +
        existing.meeting!.venue,
      id: existing.id,
    }
  }
  if (!p.days.includes(day)) return { name: '未開放', detail: p.name + ' 這天無法出席。' }
  if (lead.busy.includes(slot)) return { name: lead.name, detail: lead.name + ' 此時有其他會議。' }
  if (peer.busy.includes(slot)) return { name: peer.name, detail: peer.name + ' 此時已排定工作。' }
  if (m.venue === venues[0] && [9, 13, 20].includes(slot))
    return { name: '會議室', detail: '一樓會議室已有人使用，可改選線上面談。' }
}
export function start(): State {
  const s: State = { files: [], paused: [] }
  for (const id of ['D-18', 'D-19', 'D-20', 'M-12', 'M-13']) {
    const f: File = {
      id,
      stage: 'inbox',
      events: [{ text: '已送出應徵資料。', private: false }],
      feedback: [],
    }
    s.files.push(f)
    if (id === 'D-18' || id === 'D-20' || id === 'M-12') {
      f.stage = 'ready'
      f.events.push({ text: '主管完成初審 · 請細談作品中的樣本調整與驗證方式。', private: true })
    }
  }
  return [
    { id: 'D-20', op: 'invite', meeting: { peer: 'yu', venue: venues[0], slot: 2 } },
    { id: 'D-20', op: 'accept' },
    { id: 'M-12', op: 'invite', meeting: { peer: 'ts', venue: venues[0], slot: 10 } },
  ].reduce((data, a) => apply(data, a as Action), s)
}
function valid(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message)
}
function note(text: string) {
  valid(
    typeof text === 'string' && text.trim().length >= 2 && text.length <= 360,
    '請填寫 2 到 360 字的工作觀察。',
  )
  return text.trim()
}
export function apply(before: State, a: Action): State {
  const s = structuredClone(before)
  if (a.op === 'publish') {
    valid(
      opening(a.job) && typeof a.listed === 'boolean' && a.listed === s.paused.includes(a.job),
      '刊登狀態已變動。',
    )
    s.paused = a.listed ? s.paused.filter((id) => id !== a.job) : [...s.paused, a.job]
    return s
  }
  const p = profile(a.id)
  valid(p, '請選擇示範履歷。')
  const j = opening(p.job)
  const f = file(s, p.id)
  if (a.op === 'apply') {
    valid(!f && listed(s, p.job), '職缺已暫停、額滿，或已投遞。')
    s.files.push({
      id: p.id,
      stage: 'inbox',
      events: [{ text: '已送出應徵資料。', private: false }],
      feedback: [],
    })
    return s
  }
  valid(f && !final(f), '流程已結束或找不到應徵資料。')
  const push = (text: string, privateEvent = false) => f.events.push({ text, private: privateEvent })
  switch (a.op) {
    case 'screen':
      valid(f.stage === 'inbox', '此份履歷已初審。')
      f.stage = 'ready'
      push('主管完成初審 · ' + note(a.note), true)
      break
    case 'note':
      push('內部筆記 · ' + note(a.note), true)
      break
    case 'invite': {
      valid(canInvite(f) && available(s, p.job) > 0, '請先完成初審並確認職缺名額。')
      const busy = conflict(s, p.id, a.meeting)
      valid(!busy, busy?.detail ?? '時段衝突。')
      const { slot, peer, venue } = a.meeting
      f.meeting = { slot, peer, venue }
      delete f.preference
      f.stage = 'invited'
      push('面試邀請 · ' + when(slot) + ' · ' + duration + ' · ' + venue + '。')
      break
    }
    case 'accept':
      valid(f.stage === 'invited', '尚未邀約或已回覆。')
      f.stage = 'confirmed'
      push('應徵者已確認出席。')
      break
    case 'change': {
      valid(
        scheduled(f) &&
          week[a.day] &&
          Number.isInteger(a.day) &&
          p.days.includes(a.day) &&
          slotDay(f.meeting!.slot) !== a.day,
        '請改選其他可出席日。',
      )
      const old = f.meeting!
      f.stage = 'ready'
      f.preference = a.day
      delete f.meeting
      push('已取消 ' + when(old.slot) + '，希望改至 ' + date(a.day) + '。')
      break
    }
    case 'cancel':
      valid(scheduled(f), '沒有可取消的邀約。')
      delete f.meeting
      f.stage = 'ready'
      push('招募方取消本次面談，等待重新安排。')
      break
    case 'complete':
      valid(f.stage === 'confirmed', '應徵者尚未確認面談。')
      f.stage = 'review'
      push('面談已完成，謝謝參與。')
      break
    case 'feedback': {
      valid(
        f.stage === 'review' && reviewers(f).includes(a.data.by),
        '請先完成面試，並由當次面試官填寫。',
      )
      const { by, skill } = a.data
      valid(
        !f.feedback.some((r) => r.by === by) && skills.includes(skill),
        '此人已記錄意見，或項目無效。',
      )
      f.feedback.push({ by, skill, note: note(a.data.note) })
      push(member(by).name + ' 已提交面談觀察。', true)
      break
    }
    case 'offer': {
      valid(
        f.stage === 'review' && evaluated(f) && available(s, p.job) > 0,
        '請確認兩位面試官已記錄意見，且仍有名額。',
      )
      const { start, salary } = a.terms
      valid(
        Number.isInteger(salary) && salary >= j.from && salary <= j.to && starts.includes(start),
        '月薪或報到日期不符職缺範圍。',
      )
      f.offer = { start, salary }
      f.stage = 'offer'
      push('已提出聘用邀請，請確認月薪及報到日期。')
      break
    }
    case 'hire':
      valid(f.stage === 'offer' && f.offer, '沒有可回覆的聘書。')
      f.stage = 'hired'
      push('應徵者已接受聘書。報到日 ' + f.offer.start + '。')
      break
    case 'withdraw':
      if (scheduled(f)) delete f.meeting
      push(f.stage === 'offer' ? '應徵者婉拒聘用邀請。' : '應徵者主動退出。')
      f.stage = 'withdrawn'
      break
    case 'reject':
      valid(
        f.stage !== 'offer' && reasons.includes(a.reason),
        '請選擇內部婉拒原因，已寄出的聘書須等候回覆。',
      )
      if (scheduled(f)) delete f.meeting
      f.stage = 'rejected'
      push('內部結案原因 · ' + a.reason, true)
      push('感謝你分享作品。這次未能繼續安排後續流程，祝求職順利。')
      break
    default:
      throw new Error('無效的操作。')
  }
  return s
}
