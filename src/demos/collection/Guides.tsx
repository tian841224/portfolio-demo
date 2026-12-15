import { useEffect, useState } from 'react'
import { Pick, Result } from './controls.tsx'

const recommendations = {
  rill: {
    questions: [['第一口想喝到', '果酸', '堅果'], ['沖煮方式', '手沖', '加牛奶']],
    choices: [['日曬花園', '淺焙衣索比亞。用 90°C 熱水，讓白桃香留在杯底。'], ['草莓牛奶', '中淺焙哥倫比亞。搭配等量鮮奶，保留莓果酸甜。'],
      ['午後栗子', '中焙巴西。水粉比 15 比 1，趁熱喝有烤核桃的香氣。'], ['黑糖拿鐵', '深焙曼特寧。用一份濃縮搭兩份牛奶，尾韻像焦糖布丁。']],
  },
  rouge: {
    questions: [['香氣', '柑橘', '焙茶'], ['今晚的選擇', '無酒精', '經典調酒']],
    choices: [['島上日落', '柳橙、洛神與蘇打水，杯緣附一片風乾橙。'], ['紅絲絨', '琴酒與紅苦酒輕攪，擠上一點橙皮油。'],
      ['巷口茶攤', '冷泡焙茶加黑糖和少許海鹽，搖出一層細泡。'], ['炭火以後', '焙茶浸漬威士忌，搭配黑糖與一塊大冰。']],
  },
  scent: {
    questions: [['想起的季節', '初春', '深秋'], ['喜歡的距離', '貼近肌膚', '留下香跡']],
    choices: [['01 晨露', '白茶與佛手柑，尾韻是輕柔的白麝香。'], ['02 橘園', '橙花穿過茉莉，最後留下一點晚香玉。'],
      ['03 暖室', '無花果葉與淡淡檀香，貼近衣領才聞得見。'], ['04 琥珀', '樹脂、香草莢與雪松，適合涼爽的夜晚。']],
  },
  folio: {
    questions: [['今天想讀', '故事', '散文'], ['留給它的時間', '一趟通勤', '整個週末']],
    choices: [['《月台以北》', '十三篇微小說，寫每個等末班車的人。從靠窗的乘客讀起。'], ['《逆流的城》', '一座消失的漁村，三代人的返鄉路。小說架第二層。'],
      ['《廚房明信片》', '每天一封短箋，記錄灶邊的味道。推薦從煮梅子的那天讀起。'], ['《走過潮間帶》', '沿島徒步一百天的手記，附折頁地圖。旅行架最上層。']],
  },
}

export function Match({ slug }: { slug: keyof typeof recommendations }) {
  const { questions, choices } = recommendations[slug]
  const [answers, setAnswers] = useState([-1, -1])
  const choice = answers.includes(-1) ? null : choices[answers[0] * 2 + answers[1]]
  return <>
    {questions.map(([question, ...options], i) =>
      <Pick key={question} label={question} options={options} value={answers[i]}
        onChange={value => setAnswers(prev => prev.map((v, j) => j === i ? value : v))} />)}
    <div role="status" className="ed-match">
      {choice ? <div className="id-switch" key={choice[0]}><strong>{choice[0]}</strong><p>{choice[1]}</p></div>
        : <p>選好兩項偏好，看看為你挑的{({ rill: '咖啡', rouge: '飲品', folio: '書', scent: '香氣' })[slug]}。</p>}
    </div>
  </>
}

const lists = {
  axis: [
    ['合作契約', '契約草稿與附件', '雙方往來紀錄', '預計簽署日期', '希望修改的條款'],
    ['股東協議', '現行公司章程', '持股比例表', '出資紀錄', '決策權分工'],
    ['商標授權', '商標圖樣', '註冊資料', '使用地區與期間', '預計授權範圍'],
  ],
  ridge: [
    ['林道半日', '防水外套', '行動糧與飲水', '紙本地圖與離線路線', '頭燈與備用電池'],
    ['湖畔兩天', '雨具與保暖層', '帳篷與睡袋', '糧食與飲水', '照明與導航', '急救用品'],
  ],
}

export function Checklist({ slug }: { slug: keyof typeof lists }) {
  const [plan, setPlan] = useState(0)
  const [done, setDone] = useState<string[]>([])
  const [name, ...items] = lists[slug][plan]
  const remaining = items.filter(item => !done.includes(item))
  return <>
    <Pick label={slug === 'axis' ? '諮詢主題' : '路線'} options={lists[slug].map(([title]) => title)} value={plan}
      onChange={i => { if (i !== plan) setDone([]); setPlan(i) }} />
    <div>{items.map(item => <label key={item} className="ed-row">
      <input type="checkbox" checked={done.includes(item)}
        onChange={event => setDone(event.target.checked ? [...done, item] : done.filter(key => key !== item))} />{item}
    </label>)}</div>
    <Result label="已備妥" value={done.length + ' / ' + items.length} submit="檢查清單"
      message={name + (remaining.length ? '還需要準備' + remaining.join('、') : '的示範清單已全數勾選') + '。'} />
  </>
}

export function Wedding() {
  const [start, setStart] = useState(0)
  const [selected, setSelected] = useState([false, true, false])
  const events: [string, number][] = [['親友致詞', 10], ['全體合照', 15], ['花園茶會', 45]]
  const times = ['15:00', '16:00', '17:00']
  const agenda: [string, number][] = [['進場與誓詞', 20], ...events.filter((_, i) => selected[i]), ['賓客入席', 0]]
  function timeAt(i: number) {
    const minutes = agenda.slice(0, i).reduce((total, [, length]) => total + length, 0)
    return (15 + start + Math.floor(minutes / 60)) + ':' + String(minutes % 60).padStart(2, '0')
  }
  return <>
    <Pick label="進場時間" value={start} onChange={setStart} options={times} />
    <div>{events.map(([name, length], i) => <label className="ed-row" key={name}>
      <input type="checkbox" checked={selected[i]} onChange={() => setSelected(selected.map((v, j) => j === i ? !v : v))} />
      {name} <small>＋ {length} 分鐘</small>
    </label>)}</div>
    <Result label="賓客入席" value={timeAt(agenda.length - 1)} submit="查看流程表"
      message={agenda.map(([name], i) => timeAt(i) + '　' + name).join('\n')} />
  </>
}

const teas = [
  { name: '清香烏龍', guide: '5 g・95°C', seconds: [55, 40, 60] },
  { name: '蜜香紅茶', guide: '4 g・90°C', seconds: [45, 35, 50] },
  { name: '炭焙鐵觀音', guide: '6 g・98°C', seconds: [60, 45, 65] },
]

function Timer({ duration }: { duration: number }) {
  const [remaining, setRemaining] = useState(duration)
  const [until, setUntil] = useState<number>()
  useEffect(() => {
    if (!until) return
    const tick = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((until - Date.now()) / 1000))
      setRemaining(left)
      if (!left) setUntil(undefined)
    }, 250)
    return () => window.clearInterval(tick)
  }, [until])
  return <>
    <div className="ed-clock" role="timer">{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</div>
    <progress max={duration} value={duration - remaining} aria-label="沖泡進度" />
    <span role="status">{remaining === 0 ? '時間到，請出湯。' : '切換茶款或泡次會重設時間。'}</span>
    <button className="ed-submit" onClick={() => {
      if (!remaining) setRemaining(duration)
      setUntil(until ? undefined : Date.now() + (remaining || duration) * 1000)
    }}>{until ? '暫停' : !remaining ? '再泡一次' : remaining < duration ? '繼續' : '開始計時'}</button>
  </>
}

export function Tea() {
  const [kind, setKind] = useState(0)
  const [round, setRound] = useState(0)
  return <>
    <Pick label="茶款" value={kind} options={teas.map(t => t.name)} onChange={setKind} />
    <Pick label={teas[kind].guide + '・150 ml'} value={round} options={['第一泡', '第二泡', '第三泡']} onChange={setRound} />
    <Timer key={kind + '-' + round} duration={teas[kind].seconds[round]} />
  </>
}
