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
