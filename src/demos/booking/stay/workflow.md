# 泊岸旅宿的直訂與到店交接

## 訂房工作流程

- [Kamra 旅館官網訂房流程](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/booking-engine.md)與[房型頁](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/public/img/booking-engine/stay-room.png)將可住人數、床數、房費和訂金放在挑選房型時就看得到的地方。對照[訂房表單](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/public/img/booking-engine/booking-sheet.png)和[住宿政策](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/public/img/booking-engine/policies.png)後，保留住宿期間、需求和付款確認，不收真實聯絡或證件資料。
- [Kamra 櫃檯手冊](https://github.com/Kamra-PMS/kamra-pms/blob/HEAD/docs-site/front-desk.md)把抵達、在住、退房與轉房分開。前台完成付款直接成立訂房，交班前後由櫃檯和旅客站檢查同一筆訂金與房況。未付款不保留房晚，失敗可重試或重選日期。

## 現場照片研究

- [台東旅宿外觀](https://github.com/kayla162/brand-portal/blob/main/public/images/hotel.jpg)、[向山的小徑](https://github.com/kayla162/brand-portal/blob/main/public/images/stay/01.webp)與[庭院](https://github.com/kayla162/brand-portal/blob/main/public/images/stay/21.webp)的門廊有厚牆、金屬框窗與低矮綠籬。午後牆面發亮、屋簷下的光線偏冷，保留季節性雜草與樹蔭。
- [民宿一大床](https://github.com/DropInn2024/dropinn-booking/blob/main/gallery/img/101/05.jpg)、[床頭照明](https://github.com/DropInn2024/dropinn-booking/blob/main/gallery/img/201/15.jpg)和[盥洗區](https://github.com/DropInn2024/dropinn-booking/blob/main/gallery/img/101/08.jpg)可看見插座、床單的摺痕、乾濕分隔，房間尺寸緊湊，有生活用品和真實使用痕跡。
- 觀察[花蓮的礫石海岸與雲層](https://github.com/Li1ycoris/hualien-travel/blob/main/public/coast.jpg)與[台東海面及礁石](https://github.com/NCCUJacky80936/Taitung/blob/main/image/banner.jpg)。保留太平洋海浪、迎風的濱海植被和潮濕山色，房型照片分別呈現一大床、兩小床及兩大床。網路照片只供取景研究，成品另行原創生成。

## 狀態與操作驗收

1. 九間客房依同一套連續房晚、營業日和容量規則查詢。額滿時顯示最近可用日期，手機與桌機都能直接修改。
2. 以示範旅客確認訂金、抵達與退房日期後才入帳。核對付款失敗、重試、重整及過期畫面。住宿單號由櫃檯共用資料產生，不另外維護庫存。
3. 從直訂紀錄切至櫃檯，操作訂金或換房，回看旅客端最新資料。取消要釋出房晚，依原收款方法退款。已入住後留給櫃檯處理在住變更與結帳。
4. 櫃檯與官網均需說明重設範圍。以交班後的營業日限制訂房和改期，最後一天可回看訂單、處理退房或重設。
