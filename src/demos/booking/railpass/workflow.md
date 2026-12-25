# 米徑 Railpass ・ 山海線旅客操作研究

## 鐵路查詢和座位

- 瑞士聯邦鐵路（SBB）的[查詢表單](https://github.com/sbb-design-systems/lyne-components/blob/HEAD/src/elements/timetable-form/readme.md)把起訖互換與行程條件放在同一組。[時刻表列](https://github.com/sbb-design-systems/lyne-components/blob/HEAD/src/elements-experimental/timetable-row/readme.md)同時容納出發／抵達、沿途節點、載客率、警示與價格。班次整列可選，解析阻擋原因要在選車前完成。米徑打算讓旅客先看到即時查詢結果，另設可獨立查看的停靠資訊。
- SBB 的[列車編組](https://github.com/sbb-design-systems/lyne-components/blob/HEAD/src/elements/train/readme.md)區分車輛與通道。[旅程摘要](https://github.com/sbb-design-systems/lyne-components/blob/HEAD/src/elements-experimental/journey-summary/readme.md)濃縮各段日期、時間與車程。山海線是小型觀光鐵道，將以固定車廂內的窗、走道和座號組成兩側席位；來回班次的時間、金額和席次分開。
- [AB Train 桌機](https://github.com/aymanbounaouj/ab-train-ticket-studio/blob/HEAD/media/readme/desktop-journey.png)、[手機](https://github.com/aymanbounaouj/ab-train-ticket-studio/blob/HEAD/media/readme/mobile-journey.png)和[範例票面](https://github.com/aymanbounaouj/ab-train-ticket-studio/blob/HEAD/media/readme/ticket-preview.png)讓查程、座位和票面可以逐步完成。手機版減少首屏旁支；票面應有易找到的車廂、座位和時間。[TrackNova](https://github.com/oveshshaikh786/trackNova)則示範已售鎖定及從行程找回車票。
- 國際鐵道聯盟 OSDM 將[餘位和配位偏好](https://github.com/UnionInternationalCheminsdeFer/OSDM/blob/HEAD/specification/paths/availabilities.yml)分開，[改票](https://github.com/UnionInternationalCheminsdeFer/OSDM/blob/HEAD/specification/paths/exchange.yml)有試算及暫定狀態，[退票](https://github.com/UnionInternationalCheminsdeFer/OSDM/blob/HEAD/specification/paths/refund.yml)先列報價再確認。米徑採同樣的操作順序，買票以整筆為單位，未完成的改票保留原票及既有金額。

## 旅客要完成的事

1. 在單一介面查去程。沿線站牌、起迄互換、當日及未來日期、單程與來回、全票和兒童半票要互相更新。檢查已發車、滿位、餘位不足時，能直接改日期或比較別班。
2. 展開班次看沿途站名、各站時刻和上下車位置。選來回時保留去程到站時間。當日折返須有時間下車換月台。末班車無法當日往返，要能直達翌日或重選去程。
3. 去、回程分開配位。旅客可指定靠窗、走道、同排相鄰，或自行點車廂。剩散座要明說；尚未選足不可前進。重疊區段禁止重售，不相交區段可共用同一席。
4. 確認票別、人數、每段車次和席次。付款前再次核對餘位與發車時間。示範付款失敗時，應保留原行程且不產生第二筆紀錄。
5. 旅程頁能回查各段行動票與票款。旅客想搭晚一班可從原票改票；新舊差額、退票金額先試算，確認後更新版本與車次餘位。中途返回、重整、瀏覽器上一頁、已失效的票號都不得重新開票。
6. 僅在本分頁儲存虛構車次和模擬訂位。不收集身分證件、帳號與付款資訊。山海線地景、列車、車廂座位和品牌圖案都由本專案自繪，不挪用參考網站圖檔或程式。

## 第二輪研究 · 從車站標誌到手機選車

- [台鐵時刻表查詢的窄螢幕班次](https://github.com/ach0722a/tra-timetable/blob/HEAD/docs/screenshots/08_results_folded.png)、[車站看板](https://github.com/ach0722a/tra-timetable/blob/HEAD/docs/screenshots/04_station_board.png)及[另一款查詢工具的時刻表規格](https://github.com/JerryKuK/flutter_railway_timetable/blob/HEAD/.scratch/timetable-screen/spec.md)讓發車、抵達、車種與票價保持固定位置，已離站的班次仍能查到。在原本手機版，旅客未改條件就需要先經過整組來回日期及票種。改版讓起訖站名牌可直接選站或對調，把比較常動的日期放在時刻表上方，另以一行收起人數與行程選項。
- [台日站名牌](https://github.com/ButTaiwan/eki)、[石川小松站發車標模擬](https://github.com/awazustamin/py-komatsu-lcd-timetable/blob/HEAD/py-komatsu-lcd-timetable_screenshot.gif)及[西武新宿線發車標說明](https://github.com/Shinka543/densha-kanban)用路線、方向、車種標、車站編號與對齊的時刻讓人快速找對車。山海線用深靛字色、朱紅快車標、琥珀日光及列車窗線。車種與行程有文字，選站、停靠資訊和訂位各有明確的操作目標。
- [Trainboard 歐洲車站畫面](https://github.com/OpenTransitHub/Trainboard-App/blob/HEAD/branding/screenshot-1.png)、[路線資訊](https://github.com/OpenTransitHub/Trainboard-App/blob/HEAD/branding/screenshot-2.png)、[DB 資訊板實作](https://github.com/derf/db-fakedisplay/blob/HEAD/templates/infoscreen.html.ep)與 [SBB 行程摘要](https://github.com/sbb-design-systems/lyne-components/blob/HEAD/src/elements-experimental/journey-summary/readme.md)將出發與抵達的時間、車次和方向分層。旅客可以有兩個不同問題，趕早出發，或需要盡快抵達。米徑會同時支援，並加入晚開先到的快車情境。
- 候選日期應可直接比較。按票種人數、上車時段、當下時刻、換車限制及既有訂位重算可訂班數和這些班次的合計餘席。沒有符合條件的車次仍保留換日期、放寬時間或重選去程的入口。改票先保留原票，候選日以扣回該筆原座位的庫存比較，其餘乘客的席位維持占用。

以上為同類產品與開源實作的介面研究。未複製外站程式、字標、圖片、真實班表或車票。
