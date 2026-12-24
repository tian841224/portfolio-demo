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
