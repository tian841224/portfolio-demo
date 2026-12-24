# 路安車坊　從接車到交車

## 參考流程

- 檢視台灣[汽修幫手](https://github.com/michael080194/carapp/tree/HEAD/image)以車牌找維修紀錄、[BengkelSync 的工作單](https://github.com/alfin06/BengkelSync/blob/HEAD/docs/panduan/img/05-spk-detail.jpg)依序列出里程、項目與計價。決定讓每個角色沿用同一張工單，縮小螢幕時仍能辨識車牌和當前階段。維修紀錄同時保留前次和本次資訊。
- 查看 [Rentinfra 的車身記號圖](https://github.com/j4b3r/rentinfra/blob/HEAD/src/lib/pdf/car-diagram.png)及 [Logistics App 進場檢查](https://github.com/suxrobGM/logistics-app/blob/HEAD/docs/store-assets/screenshots/raw/inspection.png)。同車不同面向的痕跡必須能分辨，改採本案原創的俯視、左側及右側照片定位，與要收費的工項分開。車身外觀只是接車時的雙方查核資料。
- [Workshop 逐項核准流程](https://github.com/workshop-ms-soat17/workshop-management-system/blob/HEAD/docs/features/servicelifecycle/decide-estimate-lines/functional-spec.md)明列同一份估價可部分核准並逐項記住決議。[Odoo 維修單](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/repairs/repair_orders.rst)把備料與實際耗用分開。據此分出待覆、授權、待料、施工與覆核，追加一批時不撤銷舊項已做過的選擇。

## 操作與例外

1. 接待從兩台範例車查找舊工單，輸入新的進場里程、油量、車主描述與約定交車時間。切換三個方向標記外觀，取消誤標。里程低於上回不能開單。封存接車紀錄後可回查。
2. 顧問選工項，列明每一項的工資、材料、數量、計價工時及保固。送交車主後保留原價。車主手機可先答覆部分項目，保留其餘項目待議。各批追加分開同意。拒絕項不進入施工或帳單。
3. 技師看到已核准項目對應的庫存，缺料先安排叫料、驗收入庫，選擇可用工位與技師再領料開工。狀態變動時核對庫存與工位，不允許重複領料、重複入庫或搶占同一工位。
4. 每項完工後由覆核人員驗收。退回保留原因，重作不能重複耗材或加收工資。追加工作要經車主再次同意。未答覆、未完成或未通過覆核的工作不得結帳。
5. 核對已同意與實際耗料後模擬收款，列出已收、未收與付款方式，結清才可交車。最後在車歷查看接車里程、進場記號、工時、實際用料、保固與付款明細。重整、上一頁及重複操作不能重複計費。
