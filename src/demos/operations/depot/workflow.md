# 倉廊 LANE 觀音物流倉

這座示範倉替咖啡器具商管理整箱商品。收貨時依採購單點收，揀貨員拿整批貨到包裝區才按訂單分箱。所有數字以箱為單位，掃描器和庫存履歷讀同一份分頁資料。

## 操作研究

- [Odoo 手持介面](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/barcode/operations/receipts_deliveries/receipts-deliveries-scanner-overview.png)把下一步要掃的對象置頂，數字鍵可以改實收量。對照[收發貨手冊](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/barcode/operations/receipts_deliveries.rst)，示範倉可用鍵盤輸入或點擊現場標籤，掃錯貨號、儲位和箱號時不改庫存。
- [上架規則](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/inventory/shipping_receiving/daily_operations/putaway.rst)依商品指定目的儲位。這裡採固定品項及上限，先補前排，放不下的拆到另一格。到貨區和上架完成的數量分列，短收仍能補齊。
- [批次揀貨](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/inventory/shipping_receiving/picking_methods/batch.rst)合併同商品後按儲位取貨，送到出口分單。參考[Swift 3PL](https://github.com/BpsEason/swift-3pl-platform)分區路線，四排貨架依相鄰端點順序銜接。同批的貨先在揀貨車，分裝後才進入各訂單的箱號。
- [行動盤點](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/barcode/operations/adjustments.rst)由主管分配儲位給現場人員。初盤先記實數，與帳面不符才交給第二人複盤。主管看到複盤數量和原因後才調整帳面。盤點鎖定期間不可上架或建立該格的新預留。

## 驗收情境

1. IN-401 濾紙應收六箱，先實收五箱。確認少一箱、尚未上架不可揀。試掃錯儲位，再分兩個儲位上架。
2. 兩張訂單都需要濾紙。合併預留時檢查缺料，依儲位路線掃碼取貨。確認架上、預留、可用、揀貨車及待出貨箱的數量。
3. 包裝員按訂單分箱，試著少裝、裝錯箱、拆封重裝。確認每箱實裝完成、封箱驗號後才可出貨。回看每一張原單與各站異動。
4. 倉管發起盤點，操作員輸入實數。差異應交另一人複盤，再讓主管核准或要求重數。確認庫存與調整紀錄相符。
5. 每步提交後可切換作業區與重整，保留批號和狀態；未確認的掃描不影響庫存。檢查重複操作、無效數量、裝箱缺件、重設與過期畫面。
