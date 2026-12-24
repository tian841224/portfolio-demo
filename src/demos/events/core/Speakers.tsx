import { ArrowUpRight, ArrowLeft } from 'lucide-react'
import { agenda, type Talk } from './agenda'

export const stories: Record<string, string> = {
  林以恆: '長年替地方刊物做網站，也在印刷廠跟師傅學排版。最近試著把同一份資料印成紙本，又讓它適應小螢幕。',
  何寧: '做過錄音室的硬體控制台，也設計過線上客服。同樣是等待，最想知道哪一刻使用者會以為系統壞了。',
  周澄: '住在潮間帶旁，習慣把海岸觀察和通勤紀錄寫成小程式。這次也負責核聚封面那組不斷旋轉的線條。',
  張望: '在跨產品團隊維護元件庫，專門處理設計稿和線上版本之間的落差。工作桌上總是放著三台不同的螢幕。',
  葉辰: '跟著巡檢團隊進山區試過斷線，也負責過大型網站的上線調度。習慣用逐分鐘的操作記錄復盤。',
  魏心語: '協助團隊規劃鍵盤導覽和讀屏測試，從選購票券、填表到付款，一次走完一整段流程。',
  許政言: '從遊戲前端轉做網頁效能分析，關心觸控到畫面改變之間，那幾十毫秒究竟花在哪裡。',
  白雨禾: '與研究員一起旁聽訪談，再把複雜規則寫回填表和決策畫面。喜歡收集街上的小型告示。',
  鄧文柏: '曾參與中文字型製作，從字面比例研究到網路傳輸。也在做一套能用滑鼠玩的筆畫練習。',
  鐘未央: '和記者一起整理長期的雨量與城市資料。常在印出來的圖表旁，先寫下讀者可能誤判的地方。',
  楊齊: '關注通勤中的資訊接收，從月台字幕、手機震動到強光下的文字，都會帶回現場反覆測試。',
}
export const speakers = agenda.filter((t, i) => agenda.findIndex((other) => t.speaker === other.speaker) === i)

export function Directory({ matches, open }: { matches: Talk[]; open: (t: Talk) => void }) {
  const entries = speakers.filter((t) => matches.some((m) => m.speaker === t.speaker))
  return (
    <div className="cr-directory">
      {entries.map((t) => (
        <button onClick={() => open(t)} key={t.id}>
          <b>{t.speaker}</b>
          <span>{t.role}</span>
          <small>{agenda.filter((m) => m.speaker === t.speaker).length} 場</small>
          <ArrowUpRight size={17} />
        </button>
      ))}
    </div>
  )
}

export function Speaker({ talk, back }: { talk: Talk; back: () => void }) {
  return (
    <div className="cr-speaker-bio">
      <button className="cr-inline" onClick={back}>
        <ArrowLeft size={17} />
        講者名錄
      </button>
      <h2>
        {talk.speaker}
        <span>{talk.role}</span>
      </h2>
      <p>{stories[talk.speaker]}</p>
    </div>
  )
}
