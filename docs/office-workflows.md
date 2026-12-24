# 倉儲、帳務與親師聯絡的設計研究

三種工作都需要讓另一個人接手。倉管先確認貨放在哪一格，包裝員再核對每一箱。會計收到匯款，要能解釋這筆錢抵了哪些帳。老師和家長則要對同一天的請假與出席有一致的紀錄。以下用虛構情境測試各自容易出錯的地方。

## 倉儲現場

| 參考 | 實際操作 |
| --- | --- |
| [Odoo 手持掃碼畫面](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/barcode/operations/receipts_deliveries/receipts-deliveries-scanner-overview.png)及[收貨和出貨](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/barcode/operations/receipts_deliveries.rst) | 讓手持畫面直接告訴人員下一個要掃的是貨位、商品還是箱號。大字列出實收和應收數量。提供可點選的範例條碼，也接受鍵盤輸入。 |
| [上架規則](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/inventory/shipping_receiving/daily_operations/putaway.rst)與[批次揀貨](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/inventory/shipping_receiving/picking_methods/batch.rst) | 同一商品可分放在不同格。整批按貨位順序揀，送到包裝區後依原出貨單分箱。不同箱的明細和缺件須能追溯。 |
| [Swift 3PL 分區揀貨](https://github.com/BpsEason/swift-3pl-platform)及[行動盤點](https://github.com/odoo/documentation/blob/HEAD/content/applications/inventory_and_mrp/barcode/operations/adjustments.rst) | 主管看倉區與待辦，現場按區盤點。先記實際數量，再顯示差異供複盤。差異原因、貨位和複核結果一起留下。 |

**試走一批訂單**　兩張訂單都需要同一貨品。先短收一箱，檢查未到量。上架時故意掃錯儲位，再改正。合併兩張訂單的揀貨路線，到包裝區分開裝箱。少一件的箱子不能直接出貨。核對已出庫、預留和可用量，再做一次盤點差異複核。

## 工作室應收與對帳

| 參考 | 實際操作 |
| --- | --- |
| [Odoo 銀行對帳畫面](https://github.com/odoo/documentation/blob/HEAD/content/applications/finance/accounting/bank/reconciliation/user-interface.png)與[配對規則](https://github.com/odoo/documentation/blob/HEAD/content/applications/finance/accounting/bank/reconciliation.rst) | 先選一筆銀行明細，再勾選對應的未收帳款。列出對象、單號、可沖金額和剩餘差額。相同金額只提示可能的配對，交由經手人確認。 |
| [Frappe Books 收付款](https://github.com/frappe/books_docs/blob/HEAD/docs/transactions/payments.md)、[銷售請款](https://github.com/frappe/books_docs/blob/HEAD/docs/transactions/sales-invoices.md)及[分類帳](https://github.com/frappe/books_docs/blob/HEAD/docs/analytics/images/general-ledger.png) | 請款、實收與沖帳各有時間和原始憑據。從客戶明細查同一筆部分收款如何改變未收金額，再回查銀行交易。若撤銷核對，需保留異動原因。 |
| [逾期追蹤](https://github.com/odoo/documentation/blob/HEAD/content/applications/finance/accounting/payments/follow_up.rst)及[折讓](https://github.com/odoo/documentation/blob/HEAD/content/applications/finance/accounting/customer_invoices/credit_notes.rst) | 依到期日區分尚未到期和逾期。催收預覽只列尚未結清部分，折讓單回到原請款。所有金額均以範例整數新臺幣核算。 |

**試對一次帳**　同一客戶有兩筆未收款。一筆匯款結清第一筆，部分抵第二筆。試填超過可配對金額的數字，檢查差額提示。確認分配，回查應收及原始流水，檢查逾期明細，再撤回一次核對。請款單與催收內容僅在本機預覽，不會開立正式發票或發送訊息。

## 小學親師聯絡簿

| 參考 | 實際操作 |
| --- | --- |
| [ERPNext 班級課表](https://github.com/frappe/erpnext_documentation/blob/HEAD/erpnext_documentation/www/docs/v13/user/manual/en/education/course-schedule.md)和[整班點名](https://github.com/frappe/erpnext_documentation/blob/HEAD/erpnext_documentation/www/docs/v13/user/manual/en/education/student-attendance-tool.md) | 老師先看當天班級，按座號快速確認出席。請假、遲到與尚未點名分開顯示，批次操作保留已確認的例外。 |
| [請假與出席紀錄](https://github.com/frappe/erpnext_documentation/blob/HEAD/erpnext_documentation/www/docs/v13/user/manual/en/education/student-leave-application.md)及[範例表單](https://github.com/frappe/erpnext_documentation/blob/HEAD/erpnext_documentation/www/docs/v13/assets/img/education/student-leave-application.png) | 家長選擇學生和日期送假單，老師可核准或退回。日期重複、撤銷與事後更正都要交代對點名簿的影響。 |
| [Gibbon 家長頁](https://github.com/GibbonEdu/core/blob/HEAD/src/UI/Dashboard/ParentDashboard.php)和[每日聯絡摘要](https://github.com/GibbonEdu/core/blob/HEAD/resources/templates/cli/parentDailyEmailSummary.twig.html) | 手機以孩子和日期為先，依序查看功課、攜帶物品與待回覆通知。家長只看到自己的示範孩子。導師端才有全班的收件與回條統計。 |

**試走一個上學日**　家長先送出請假。切到導師端檢查核准後的點名簿，再一鍵確認其餘學生到齊。老師發布一則有期限的活動回條與作業，家長閱讀、回覆並確認。回到老師端分別看已讀和已回覆人數。修改已發布的回條時，確認舊回覆如何保留或重新確認。

## 驗收方式

在桌機與手機各試一次順利流程與一次錯誤復原。中途重新整理、用上一頁回到剛送出的步驟、取消或撤回，核對兩端數字與狀態。範例角色共用目前分頁內的示範資料。網路參考只用於研究，作品內不嵌入競品截圖、商標或攝影素材。
