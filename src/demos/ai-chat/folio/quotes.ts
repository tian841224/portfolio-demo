const items = [
  ['入口立柱', '雙面鋁板烤漆，含底座', 2, '組'],
  ['樓層導引', '霧面壓克力，彩色直印', 8, '面'],
  ['展區指標', '鋁複合板，防水護膜', 6, '面'],
  ['運送安裝', '含現場定位與固定', 1, '式'],
] as const

const printItems = [
  ['展覽專冊', 'B5，128 頁，裸背線裝', 600, '本'],
  ['邀請函', '雙面特別色，含信封', 300, '張'],
  ['活動摺頁', 'A3 三折，雙面彩印', 2000, '張'],
  ['裝箱配送', '分 2 處交付，含運費', 1, '式'],
] as const
export const printed = [
  {
    id: 'A',
    name: '墨嶼印務',
    en: 'INK ISLE',
    code: 'MI-270424',
    date: '2027/04/24',
    until: '2027/05/20',
    rates: [240, 30, 5, 6400],
    days: 12,
    upfront: 50,
    warranty: 3,
    rounds: 3,
    color: '#6a3442',
  },
  {
    id: 'B',
    name: '木版印刷',
    en: 'BLOCK PRESS',
    code: 'BP-270428',
    date: '2027/04/28',
    until: '2027/05/26',
    rates: [210, 26, 6, 4200],
    days: 18,
    upfront: 30,
    warranty: 6,
    rounds: 2,
    color: '#574421',
  },
]
export const quotes = [
  {
    id: 'A',
    name: '迴聲設計',
    en: 'ECHO SIGNAGE',
    code: 'EC-270305',
    date: '2027/03/05',
    until: '2027/03/31',
    rates: [21800, 3900, 2400, 18800],
    days: 20,
    upfront: 40,
    warranty: 12,
    rounds: 2,
    color: '#163c60',
  },
  {
    id: 'B',
    name: '平行製作',
    en: 'PARALLEL WORKS',
    code: 'PW-270307',
    date: '2027/03/07',
    until: '2027/04/06',
    rates: [24000, 4200, 2800, 21600],
    days: 14,
    upfront: 50,
    warranty: 24,
    rounds: 3,
    color: '#24574f',
  },
]
export type Quote = (typeof quotes)[number]
export const projects = {
  signs: { name: '海線建築季', subject: '導視系統製作', client: '海線文化協會', docs: quotes },
  print: { name: '港邊藝術節', subject: '出版品印刷', client: '港邊美術館', docs: printed },
}
export type Project = keyof typeof projects
export const printing = (q: Quote) => printed.some((p) => p.code === q.code)

export const number = (n: number) => n.toLocaleString('zh-TW')
export const money = (n: number) => 'NT$ ' + number(n)
export const lines = (q: Quote) =>
  (printing(q) ? printItems : items).map(([name, spec, qty, unit], i) => ({
    name,
    spec,
    qty,
    unit,
    price: q.rates[i],
    amount: q.rates[i] * qty,
  }))
export const subtotal = (q: Quote) => lines(q).reduce((sum, line) => sum + line.amount, 0)
export const tax = (q: Quote) => Math.round(subtotal(q) * 0.05)
export const total = (q: Quote) => subtotal(q) + tax(q)
export const deposit = (q: Quote) => Math.round((total(q) * q.upfront) / 100)
export const terms = (q: Quote) => ({
  schedule: printing(q)
    ? '收到訂金並核定打樣後，' + q.days + ' 個工作天內印製完成，含兩處配送。'
    : '收到訂金並確認完稿後，' + q.days + ' 個工作天內完成製作與現場安裝。遇場地封閉，雙方另議進場日。',
  payment:
    '簽約後 3 日內支付 ' +
    q.upfront +
    '% 訂金（' +
    money(deposit(q)) +
    '），驗收後 7 日內支付餘款 ' +
    money(total(q) - deposit(q)) +
    '。',
  revision:
    '含 ' + q.rounds + ' 次圖面修改。完稿確認後的設計變更、數量增減須另行報價，取得書面同意才施作。',
  warranty: printing(q)
    ? '驗收日起保固 ' + q.warranty + ' 個月，裝訂脫頁及缺頁可補印。受潮及使用磨損除外。'
    : '驗收日起保固 ' +
      q.warranty +
      ' 個月，涵蓋固定件鬆脫與印刷剝落。人為損壞、天然災害不在保固範圍內。',
  acceptance: printing(q)
    ? '委託方於收貨後 5 個工作天內，依核定打樣核對色樣、裝訂、數量及指定交付地點。'
    : '委託方於完工後 5 個工作天內，依核定圖稿逐項核對位置、數量及表面品質，缺失以書面紀錄。',
  expiry: '本報價有效至 ' + q.until + '。逾期須重新確認單價及排程。',
})
export const topic = {
  total: '含稅總價',
  scope: '項目明細',
  schedule: '製作與交期',
  payment: '付款條件',
  revision: '修改與追加',
  warranty: '保固範圍',
  acceptance: '驗收方式',
  expiry: '報價效期',
}
export type Topic = keyof typeof topic
export const topics = Object.keys(topic) as Topic[]
export const pageOf = (key: Topic) => (key === 'total' || key === 'scope' ? 1 : 2)
export type Scope = 'all' | 'A' | 'B'
export type Citation = { quote: Quote; key: Topic }
export const prompts = [
  '兩家的含稅總價差多少？',
  '哪家交期比較快？',
  '簽約時要付多少訂金？',
  '保固涵蓋哪些項目？',
  '可以修改幾次？',
  '報價何時到期？',
  '如何驗收？',
  '報價包含哪些項目？',
]

export function excerpt(q: Quote, key: Topic) {
  if (key === 'total')
    return money(total(q)) + '（未稅 ' + number(subtotal(q)) + ' ＋ 5% 營業稅 ' + number(tax(q)) + '）'
  if (key === 'scope')
    return (
      lines(q)
        .map((l) => l.name + ' ' + l.qty + ' ' + l.unit + '（' + l.spec + '），單價 ' + money(l.price))
        .join('。') + '。'
    )
  return terms(q)[key]
}

function summary(key: Topic, docs: Quote[], query: string) {
  const [a, b] = docs
  const less = (fn: (q: Quote) => number) => (fn(a) < fn(b) ? a.name : b.name)
  const more = (fn: (q: Quote) => number) => (fn(a) > fn(b) ? a.name : b.name)
  switch (key) {
    case 'total': {
      const amount =
        /未稅|小計/.test(query) && !/含稅/.test(query)
          ? subtotal
          : /營業稅|稅額|稅金/.test(query) && !/含稅/.test(query)
            ? tax
            : total
      const label = amount === subtotal ? '的未稅總價' : amount === tax ? '的營業稅' : ''
      return less(amount) + label + '少 ' + money(Math.abs(amount(b) - amount(a))) + '。'
    }
    case 'scope':
      return printing(a)
        ? '兩家報價均含專冊 600 本、邀請函 300 張、摺頁 2,000 張與配送。'
        : '兩家報價都含 16 件導視牌與現場安裝。'
    case 'schedule':
      return less((q) => q.days) + '快 ' + Math.abs(a.days - b.days) + ' 個工作天。'
    case 'payment': {
      if (/付款期限|期限|何時|多久|幾天|怎麼|什麼時候/.test(query))
        return '兩家皆須在簽約後 3 日內付訂金，驗收後 7 日內付清尾款。'
      const final = /尾款|餘款/.test(query)
      const amount = final ? (q: Quote) => total(q) - deposit(q) : deposit
      return (
        less(amount) +
        (final ? '的尾款少 ' : '的訂金少 ') +
        money(Math.abs(amount(b) - amount(a))) +
        '。'
      )
    }
    case 'revision':
      return more((q) => q.rounds) + '多提供 ' + Math.abs(b.rounds - a.rounds) + ' 次修改。'
    case 'warranty':
      return more((q) => q.warranty) + '的保固多 ' + Math.abs(b.warranty - a.warranty) + ' 個月。'
    case 'acceptance':
      return printing(a) ? '兩家都須在收貨後 5 個工作天內驗收。' : '兩家都須在完工後 5 個工作天內驗收。'
    case 'expiry': {
      const end = (q: Quote) => Date.parse(q.until.replaceAll('/', '-'))
      const later = end(a) > end(b) ? a : b
      return (
        later.name +
        '的報價有效至 ' +
        later.until +
        '，到期日晚 ' +
        Math.abs(end(b) - end(a)) / 86400000 +
        ' 天。'
      )
    }
  }
}

const rules: [Topic, RegExp][] = [
  ['expiry', /效期|有效|到期|報價期限|過期|截止|報價.*何時.*(失效|結束)/],
  ['warranty', /保固|保修|維修|保養|損壞|災害|印刷剝落|脫頁|缺頁/],
  [
    'payment',
    /怎麼付|多久.*付|何時付|款項|付款|付錢|付費|付清|支付|繳款|訂金|定金|預付|頭款|首款|尾款|餘款|簽約|幾成|分期|請款|結款|結清/,
  ],
  [
    'schedule',
    /交期|交貨|工期|完工|工作天|進場|排程|時程|多久|快|幾天|出貨|交付|早交|早拿到|到貨|要多少天|製作時間|製作天數|何時完成|幾日完成|交件|交稿|交出/,
  ],
  ['revision', /修改|變更|改稿|追加|增減|改幾次|調整幾次/],
  ['acceptance', /驗收|品質|缺失|驗貨/],
  [
    'scope',
    /專冊|邀請函|摺頁|配送|裝箱|裝訂|項目|範圍|運送|運費|安裝|入口|立柱|指標|樓層|材質|規格|單價|幾件|數量|明細|送到|送貨|運到|含運|包運|送來|幾本/,
  ],
  [
    'total',
    /總價|價格|價錢|價位|報價|含稅|未稅|稅|便宜|划算|比價|差額|價差|總額|多少錢|費用|預算|成本|金額|貴|總共|總計|小計|合計|售價|價低|價高|低價|高價/,
  ],
]

// An issuer can be named by document code, printed English name, local name or the project-local A/B tag.
const aliases: Record<string, RegExp> = {
  'EC-270305': /迴聲|回聲|ECHO/i,
  'PW-270307': /平行|PARALLEL/i,
  'MI-270424': /墨嶼|INK\s*ISLE/i,
  'BP-270428': /木版|BLOCK\s*PRESS/i,
}
const mentioned = (question: string, q: Quote) =>
  aliases[q.code].test(question) || question.includes(q.code)
const crossProject = {
  signs: /專冊|邀請函|摺頁|配送|裝箱|裝訂|港邊|印刷交付/,
  print: /立柱|導視|安裝|展區指標|海線/,
}
const unavailable =
  /打折|幾折|[0-9一二三四五六七八九]折|減價|折讓|報價外|另計|加急|急件|趕工|加價|運費單價|聯繫|手續費|外幣|美金|美元|日圓|人力|人工費|單獨運費|電話|地址|信箱|負責人|違約|罰款|折扣|優惠|折價|取消|退款|退費|銀行|帳號|統編|聯絡|保險|發票|逾期付款|轉帳|延期|賠償|賠款|信用卡/

export function answer(question: string, scope: Scope, project: Project = 'signs') {
  const text = question
    .normalize('NFKC')
    .toUpperCase()
    .replace(/[‐‑−﹣－]/g, '-')
  const docs = projects[project].docs
  const other = projects[project === 'signs' ? 'print' : 'signs'].docs
  if (other.some((q) => mentioned(text, q)) || crossProject[project].test(text)) {
    return { title: '這個專案找不到對應的報價或品項，請至文件庫切換專案。', refs: [] }
  }
  const codes = text.match(/[A-Z]{2,4}-\d{4,}/g) ?? []
  if (
    codes.some((code) => !docs.some((q) => q.code === code)) ||
    /第三家|第三份|其他家|[一-龥]{2,}(股份有限|有限公司|工作室)|\b[C-Z]\b/.test(text)
  ) {
    return { title: '在所選文件裡找不到這家供應商。', refs: [] }
  }
  const requested = docs.filter(
    (q) => mentioned(text, q) || new RegExp('\\b' + q.id + '\\b').test(text),
  )
  const selected = docs.filter((q) => scope === 'all' || q.id === scope)
  const compare = /兩家|兩份|兩間|哪家|哪間|哪個|哪一個|誰|比價|價差|差多少/.test(text)
  if (selected.length === 1 && (requested.some((q) => !selected.includes(q)) || compare)) {
    return { title: '目前只查閱' + selected[0].name + '，請將提問範圍切換為「兩份報價」。', refs: [] }
  }
  const sources = requested.length ? requested : selected
  const hits = rules.filter(([, pattern]) => pattern.test(text)).map(([key]) => key)
  const keys = hits.filter((k) => {
    if (
      k === 'scope' &&
      hits.includes('warranty') &&
      !/運送|安裝|入口|立柱|指標|樓層|材質|規格|單價|數量|明細/.test(text)
    )
      return false
    if (k === 'total' && hits.length > 1 && !/總價|含稅|未稅|總額|小計|合計|價差/.test(text))
      return false
    if (
      k === 'schedule' &&
      hits.length > 1 &&
      !/交期|交貨|工期|進場|排程|時程|交付|出貨|早交/.test(text) &&
      hits.some((x) => x !== 'total' && x !== 'schedule')
    )
      return false
    return true
  })
  if (!keys.length || unavailable.test(text)) {
    return {
      title: '在所選文件裡找不到可核對的答案。可試問報價金額、交期、訂金、修改、驗收或保固。',
      refs: [],
    }
  }
  const refs = keys.flatMap((key) => sources.map((quote) => ({ quote, key })))
  const title =
    keys.length > 1
      ? '以下是文件中相關的條款。'
      : sources.length === 2
        ? summary(keys[0], docs, text)
        : sources[0].name + '的' + topic[keys[0]]
  return { title, refs }
}
