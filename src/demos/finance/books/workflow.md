# 核帳所 · 室內設計工作室的應收管理

室內設計通常分丈量、圖面與監造階段請款，業主有時會把數張請款合併匯入。會計要看清今天的入帳、前次尚未分完的錢，以及原始憑據。工作室、往來客戶和金額皆為虛構。

## 流程取材

- [Odoo 銀行對帳手冊](https://github.com/odoo/documentation/blob/HEAD/content/applications/finance/accounting/bank/reconciliation.rst)與[對帳工作區](https://github.com/odoo/documentation/blob/HEAD/content/applications/finance/accounting/bank/reconciliation/user-interface.png)分開銀行流水和候選請款。保留每筆來源與尚未分配的數字，已經完成的配對可向下查回原單。
- [ERPNext 合併付款說明](https://github.com/frappe/erpnext_documentation/blob/HEAD/erpnext_documentation/www/docs/v13/user/manual/en/accounts/payment-reconciliation.md)先確認交易對象，再把同一筆實收分配給數張單據。金額相同時僅標記候選。若同一筆尚有餘額，後續配對仍需同一位客戶。
- [Frappe Books 的請款](https://github.com/frappe/books_docs/blob/HEAD/docs/transactions/sales-invoices.md)、[收付款](https://github.com/frappe/books_docs/blob/HEAD/docs/transactions/payments.md)與[總帳](https://github.com/frappe/books_docs/blob/HEAD/docs/analytics/images/general-ledger.png)強調已入帳和未收金額的關係。對照[折讓](https://github.com/odoo/documentation/blob/HEAD/content/applications/finance/accounting/customer_invoices/credit_notes.rst)，本案的更正使用獨立憑證並記錄理由，原始請款與銀行流水都不改寫。
- [Odoo 逾期追蹤](https://github.com/odoo/documentation/blob/HEAD/content/applications/finance/accounting/payments/follow_up.rst)依到期日整理追蹤對象。預覽只列仍有應收的逾期款，保留本次金額與下次回訪時間。列印不對外送信。

## 試用與數字驗收

1. 從今日三筆入帳選 84,000 元，分配到 63,000 及 42,000 元兩張請款。核對第一張已清、第二張尚欠 21,000，錯誤超額時不得存入。
2. 只有金額線索時先核對客戶，試做一次誤配並撤回，再核對銀行餘額和請款餘額。若另有有效配對仍維持同一位客戶。
3. 回查請款來源、補開示範請款、登記折讓。折讓不得超過未收款，所有異動保留憑據、順序與理由。
4. 逾期清單區分未到期、逾期與已清。標示下次追蹤和本次提醒內容，核對收款後的新餘額。驗證手機、深連、重整、列印與重設。
