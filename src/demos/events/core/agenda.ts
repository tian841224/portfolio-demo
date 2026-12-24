export const rooms = ['A 主舞台','B 設計廳','C 實驗室']
export const topics = ['前端開發','產品設計','設計系統','資料視覺化','工程實務','無障礙']
export const days = ['10.16 六','10.17 日']
export type Talk = {
  id:string, day:number, room:number, start:number, end:number, topic:string,
  title:string, speaker:string, role:string, description:string,
}

function talk(day:number,room:number,start:number,end:number,topic:number,title:string,speaker:string,role:string,description:string):Talk {
  const minutes=(at:number)=>Math.floor(at/100)*60+at%100
  return {id:'d'+day+'r'+room+'t'+start, day,room,start:minutes(start),end:minutes(end),topic:topics[topic],title,speaker,role,description}
}

export const agenda:Talk[] = [
  talk(0,0,930,1030,0,'瀏覽器就是一座印刷廠','林以恆','前端工程師','從一本可列印的地方誌出發，拆解 CSS 直排、分欄與跨頁圖片，實測三種瀏覽器的排版差異。'),
  talk(0,1,930,1015,1,'把複雜藏進一個旋鈕','何寧','互動設計師','從錄音設備到行動介面，現場拆解同一顆旋鈕在滑動、轉動與長按時如何提供恰當回饋。'),
  talk(0,2,930,1100,3,'用程式畫一張會呼吸的海圖','周澄','創意工程師','帶著筆電，用 Canvas 串起潮位、時間和風向，從零畫出可以拖曳探索的流線圖。需具備基礎 JavaScript 經驗。'),
  talk(0,1,1030,1145,2,'一套色票，三種顯示環境','張望','設計系統負責人','比對戶外螢幕、桌面與投影機上的實際色偏，練習用語意色與對比測試建立可維護的色彩規則。'),
  talk(0,0,1045,1145,4,'離線八小時，資料怎麼辦？','葉辰','平台工程師','跟著山區巡檢團隊的紀錄流程，看看離線新增、回線合併和多人同時編輯的衝突怎麼處理。'),
  talk(0,2,1115,1200,5,'把滑鼠收起來的一堂課','魏心語','無障礙顧問','一起用鍵盤走完購票流程，修正焦點遺失、彈窗返回及動態狀態讀不到的問題。'),
  talk(0,0,1300,1430,4,'工程現場的效能解剖室','許政言','效能工程師','用一段真實操作紀錄找出渲染瓶頸，比對載入成本與輸入延遲，最後建立團隊共用的效能預算。'),
  talk(0,1,1300,1345,1,'表單裡那些難以開口的事','白雨禾','內容設計師','拆解個人資料、健康紀錄與同意書的問法，討論何時該少問一題，何時需要解釋資料用途。'),
  talk(0,2,1300,1400,0,'從一條曲線到互動字型','鄧文柏','字型工程師','動手用可變字型的寬度和重量軸，做出能回應視窗及閱讀偏好的標題。需自備筆電。'),
  talk(0,1,1400,1500,3,'用一張圖講清楚不確定性','鐘未央','資料設計師','從雨量預報和投票結果出發，比較區間、透明度與文字標示對讀者判斷的影響。'),
  talk(0,2,1415,1515,2,'元件庫的拆除練習','張望','設計系統負責人','把三個高度重疊的選單整合成基礎元件，練習命名、標示淘汰與逐步遷移。'),
  talk(0,0,1445,1545,5,'字幕之外的聲音設計','楊齊','產品設計師','以車站的到站提示為例，探討如何用文字、圖像和震動傳達原本只能聽見的訊息。'),
  talk(1,0,930,1030,1,'為兩秒鐘的決定設計','白雨禾','內容設計師','從電梯選樓、站內換乘到緊急聯絡，拆解時間壓力下的視覺順序與用詞。'),
  talk(1,1,930,1015,3,'地圖上沒有人畫出的路','周澄','創意工程師','把通勤訪談的文字與軌跡疊在同一張地圖上，找出自行車騎士選擇繞路的原因。'),
  talk(1,2,930,1100,5,'讀屏軟體的第一個小時','魏心語','無障礙顧問','聆聽真實的朗讀順序，動手調整按鈕名稱、文件層次和錯誤提示。請自備耳機與筆電。'),
  talk(1,1,1030,1145,1,'對話介面裡的停頓','何寧','互動設計師','從客服對話中標出等待、打斷與重試，做出能安全取消、保留上下文的互動原型。'),
  talk(1,0,1045,1145,4,'一次發版的十二個決定','葉辰','平台工程師','從合併程式碼到逐步開放，現場還原一次服務異常和回復過程中的訊息流。'),
  talk(1,2,1115,1200,0,'讓表格跟著螢幕長大','林以恆','前端工程師','實作不隱藏關鍵欄位的行動版資料表，從 CSS 容器查詢做到鍵盤瀏覽。'),
  talk(1,0,1300,1430,3,'把十年的城市壓進一個畫面','鐘未央','資料設計師','整理逐年變動的行政區資料，透過時間軸和視覺索引尋找人口移動的線索。'),
  talk(1,1,1300,1345,2,'台灣字在元件裡的樣子','鄧文柏','字型工程師','從常見的注音、標點和姓名開始，檢視字體回退、基線和行高的決策。'),
  talk(1,2,1300,1400,4,'量一次自己的互動延遲','許政言','效能工程師','用開發者工具記錄、切分與重播長任務，再量一次點擊到下一幀的時間。請自備筆電。'),
  talk(1,1,1400,1500,5,'一起測試低視能模式','楊齊','產品設計師','在不同亮度與文字放大倍率下，檢查閱讀順序、對比和單手操作範圍。'),
  talk(1,2,1415,1515,2,'設計交接還欠哪一頁？','張望','設計系統負責人','把空白、載入、失敗和重試做成一份可追蹤的狀態表，現場模擬工程與設計共同驗收。'),
  talk(1,0,1445,1545,0,'瀏覽器裡的一公尺光影','周澄','創意工程師','拆開核聚主視覺，從幾何截面、投影和節奏出發，討論如何照顧偏好減少動態的使用者。'),
]
const pad=(n:number)=>String(n).padStart(2,'0')
export const clock=(minutes:number)=>pad(Math.floor(minutes/60))+':'+pad(minutes%60)
export const when=(talk:Talk)=>clock(talk.start)+' – '+clock(talk.end)
export const conflicts=(chosen:Talk[],next:Talk)=>chosen.filter(t=>
  t.day===next.day && t.id!==next.id && t.end>next.start && next.end>t.start)
export const choose=(chosen:Talk[],next:Talk)=>{
  const overlaps=conflicts(chosen,next)
  return [...chosen.filter(t=>!overlaps.includes(t)&&t.id!==next.id),next]
    .sort((a,b)=>a.day-b.day || a.start-b.start)
}

const escapeText=(value:string)=>value.replaceAll('\\','\\\\').replaceAll(';','\\;').replaceAll(',','\\,').replace(/\r?\n/g,'\\n')

// RFC 5545 folds after at most 75 octets. A continuation space counts as one.
export function fold(value:string) {
  const encoder=new TextEncoder()
  let bytes=0, line=''
  for (const ch of value) {
    const length=encoder.encode(ch).length
    if (bytes+length>75) {line+='\r\n '; bytes=1}
    line+=ch
    bytes+=length
  }
  return line
}
const utc=(date:Date)=>date.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
export function calendar(chosen: Talk[], remind: boolean | ((talk: Talk) => number), now = new Date()) {
  const output = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CORE//2027 Programme//ZH-TW',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:核聚 CORE 2027',
  ]
  for (const session of chosen) {
    const stamp = (minutes: number) => utc(new Date(Date.UTC(2027, 9, 16 + session.day, -8, minutes)))
    output.push(
      'BEGIN:VEVENT',
      'UID:' + session.id + '@core-2027.example',
      'DTSTAMP:' + utc(now),
      'DTSTART:' + stamp(session.start),
      'DTEND:' + stamp(session.end),
      'SUMMARY:' + escapeText(session.title),
      'LOCATION:台北・核聚會場 ' + rooms[session.room],
      'DESCRIPTION:' + escapeText(session.speaker + '（' + session.role + '）\n' + session.description),
    )
    const lead = typeof remind === 'boolean' ? (remind ? 15 : 0) : remind(session)
    if (lead > 0)
      output.push(
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        'TRIGGER:-PT' + lead + 'M',
        'DESCRIPTION:' + escapeText(session.title),
        'END:VALARM',
      )
    output.push('END:VEVENT')
  }
  return [...output, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n'
}
