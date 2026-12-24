import {
  apply,
  catalog,
  owners,
  shift,
  today,
  valid,
  type Action,
  type Client,
  type Deal,
  type Quote,
  type Studio,
} from './model'
const clients: Client[] = [
  ['斜角製茶', '食品飲料', '周理文', 'kado'],
  ['山海線展演', '藝文策展', '徐之瑤', 'coast'],
  ['南方製所', '工業設計', '高子惟', 'sud'],
  ['好日研習室', '教育', '林民安', 'hidy'],
  ['流石建築', '建築事務所', '章川', 'stone'],
  ['點線空間', '空間設計', '張向妍', 'point'],
  ['有田選物', '生活零售', '葛昀', 'field'],
  ['路面出版', '出版', '柯東', 'road'],
].map(([name, sector, contact, key], i) => ({
  id: 'C' + (31 + i),
  name,
  sector,
  contact,
  mail: key + '@example.test',
}))

export function sample(day: string): Studio {
  const when = (delta: number) => shift(day, delta)
  const cases: [number, string, string, number, number, number, string, number][] = [
    [
      0,
      '春茶禮盒改版',
      '延續山稜線主視覺。雙罐與四罐兩種組合，外盒共用一款刀模。',
      132000,
      75,
      7,
      '確認新版打樣費與紙材',
      0,
    ],
    [
      1,
      '沿岸藝術季識別',
      '整合兩個展區與十八處導視，五月前完成主視覺與城市旗幟。',
      368000,
      45,
      39,
      '寄三份歷年導視案例',
      -2,
    ],
    [
      2,
      '光學系列產品攝影',
      '四款金屬燈具，需要一張全系列主圖與三張情境照。',
      75000,
      60,
      13,
      '敲定棚拍日期',
      1,
    ],
    [
      3,
      '線上課程品牌整併',
      '整合兩個課程平台的識別及首頁，希望能沿用藍綠主色。',
      185000,
      30,
      56,
      '邀請營運長參與需求訪談',
      3,
    ],
    [
      4,
      '建築年鑑編排',
      '三年完工作品整理成中英雙語紙本年鑑，預計約一百二十八頁。',
      214000,
      65,
      22,
      '重估加頁及完稿費用',
      0,
    ],
    [5, '展間導視規劃', '快閃展間需要可重複利用的標牌和指示系統。', 72000, 65, 5, '詢問施工端報價', -3],
    [
      6,
      '台北店陳列設計',
      '開幕檔期與端午兩檔櫥窗，供應方另負責施工。',
      96000,
      90,
      10,
      '確認到場丈量細節',
      2,
    ],
    [
      0,
      '門市年度設計合約',
      '季度節慶小卡、官網活動視覺與社群日常素材。',
      288000,
      50,
      68,
      '確認每月需求件數',
      6,
    ],
    [7, '城市誌秋季號', '秋季特刊封面與目錄，包含一次選紙打樣。', 64000, 20, -26, '致電確認預算', -28],
    [2, '桌燈說明書', '中英雙語說明書，新增安全警語和安裝圖解。', 43500, 95, -18, '交接製作規格', -18],
  ]
  const deals = cases.map(
    ([client, title, brief, estimate, probability, close, task, due], i): Deal => {
      const owner = owners[i % 3],
        id = 'P' + (250 - i)
      const entries: Deal['entries'] = [{ by: owner, day: when(-34), body: '建立商機' }]
      const d: Deal = {
        id,
        title,
        brief,
        estimate,
        probability,
        owner,
        close: when(close),
        client: clients[client].id,
        tasks: [],
        quotes: [],
        entries,
      }
      if (i !== 3) {
        const result = i === 0 ? '已確認採用厚磅米白卡，每款需有實體樣品。' : '需求與初步預算已確認。'
        d.tasks.push({ method: '會議', text: '需求訪談', owner, due: when(-32), result })
        entries.unshift({ by: owner, day: when(-32), body: result })
      }
      if ([0, 2, 4, 5, 6, 9].includes(i)) {
        const quote: Quote = {
          title,
          owner,
          client: { ...clients[client] },
          items: [{ label: title, unit: '式', qty: 1, price: estimate, discount: 0 }],
          deposit: 40,
          delivery: '收到訂金起 25 個工作天',
          note: '包含兩次提案修訂。尾款於驗收後七日內結清，印製費另計。',
          expires: when(i === 5 ? -1 : 14),
          revision: 1,
        }
        if (i !== 2) quote.sent = when(-22)
        if (i === 0) {
          quote.items = [
            { ...catalog[0] },
            { ...catalog[3], qty: 2 },
            { ...catalog[4], qty: 2 },
            { ...catalog[5] },
          ]
          const feedback = '外盒改用同一款刀模，請保留兩組打樣，攝影由我們自行安排。'
          quote.feedback = feedback
          entries.unshift({
            by: clients[client].contact,
            day: when(-3),
            body: '退回 Q250-01　' + feedback,
          })
        }
        if (i === 4) quote.feedback = '目錄增加八頁，麻煩另列費用。'
        if (i === 6 || i === 9) {
          d.order = {
            id: 'SO-' + (i === 6 ? 8402 : 8401),
            day: when(i === 6 ? -2 : -18),
            revision: 1,
            signer: clients[client].contact,
          }
          entries.unshift({
            by: d.order.signer,
            day: d.order.day,
            body: '簽回報價，成立訂單 ' + d.order.id,
          })
        }
        d.quotes.push(quote)
      }
      if (i === 8) d.lost = { day: when(-26), reason: '本期改由編輯部自行製作。' }
      if (!d.order && !d.lost)
        d.tasks.push({ method: i % 2 ? '寄件' : '電話', text: task, due: when(due), owner })
      return d
    },
  )
  return { clients: structuredClone(clients), deals }
}

export type Log = { anchor: string; events: { action: Action; day: string }[] }
export const cache = 'ledger.studio.1'
export function load(
  raw: string | null,
  now = today(),
): { studio: Studio; log: Log; invalid: boolean } {
  if (raw)
    try {
      const log = JSON.parse(raw) as Log
      if (valid(log.anchor) && log.anchor <= now && Array.isArray(log.events)) {
        let studio = sample(log.anchor)
        let at = log.anchor
        for (const { action, day } of log.events) {
          if (day < at || day > now) throw Error()
          studio = apply(studio, action, day)
          at = day
        }
        return { studio, log, invalid: false }
      }
    } catch {
      /* Keep the demonstration operable if the last write was interrupted. */
    }
  return { studio: sample(now), log: { anchor: now, events: [] }, invalid: !!raw }
}
