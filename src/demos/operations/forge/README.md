# 工序 FORGE

入口 `/#/demos/operations/forge`。此站模擬龍井精密廠的單班生產。客戶、工單、批號、尺寸及人名皆為虛構資料。展示內容只存在瀏覽器分頁的 sessionStorage，重新整理會保留進度。按「重設」後確認即可回到早班案例。資料損壞或瀏覽器停用儲存時仍可從初始案例操作。

### 工作區

訂單與工單、生產排程、現場報工、品質管理、庫存領用、機台維修及追溯報表共用同一張工單。頁首選單可切換工單，工作區會記住所選單號。可直接開啟 `/#/demos/operations/forge?view=plan&order=F-248`，將 `view` 改為 `orders`、`shop`、`quality`、`stock`、`machines` 或 `reports`。報表加上 `&trace=1` 可直接看工單履歷。

[工作流程與設計研究](workflow.md)記錄各人員的角色與判斷依據。[倉管與追溯](README-stock.md)說明批號、單據與匯出規則。

## 試排一張逾期工單

1. 選擇 F-248 軸承座，按「調整排程」。原定 15:00 完工，比 14:15 的交期晚 45 分鐘。
2. 桌機可以直接拖曳工單到 V-02 的 10:15。按方向鍵可依 15 分鐘或一台機台的間距預覽，Enter 套用，Esc 放棄。觸控螢幕橫滑可看前後時段，點工單可改機台和開工時間。
3. 也可以先按兩次「＋」，觀察完工時間延長半小時、撞上 V-01 保養時段。點「最早空檔」預覽建議的替代機台和開工時間，確認後「套用排程」。
4. 「比較」顯示原時段虛線、變更張數、班次總逾期分鐘和機台負載。「復原」或 Ctrl／⌘ + Z 可取消預覽或逐步回復已套用的工單。

## 從投產到出貨

1. 改派 F-248 後按「領取物料」。按原料批號領用 S45C 36 件與 CF-02 360 mL。領齊物料後指派作業員並開工，首件實測 31.99 mm 符合內徑 32.00 ± 0.02 mm，可放行量產。
2. 現場輸入暫停原因，再復工。先報良品 12 件，再報良品 23 件與報廢 1 件。填寫報廢原因後追加補製，重新領 1 件毛胚與 10 mL 切削液，開工、首件放行及報工 1 件。
3. 終檢試填 32.03 mm，超差時登錄隔離原因。填寫處置方式後送交複驗，合格後輸入成品批號整批入庫。由訂單交付結案，查詢原料批次、報工、檢驗及出貨歷程。
4. 新訂單可試「定位底板」12 件，AL 6061 短缺 6 件。下單時預覽工時與缺料，完成排程後可先補貨再按批號領料，接續同一套開工、驗收及交付流程。原料未領用、工單未投產時可編輯或撤銷。已領料未開工者可按批退料再調整。

## 規則

- 08:00 至 20:00 分為 48 格，模擬時間從 10:15 開始。各台分別從上次開工、復工或報工時計算可作業分鐘，扣除保養時段。全廠時鐘只向前推進。已開工或已完成的工單鎖定。每張工單工時含裝夾，單次延長 15 分鐘，最多延長兩小時。
- 立式銑削、精密車削及五軸加工各有兩台機台。只允許同類機台改派。不可重疊保養或其他工單、超出班次或回到過去。時段相接視為可連排。
- 每次搜尋最早能連續完成的時段，同時間優先使用指定機台。機台負載為加工總工時除以扣掉保養的班次總機時。

- 設備人員可新增計畫保養、取消未開始保養，或回報停機及排除故障。停機時正在加工的工單轉為暫停，故障解除後由原作業員復工。每台機器和每位作業員同時只能處理一張工單。
- 生產排程、庫存異動與追溯報表皆可在本機下載帶 UTF-8 BOM 的中文 CSV。沒有連接實體機台、外部訂單或登入權限。

## 設計研究及素材

- [frePPLe Plan editor 文件](https://github.com/frePPLe/frepple/blob/master/doc/user-interface/plan-analysis/plan-editor.rst)及[介面](https://github.com/frePPLe/frepple/blob/master/doc/user-interface/_images/plan-editor.png)提供資源軸、甘特圖拖曳和縮放的操作參考。
- frePPLe 的[機台停用](https://github.com/frePPLe/frepple/blob/master/doc/a-day-in-the-life/production-planning/update-machine-breakdown.rst)及[逾期工單檢視](https://github.com/frePPLe/frepple/blob/master/doc/a-day-in-the-life/production-planning/review-late-orders.rst)用於設計保養與交期情境。
- [ERPNext Job Card 欄位](https://github.com/frappe/erpnext/blob/develop/erpnext/manufacturing/doctype/job_card/job_card.json)提供數量、工作站和預計加工時間的資料參考。
- [Orkyo Community](https://github.com/Kymr10n/orkyo-community)提供提交前檢查機台能力、重複排程的互動參考。

識別、六種工件和三類機台皆為本專案手繪 SVG。尺寸標示僅供展示。操作圖示沿用專案已安裝的 Lucide。兩張預覽擷取自實際操作頁，未引入外站圖片或程式。

## 測試

執行 `npm test -- --maxWorkers=1 src/demos/operations/forge`。涵蓋跨頁工作區、損壞資料復原、新單投產、工時與物料異動、機台衝突與復工、補製及複驗、批號追溯、鍵盤、排程與匯出資料。
