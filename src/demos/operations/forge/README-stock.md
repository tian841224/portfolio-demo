# 工序 FORGE 的倉管、實績與追溯

## 同業研究

- [Odoo 19 批號管理](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/inventory/product_management/product_tracking/lots.rst) 的選批介面與追蹤畫面把收貨、現有量和去向放在同一批號下。操作員先看料號的總庫存，領用時再確認來源批號及該批剩餘數量。
- [Dynamics 365 Business Central 的雙向追蹤](https://github.com/MicrosoftDocs/dynamics365smb-docs/blob/main/business-central/inventory-how-to-trace-item-tracked-items.md) 從供應來源向下追至交付，或從成品反查耗用。工序將工單、成品批號與原料來源串起來。選一筆原料就能看到其他領用工單。
- [Dynamics 365 的製造消耗與產出](https://github.com/MicrosoftDocs/dynamics365smb-docs/blob/main/business-central/production-how-to-register-consumption-and-output.md) 和 [ERPNext 庫存交易明細](https://github.com/frappe/erpnext/blob/develop/erpnext/stock/doctype/stock_entry_detail/stock_entry_detail.json) 同時關注數量、來源、目的地與批號。工序將簽收、領用、退料、入庫及交付分開留存，退料保留原領料歷程。
- [Odoo 19 生產分析](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/manufacturing/reporting/production_analysis.rst) 按製造資源分組與篩選。[台灣現場報工與物料扣帳](https://github.com/thothawei/mes-workorder) 實機畫面呈現工單現況和備料關係。班次報表可按機台比較、逐單查閱實績、匯出目前的篩選結果。

以上為流程與資訊架構研究。畫面、流程、資料和圖表為自製示範，未嵌入上述專案的圖片、碼表或畫面。

## 異動及驗證

1. 工單 F-248 先領 S45C 36 件，系統接續帶入切削液 360 mL。開工前可從原批號退回部分物料，重新備齊才可投產。若因報廢追加補製，只開放補領差額。
2. F-255 的定位底板需 AL 6061 共 20 件。初始庫存 6 件，這張工單缺 14 件。全廠另有 20 件待領，因此補貨建議為 34 件。收料後可選擇新批次返回工單，以實際領用量扣帳。
3. 終檢放行後整批登錄成品批號，在訂單工作區辦理交付。庫存異動能查收料、領退、入庫與出貨。CSV 使用 UTF-8 和 BOM，數量欄為有正負號的數值，保留單位和經手人。
4. 在追溯報表查 FG-0412-244，檢查出貨紀錄、檢驗員與尺寸，再選原料批號查看領用工單及收貨數。全數退回的工單仍可查到批號歷程，標記「已全退」且不計入淨領用張數。輸入精確批號時避免混入相同字首的其他批號。
5. 班次實績排除已撤銷工單，需求為訂單原數量，達成率為良品除以需求，良率為良品除以總報工件數。入庫為累計量，交付後仍保留。尚未報工時良率顯示「—」。履歷以事件時間先後排列，可處理不同機台陸續補登紀錄。

`Stock.test.tsx` 覆蓋領退料上限、缺料補收與重複批號、隔離複驗與交付、依機台篩選、追溯及 CSV 匯出。使用靜態前端與分頁資料模擬單一廠區，無對外發單、支付或真實庫存。
