# 疊紙 PILE · 訂單與售後

台灣文具小店同一筆訂單可能包括現貨和明年手帳預購。客人已付款，需要知道要等到哪天、哪個包裹到了超商、換貨要寄回哪一件。營運人員需要分清庫存占用、出貨單、實收及待退金額。依例外處理順序安排畫面，商品逐件對到原訂單、包裹、退件和金流。

## 流程與介面取材

- [Vendure 訂單流程](https://github.com/vendure-ecommerce/vendure/blob/HEAD/docs/docs/user-guide/orders/orders.mdx)和[出貨畫面](https://github.com/vendure-ecommerce/vendure/blob/HEAD/docs/docs/user-guide/orders/screen-fulfillment.webp)讓營運人員按商品選擇出貨件數，建立獨立履約項目，原單繼續顯示尚未寄出的數量。[退款入口](https://github.com/vendure-ecommerce/vendure/blob/HEAD/docs/docs/user-guide/orders/screen-refund-button.webp)把退款與取消訂單分開處理。
- [Saleor 分批履約](https://github.com/saleor/saleor-docs/blob/HEAD/docs/developer/order/order-fulfillment.mdx)區分每一行已交運與未交運狀態。[退款與退件](https://github.com/saleor/saleor-docs/blob/HEAD/docs/developer/payments/refunds.mdx)保留退款理由與已核准但未支付的金額。確認退回商品後才成立待退紀錄，實退後才扣帳，不得重複退款。
- [綠界 OpenCart 物流模組](https://github.com/ECPay/OpenCart3.X)從原訂單檢視門市、建立物流單。[逆物流範例](https://github.com/ECPay/Logistic_Python/tree/HEAD/sample)將宅配與各超商分開。本案以台灣常見的超商到店、未取退回、重新指定門市、宅配送達為展示節點。[SimpleEC 的退單流程](https://github.com/tm731531/simpleec-oms/blob/HEAD/docs/3-EVENT-FLOW/RETURN_UPSERT_FLOW.md)將退單獨立編號，以同筆已處理資料不重複登記為驗收依據。
- 實看[方寸文具的筆記本](https://github.com/Izzo24/fangcun-stationery/blob/HEAD/images/notebooks.webp)與[文具店彩色手帳](https://github.com/furkansimw/Ecommerce_Stationery__NextJs/blob/HEAD/public/PK-SpectrumPlanner-RainbowCombo_1440x.jpeg)，觀察布脊、紙邊、封面色塊與桌面光線，另外創作四款品牌產品照片。網站僅使用原創圖片。

## 設計驗收

1. 選取已付款的混合訂單。折扣分攤至各件，保留每件實付和運費。現貨可部分寄送，預購有獨立到貨紀錄，未到貨不能誤出。
2. 從客人追蹤頁確認包裹與尚未寄出的商品。故意模擬一件未取退回，換門市重寄，核對新舊單號、件數和金額。
3. 收件後提出部分退貨或同品換貨。待驗、收回、換貨補寄、退款與退費失敗重試各自可追蹤。檢查多次部分退回、訂單折扣尾數、末筆運費、不重複退超過入帳金額。營運內部紀錄不出現在顧客端。
4. 測試深連、重整接續、重設、手機操作和寬螢幕資訊密度。全部為示範資料，無真實物流、聯絡、支付或個資服務。
