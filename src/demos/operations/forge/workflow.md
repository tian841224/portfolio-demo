# 工序 FORGE 設計研究與操作規劃

## 使用情境

龍井精密廠在一個班次內把客戶訂單轉成工單。每一個工作區都能以同一張工單接手，查看交期、材料、機台、製程實績與異常原因。主畫面以生管的訂單表及所選工件圖為主，平板上的作業員能直接報數，倉管與品管看得到來源單號和批次。

| 工作區 | 負責人 | 實際決策 |
| --- | --- | --- |
| 訂單與工單 | 業務、生管 | 選產品、客戶、數量與交期。由製程路線展開工單和料表，確認缺料，編輯或撤銷未投產訂單。檢查成品數後交付。 |
| 生產排程 | 生管 | 將待排工單加入甘特圖，按交期及加工能力改派。試排比對不改實績，鎖定已開工工單。 |
| 現場報工 | 作業員 | 檢查領料、機台與人員，開工後送首件檢驗。分批記錄良品及報廢原因，暫停後需復工。 |
| 品質管理 | 品管 | 首件與終檢輸入量測值，依公差判定。超差要記錄原因、隔離、處置，複驗合格才可放行。 |
| 庫存領用 | 倉管 | 按批號收料和領退料。終檢後登錄成品批號，一筆交易同時更新存量、異動與工單紀錄。 |
| 機台維修 | 設備人員 | 查看占用，安排保養，回報停機與排除故障。 |
| 追溯報表 | 主管 | 由原料批號查工單與成品，由成品回看生產和檢驗人員、材料及異常處置。 |

## 驗收路徑

1. F-248 軸承座，S45C 共 36 件，原排程逾期 45 分鐘。改派 V-02 於 10:15 開工，確認領料、開工、首件、暫停與復工。分次報工，終檢故意輸入超差值。隔離處置後複驗，合格入庫再交付。若有報廢，補足原料後補製缺數。
2. 新建客戶需求，選品後自動展開物料、工序與標準工時。檢查未投產前可編輯與撤銷。缺料時收料、選批號、排入空檔，完成生產與交付。
3. 確認重複領料、超量報工、重複入庫、未通過檢驗、同一台機器或同一人同時投入、停機和保養衝突都不能越過。歷程要能說明哪位人員在何時變更了什麼。復原排程不得倒轉已投產或已入帳的資料。

## 研究依據

- [Odoo 19 Shop Floor](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/manufacturing/shop_floor/shop_floor_overview.rst) 的工作中心、操作員、製令與製程工單，以及[工序相依](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/manufacturing/advanced_configuration/work_order_dependencies.rst)、[未完數量後續製造](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/manufacturing/workflows/manufacturing_backorders.rst)。
- [ERPNext 工單](https://github.com/frappe/erpnext/blob/develop/erpnext/manufacturing/doctype/work_order/work_order.json)、[Job Card](https://github.com/frappe/erpnext/blob/develop/erpnext/manufacturing/doctype/job_card/job_card.json)、[工時明細](https://github.com/frappe/erpnext/blob/develop/erpnext/manufacturing/doctype/job_card_time_log/job_card_time_log.json)與[品質檢驗](https://github.com/frappe/erpnext/blob/develop/erpnext/stock/doctype/quality_inspection/quality_inspection.json)的識別、數量、人員及批次關聯。
- [台灣開發者的 CNC 車銑加工廠 MES](https://github.com/seanhong1215/machining-mes) 提供首件檢查、終檢、現場異常與機台狀態的流程參考。[工單報工與物料扣帳系統](https://github.com/thothawei/mes-workorder) 的實機畫面協助釐清報工、缺料、避免重複扣帳的操作。另參照 [Gemba MES](https://github.com/TsaiFisher/gemba-mes) 的工單、品質、庫存異動和批號查詢。
- 僅參考公開文件與介面，以現有原創工件與機台向量圖、繁體中文製造案例重建示範，沒有匯入外部圖像或程式。
- 機台計畫延用 [frePPLe 甘特圖調整](https://github.com/frePPLe/frepple/blob/master/doc/a-day-in-the-life/production-planning/optimize-plan-in-gantt-chart.rst)和[替代資源](https://github.com/frePPLe/frepple/blob/master/doc/a-day-in-the-life/production-planning/reassign-resource.rst)的資源比較與試排操作。
- 機台維修參照 [Odoo 維修申請](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/maintenance/maintenance_requests.rst)與[維護行事曆](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/maintenance/maintenance_calendar.rst)，區分預防保養及故障修復。

## 終檢判廢與後續補製

- [Odoo 19 品管異常隔離](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/quality/quality_management/failure_locations.rst) 將檢查失敗和不良數量、隔離位置分開。工序把終檢隔離視為暫時不可入庫，待品管確認是量測問題還是零件損壞。
- [Odoo 19 生產報廢](https://github.com/odoo/documentation/blob/19.0/content/applications/inventory_and_mrp/manufacturing/workflows/scrap_manufacturing.rst) 留下報廢時間、品項和數量，可再安排補料。此示範針對尚未入庫的成品，核准後直接轉列待補製，不扣成品庫存，保留原報工與處置日期。

首件異常先調機再複驗。終檢隔離可以記錄處置後複驗，也可以由品管核准判廢實際不合格件。第二種作法會減少可交付良品，增加同量報廢，等待生管追加補製、倉庫補料和重新報工。後續須終檢確認整批符合原單件數，才能全批入庫。
