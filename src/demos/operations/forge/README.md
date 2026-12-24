# 工序 FORGE

入口 `/#/demos/operations/forge`。此站模擬龍井精密廠的單班調度，所有工單及交期均為虛構資料。資料只存在頁面記憶體中，重新整理即可還原。匯出會在本機產生含 UTF-8 BOM 的中文 CSV，並依機台和開工時間排序。

## 試排一張逾期工單

1. 選擇 F-248 軸承座。原定 15:00 完工，比 14:15 的交期晚 45 分鐘。
2. 桌機可以直接拖曳工單到 V-02 的 10:15。按方向鍵可依 15 分鐘或一台機台的間距預覽，Enter 套用，Esc 放棄。觸控螢幕橫滑可看前後時段，點工單可改機台和開工時間。
3. 也可以先按兩次「＋」，觀察完工時間延長半小時、撞上 V-01 保養時段。點「最早空檔」預覽建議的替代機台和開工時間，確認後「套用排程」。
4. 「比較」顯示原時段虛線、變更張數、班次總逾期分鐘和機台負載。「復原」或 Ctrl／⌘ + Z 可取消預覽或逐步回復已套用的工單。

## 規則

- 08:00 至 20:00 分為 48 格，模擬時間停在 10:15。已開工或已完成的工單鎖定。每張工單工時含裝夾，單次延長 15 分鐘，最多延長兩小時。
- 立式銑削、精密車削及五軸加工各有兩台機台。只允許同類機台改派。不可重疊保養或其他工單、超出班次或回到過去。時段相接視為可連排。
- 每次搜尋最早能連續完成的時段，同時間優先使用指定機台。機台負載為加工總工時除以扣掉保養的班次總機時。

## 設計研究及素材

- [frePPLe Plan editor 文件](https://github.com/frePPLe/frepple/blob/master/doc/user-interface/plan-analysis/plan-editor.rst)及[介面](https://github.com/frePPLe/frepple/blob/master/doc/user-interface/_images/plan-editor.png)提供資源軸、甘特圖拖曳和縮放的操作參考。
- frePPLe 的[機台停用](https://github.com/frePPLe/frepple/blob/master/doc/a-day-in-the-life/production-planning/update-machine-breakdown.rst)及[逾期工單檢視](https://github.com/frePPLe/frepple/blob/master/doc/a-day-in-the-life/production-planning/review-late-orders.rst)用於設計保養與交期情境。
- [ERPNext Job Card 欄位](https://github.com/frappe/erpnext/blob/develop/erpnext/manufacturing/doctype/job_card/job_card.json)提供數量、工作站和預計加工時間的資料參考。
- [Orkyo Community](https://github.com/Kymr10n/orkyo-community)提供提交前檢查機台能力、重複排程的互動參考。

識別、六種工件和三類機台皆為本專案手繪 SVG。尺寸標示僅供展示。操作圖示沿用專案已安裝的 Lucide。兩張預覽擷取自實際操作頁，未引入外站圖片或程式。

## 測試

執行 `npm test -- --maxWorkers=1 src/demos/operations/forge`。涵蓋衝突判定、最早時段、逾期與匯出資料、鍵盤、改派及復原。
