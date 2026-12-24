const items = [
  ['入口立柱', '雙面鋁板烤漆，含底座', 2, '組'],
  ['樓層導引', '霧面壓克力，彩色直印', 8, '面'],
  ['展區指標', '鋁複合板，防水護膜', 6, '面'],
  ['運送安裝', '含現場定位與固定', 1, '式'],
] as const

export const quotes = [
  { id: 'A', name: '迴聲設計', en: 'ECHO SIGNAGE', code: 'EC-270305', date: '2027/03/05', until: '2027/03/31',
    rates: [21800,3900,2400,18800], days: 20, upfront: 40, warranty: 12, rounds: 2, color: '#163c60' },
  { id: 'B', name: '平行製作', en: 'PARALLEL WORKS', code: 'PW-270307', date: '2027/03/07', until: '2027/04/06',
    rates: [24000,4200,2800,21600], days: 14, upfront: 50, warranty: 24, rounds: 3, color: '#24574f' },
]
export type Quote = typeof quotes[number]
export const number = (n: number) => n.toLocaleString('zh-TW')
export const money = (n: number) => 'NT$ ' + number(n)
export const lines = (q: Quote) => items.map(([name, spec, qty, unit], i) =>
  ({name,spec,qty,unit,price:q.rates[i], amount:q.rates[i] * qty}))
export const subtotal = (q: Quote) => lines(q).reduce((sum,line) => sum + line.amount,0)
export const tax = (q: Quote) => Math.round(subtotal(q)*.05)
export const total = (q: Quote) => subtotal(q) + tax(q)
export const deposit = (q: Quote) => Math.round(total(q) * q.upfront / 100)
export const terms = (q: Quote) => ({
  schedule: '收到訂金並確認完稿後，' + q.days + ' 個工作天內完成製作與現場安裝。遇場地封閉，雙方另議進場日。',
  payment: '簽約後 3 日內支付 ' + q.upfront + '% 訂金（' + money(deposit(q)) + '），驗收後 7 日內支付餘款 ' + money(total(q)-deposit(q)) + '。',
  revision: '含 ' + q.rounds + ' 次圖面修改。完稿確認後的設計變更、數量增減須另行報價，取得書面同意才施作。',
  warranty: '驗收日起保固 ' + q.warranty + ' 個月，涵蓋固定件鬆脫與印刷剝落。人為損壞、天然災害不在保固範圍內。',
  acceptance: '委託方於完工後 5 個工作天內，依核定圖稿逐項核對位置、數量及表面品質，缺失以書面紀錄。',
  expiry: '本報價有效至 ' + q.until + '。逾期須重新確認單價及排程。'
})
export const topic = {
  total: '含稅總價', scope: '項目明細', schedule: '製作與交期', payment: '付款條件', revision: '修改與追加',
  warranty: '保固範圍', acceptance: '驗收方式', expiry: '報價效期',
}
export type Topic = keyof typeof topic
export const topics = Object.keys(topic) as Topic[]
export const pageOf = (key: Topic) => key==='total'||key==='scope' ? 1 : 2
export type Scope = 'all' | 'A' | 'B'
export type Citation = { quote: Quote, key: Topic }
export const prompts = ['兩家的含稅總價差多少？','哪家交期比較快？','簽約時要付多少訂金？','保固涵蓋哪些項目？','可以修改幾次？','報價何時到期？','如何驗收？','報價包含哪些項目？']

export function excerpt(q: Quote, key: Topic) {
  if (key==='total') return money(total(q)) + '（未稅 ' + number(subtotal(q)) + ' ＋ 5% 營業稅 ' + number(tax(q)) + '）'
  if (key==='scope') return lines(q).map(l=>l.name + ' ' + l.qty + ' ' + l.unit + '（' + l.spec + '），單價 ' + money(l.price)).join('。') + '。'
  return terms(q)[key]
}

function summary(key: Topic) {
  const [a,b]=quotes
  switch(key) {
    case 'total': return a.name + '少 ' + money(total(b)-total(a)) + '。'
    case 'scope': return '兩家報價都含 16 件導視牌與現場安裝。'
    case 'schedule': return b.name + '快 ' + (a.days-b.days) + ' 個工作天。'
    case 'payment': return a.name + '的訂金少 ' + money(deposit(b)-deposit(a)) + '。'
    case 'revision': return b.name + '多提供 ' + (b.rounds-a.rounds) + ' 次修改。'
    case 'warranty': return b.name + '的保固多 ' + (b.warranty-a.warranty) + ' 個月。'
    case 'acceptance': return '兩家都須在完工後 5 個工作天內驗收。'
    case 'expiry': return b.name + '的報價有效至 ' + b.until + '，比' + a.name + '多 6 天。'
  }
}

const rules: [Topic, RegExp][] = [
  ['expiry',/效期|有效|到期|報價期限|過期/],
  ['warranty',/保固|保修|維修|保養|損壞|災害|印刷剝落/],
  ['payment',/付款|訂金|定金|預付|尾款|餘款|簽約|幾成|支付|分期/],
  ['schedule',/交期|交貨|工期|完工|工作天|進場|排程|時程|多久|快|幾天/],
  ['revision',/修改|變更|改稿|追加|增減|改幾次/],
  ['acceptance',/驗收|品質|缺失/],
  ['scope',/項目|範圍|運送|運費|安裝|入口|立柱|指標|樓層|材質|規格|單價|幾件|數量|明細/],
  ['total',/總價|價格|報價|含稅|未稅|稅|便宜|划算|比較|比價|差額|總額|多少錢|費用|預算|成本|金額|哪家貴|總共|總計|總金額|哪個貴/],
]

export function answer(question: string, scope: Scope) {
  const requested = quotes.filter((q,i) => (i===0 ? /迴聲|回聲|echo|\bA\b/i : /平行|parallel|\bB\b/i).test(question))
  const allowed = quotes.filter(q=>scope==='all' || q.id===scope)
  if ((requested.some(q=>!allowed.includes(q)) || /兩家|兩份|哪家|哪間|比價/.test(question)) && allowed.length===1) {
    return { title:'目前只查閱' + allowed[0].name + '，請將提問範圍切換為「兩份報價」。', refs:[] }
  }
  const sources = requested.length ? requested : allowed
  const hits = rules.filter(([,pattern])=>pattern.test(question)).map(([key])=>key)
  // Ignore generic price and duration words when they qualify a more specific question.
  const keys = hits.filter(k=>{
    if (k==='scope' && hits.includes('warranty') && !/運送|安裝|入口|立柱|指標|樓層|材質|規格|單價|數量|明細/.test(question)) return false
    if (k==='total' && hits.length>1 && !/總價|含稅|未稅|總額|便宜|價格/.test(question)) return false
    if (k==='schedule' && hits.length>1 && !/交期|交貨|工期|完工|工作天|進場|排程|時程/.test(question) && hits.some(x=>x!=='total' && x!=='schedule')) return false
    return true
  })
  if (!keys.length || /電話|地址|信箱|負責人|違約|罰款|折扣|優惠|折價|取消|退款|退費|銀行|帳號|統編|聯絡|保險|發票|逾期付款|轉帳|延期|賠償|賠款|信用卡/.test(question)) {
    return {title:'在所選文件裡找不到可核對的答案。可試問報價金額、交期、訂金、修改、驗收或保固。',refs:[]}
  }
  const refs = keys.flatMap(key=>sources.map(quote=>({quote,key})))
  const title = keys.length>1 ? '以下是文件中相關的條款。' : sources.length===2 ? summary(keys[0]) : sources[0].name + '的' + topic[keys[0]]
  return {title,refs}
}

export function comparisonCsv() {
  const rows = [['海線建築季・導視系統採購', ...quotes.map(q=>q.name+'（'+q.code+'）')], ...topics.map(k=>[topic[k]+' / 第 '+pageOf(k)+' 頁', ...quotes.map(q=>excerpt(q,k))])]
  return '\uFEFF'+rows.map(row=>row.map(value=>'"'+value.replaceAll('"','""')+'"').join(',')).join('\r\n')
}
