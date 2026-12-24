# 商品履約、印刷打樣與自由行的介面研究

這三種服務各有一個容易被忽略的環節。網店已收款，可能還有一件預購品沒寄。紙盒平放時正向的字，折起來可能會倒放。行程表上時間足夠，算入步程後仍會錯過入場時間。以下將操作原則與可驗證的情境配對。

## 網店營運與退換貨

現有購物網站處理顧客選購，倉廊管理實物與庫位。賣家需要一份可以回答「這筆訂單還欠顧客什麼」的明細。

- [Saleor 出貨流程](https://github.com/saleor/saleor-docs/blob/HEAD/docs/developer/order/order-fulfillment.mdx)和[訂單狀態](https://github.com/saleor/saleor-docs/blob/HEAD/docs/developer/order/order-status.mdx)區分部分出貨與部分退貨。同一品項可能分裝在不同包裹，數量、物流單號與後續退回都應可追溯。
- [Vendure 的出貨、修改與退款](https://github.com/vendure-ecommerce/vendure/blob/HEAD/docs/docs/user-guide/orders/orders.mdx)會先顯示差額。[出貨操作畫面](https://github.com/vendure-ecommerce/vendure/blob/HEAD/docs/docs/user-guide/orders/screen-fulfillment.webp)將本次要寄的數量放在品項旁，方便逐行核對。
- [Saleor 退款](https://github.com/saleor/saleor-docs/blob/HEAD/docs/developer/payments/refunds.mdx)分開處理退款理由、核准與金流。保留原訂單金額和本次更正，讓客服查得到更正前的數字。

**試走混合訂單**　先寄現貨，再處理預購。只退回第一箱的一項商品，檢查折扣和運費、可退金額、待出數量與顧客追蹤頁。重複確認不能多退一筆，換貨也要看得出新寄的是哪個包裹。

## 紙盒印刷與校稿

印刷廠和客戶用不同方式看同一個盒子。廠端習慣看裁切線、摺線和展開面，客戶最關心成品的正面、拿在手上時的字向及開蓋位置。

- [PackBox Studio 操作手冊](https://github.com/sbarrak/packbox/blob/HEAD/docs/PackBox-Studio-User-Manual.md)區分外面、裡面、裁切與壓線。沿摺線轉動紙片時，正面與側面的共用邊要維持連接。
- [Fold Studio](https://github.com/youraipulse/Fold-Studio) 的[開盒檢查](https://github.com/youraipulse/Fold-Studio/blob/HEAD/docs/images/04-open-box.jpg)與[展開排版](https://github.com/youraipulse/Fold-Studio/blob/HEAD/docs/images/05-print-layout.jpg)讓客戶在印前看到同一份圖稿的兩個面貌。適合讓盒面點選與展開圖同步，手機另提供換面操作。
- [Box Quotation](https://github.com/ongwrk812-a11y/box-quotation)的尺寸連動展開圖與估算。打樣版要清楚標出單位、用紙及數量，把變更前的規格留在上一版。紙厚、機台和印刷條件需要另外核對，示範輸出不能直接上機。

**試走校稿**　從盒子正面開始，轉到側面，調整尺寸或文字，來回檢查成盒與展開狀態。把文字移到印刷安全邊界附近，檢查是否提醒。修改送審中的設計時，已確認的舊版內容應能回查。

## 城市自由行

出發前需要比較日程與費用。走在街上，最想知道的是下一站在哪裡、幾點前要出發，以及行程來不及時能換去哪裡。

- [台灣行程規劃器](https://github.com/WhiskyBoss/trip-planner-tw)把停留時間、跨日排序與每日預算連動。除了拖曳，手機和鍵盤都需要能直接上下移動。
- [Itinemap 的編排行程畫面](https://github.com/tantian2005/Itinemap/blob/HEAD/screenshots/desktop-zh.webp)將時間軸和地圖並列，[出發模式](https://github.com/tantian2005/Itinemap/blob/HEAD/screenshots/on-trip-zh.webp)則讓出發者專注在當天。旅客變更順序之後，對照圖與下一站提示也要更新。
- [OpenTripPlanner 的移動模式](https://github.com/OpenTripPlanner/OpenTripPlanner/blob/HEAD/doc/user/RoutingModes.md)說明移動方式會改變規劃條件。小範圍展示採用原創街區導覽和事先整理的參考步程，以區段標示移動時間與限制。出發前仍需確認實際路線與營業狀態。

**試走臨時變更**　推遲出發時間，檢查閉館提醒。移動其中一站到第二天，或下雨時換成室內行程，確認前後相鄰的兩段路、每日費用和出發手冊都跟著變更。還原後應回到原本的安排。
