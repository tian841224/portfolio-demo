# 核聚 CORE ’27｜找場次、候補和大會報到

## 參考的公開產品

- [EventFahrplan 的平板與手機](https://github.com/EventFahrplan/EventFahrplan/blob/HEAD/gfx/EventFahrplan-40C3-tablet-phone.png)把同一天的議程按廳別分欄。[手機議程](https://github.com/EventFahrplan/EventFahrplan/blob/HEAD/app/src/ccc40c3/fastlane/metadata/android/en-US/images/phoneScreenshots/1.png)與[場次頁](https://github.com/EventFahrplan/EventFahrplan/blob/HEAD/app/src/ccc40c3/fastlane/metadata/android/en-US/images/phoneScreenshots/2.png)先交代時間、地點與報告者，讓讀者確認細節再收藏。核聚保留桌面時間格，手機按時間排成單欄，從講者簡介可直接找到其兩天的場次。
- [EventFahrplan 個人清單](https://github.com/EventFahrplan/EventFahrplan/blob/HEAD/app/src/ccc40c3/fastlane/metadata/android/en-US/images/phoneScreenshots/3.png)和[提醒列表](https://github.com/EventFahrplan/EventFahrplan/blob/HEAD/app/src/ccc40c3/fastlane/metadata/android/en-US/images/phoneScreenshots/4.png)分開「有興趣」與「需要提醒」兩件事。核聚讓個人議程、各場提醒和下載日曆共用同一份已確認項目，在匯出前核對提醒時間，候補不佔用現有時段。
- [pretalx 排程說明](https://github.com/pretalx/pretalx/blob/HEAD/doc/user/schedule.rst)以日期、空間和開始時間安排場次。議程重疊的判斷應包含跨場長講座，但上一場結束時立刻開場的下一場仍可加入。核聚用廳別的幾何記號輔助辨認場次，並將撞期的所有場次列出供選擇。
- [pretix 候補](https://github.com/pretix/pretix/blob/HEAD/doc/api/resources/waitinglist.rst)的候補項目可以綁定特定票種，收到名額邀請後才離開等待中。核聚把預約登記和大會通行證分開，額滿場次可加入候補。等到釋出名額時，再讓參加者選擇是否接受並檢查與目前行程是否衝突。
- [pretix 核銷](https://github.com/pretix/pretix/blob/HEAD/doc/api/resources/checkin.rst)有無效編號、票種、已取消和已核銷等原因。核聚兩日大會通行證需驗證有效票號，每日只能報到一次，同一張票另外一天仍有效。
- [FOSDEM 的 iCalendar 範本](https://github.com/fosdem/website/blob/master/layouts/schedule/ical.ics)提供會議場次識別和時間欄位參考。核聚用本地時區顯示，輸出 UTC 時間與行事曆提醒。

所有場次、講者與場地均為本作品設計。同業畫面僅供操作研究。範例票券不含個資，不寄信、不要求通知權限，也不連接實際活動。

## 驗收場景

先安排相接的兩場短講，再嘗試換成跨兩場的實作課。取消取代應保留原行程。額滿時先候補，測試名額釋出後保留原場、接受替換、放棄候補。由講者介紹進入場次，返回仍維持原搜尋條件。匯出前檢查個人議程數量、提醒與 iCalendar 內容一致。單獨申請與取消大會票，確認舊號碼失效、同日不能重複報到、隔日可再核銷。重整不能重複加入場次或發出第二張大會票。
