# 澄川信義店的晚餐外場

## 使用流程研究

- 閱讀 [Odoo 19 餐廳操作](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/restaurant.rst)，查看[實際桌位畫面](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/restaurant/plan-understand.png)。外場從樓層圖辨認訂位、桌型、空位、開桌、餐點和結帳進度。人數改變後可選有足夠座位的桌，轉桌仍保留已點品項及送單狀態。
- 同一手冊的 Courses 與 Bill splitting 說明多道分批送廚房、按消費品項拆帳和逐筆收款的節點。此案為桌邊點餐加入席位與上菜順序。分帳時可直接選某席、共享項或手動分配品項件數。剩餘桌帳只列未付餐點，分帳前後仍能按總單號追收款。
- [Odoo 餐點製作看板](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/preparation.rst)以及[工作站](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/preparation/display-card.png)和[出餐單](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/extra/preparation/preparation-display-cards.png)區分待製作、已備妥與已完成。內場按工作站處理當批尚未出餐的品項，後續加點需要新單，不能讓完成品再度出現。已收款的菜仍可追蹤製作。
- 參考產品的照片、圖示與程式均未放入作品。九張餐點照片使用原有專案的原創圖像。桌椅、吧台與識別由本站 SVG 和 CSS 描繪。

## 角色和例外

1. 帶位員在樓層看 1F 大廳與 2F 包廂，能查看今日預約、從訂位開桌或接待散客。例行轉桌要排除滿桌、容量不足和已保留的桌。已指派的席位若超過新人數，提示先調整點餐。
2. 外場選全桌或席別、分道、指定規格和加價後加入餐點。送出前可改量或移除。前菜、主菜、飲品甜點分次送出，已送後只能追加。桌邊可直接查看出餐狀態及下一道。
3. 內場按批號和工作站出餐。櫃檯仍可接來自既有線上流程的單。已出品不能重送，換桌要跟著更新桌號，訂單已收款也不漏製。
4. 收銀可直接結帳，未送餐點隨收款發單。拆帳只讓各品項剩餘數量被選取，一張收據對應一次收款，逐筆扣料及集點。折扣先算整桌再分攤尾差，各筆合計須和全桌應付一致。首筆收款後不可更換整桌折扣，也不能取消開桌。餘額為零後釋出桌位。
5. 交易紀錄、收據、菜單狀態、配方、訂位、來單與營業彙總使用相同分頁快照。現場、廚房、拆帳及後台可從網址返回。重設需確認，測試資料不送出。

## 顧客與接待的訂位研究

- [Odoo 19 的 Table booking](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/point_of_sale/restaurant.rst) 讓餐廳把樓層圖現有桌號設為資源，依容量預約，接待時區別預訂、到店與未到。澄川沿用同一張桌圖和店員權限，顧客只看可用性，不顯示別人的姓名和消費。
- [TastyIgniter Reservation](https://github.com/tastyigniter/ti-ext-reservation) 的時段間距、取消限制與區域容量，以及 [Table Reservation](https://github.com/vanadiuz/table-reservation) 的選桌與衝突檢查，讓「有桌」具體到用餐時間、實際座席和人數。這裡每半小時一梯，單桌每次用餐 90 分鐘，前後場剛好相接可接單。
- [手機訂位實際操作截圖](https://github.com/emilymixali/restaurant-table-reservation-app/tree/HEAD/assets/screenshots) 可見人數超額的欄位提示、歷史訂位、改時間和取消。[顧客與員工候位互動圖](https://github.com/buddhigayashan/restaurant-table-reservation-queue-app/tree/HEAD/docs/ui-reference) 及 [RESTHRU](https://github.com/The-Kind-Sage/RESTHRU) 串接候位、報到及用餐。本站將可訂時間直接攤開，指定區域客滿時先給同段其他座位，保留加入候補的選擇。
- 實景研究參照[札幌店的包廂與吧台照片](https://github.com/mauloajin/santokurokumi-sapporo/tree/HEAD/public/images)中的格柵照明、桌距、餐具、天花空調與操作檯關係，以及[日式串燒的炭爐](https://github.com/crestix-company/izakaya_wakichi/blob/HEAD/img/photo01.jpg)。澄川店內為本專案以 OpenAI 圖像工具原創生成的虛構場景。未使用參考照片與程式。

## 訂位與用餐的接續方式

1. 顧客用示範身分選 1 至 6 人、日期、用餐時間與座席，送出前再次核對。我的訂位能改期與取消，修改失敗仍留原席。訂位紀錄存在同一分頁，不索取真實聯絡資料。
2. 客滿可入候補，餐廳釋出符合需求的桌位時可發出通知，顧客在模擬的 10 分鐘內接受。保留中不可重複分配，逾時釋出，通知只在站內顯示。
3. 接待以示範時鐘判斷當下席次。午餐過後的晚餐不影響本輪開桌。剛好銜接的兩餐、仍在用餐的前桌、未到和轉桌另行驗證。店員從同一筆資料帶位，直接依席點餐，結清後追溯原訂位。
