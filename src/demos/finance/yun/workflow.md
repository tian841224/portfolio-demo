# 沄行個人金融工作流程研究

## 實際產品

- [Mifos Mobile 轉帳畫面](https://github.com/openMF/mifos-mobile/blob/HEAD/feature/transfer-process/src/commonMain/kotlin/org/mifos/mobile/feature/transfer/process/makeTransfer/MakeTransferScreen.kt)先收集金額，檢查欄位再將資料帶入[轉帳覆核](https://github.com/openMF/mifos-mobile/blob/HEAD/feature/transfer-process/src/commonMain/kotlin/org/mifos/mobile/feature/transfer/process/transferProcess/TransferProcessScreen.kt)。查閱官方[轉帳](https://github.com/openMF/mifos-mobile/blob/HEAD/fastlane/screenshots_ios/en-US/1_APP_IPHONE_65_1.png)與[帳戶](https://github.com/openMF/mifos-mobile/blob/HEAD/fastlane/screenshots_ios/en-US/3_APP_IPHONE_65_3.png)手機截圖後，將轉帳拆成選擇對象、核對與憑證三步。已選對象直接帶入，回上一步修正可保留金額。
- [Horizon Banking](https://github.com/adrianhajdin/banking)將可用資金、最近交易與獨立的帳務查詢分層。此案只模擬一個新臺幣活存帳戶，首頁先看能動用多少，完整明細才呈現月份、收支與條件。點交易可回查餘額和序號。
- [Stripe Issuing 授權模型](https://github.com/stripe/stripe-python/blob/master/stripe/issuing/_authorization.py)區分核准結果、拒付原因和請求紀錄。設計成山海卡獨立的授權紀錄，關閉網購或取現時可直接嘗試一筆消費，未通過只留下授權嘗試。帳戶轉帳不受金融卡暫停影響。

## 操作與例外

1. 在總覽辨認可用餘額、近期異常和三位常用對象。看到海外授權未通過，可查明原因並暫停卡片，或確認是本人操作。
2. 選常用對象，輸入金額，選立即或預約日期。覆核欄包含轉出帳戶、收款行別與代號、手續費、預計扣款與可用餘額。金額錯誤或超出單筆限額留在原處修正。
3. 立即轉帳確認一次後入帳。預約於執行日才試扣，執行前能取消。按帳務日與登錄順序逐筆檢查餘額，無法扣款的預約可調低重辦。憑證可由帳戶或預約清單查閱與列印。
4. 金融卡控管獨立呈現。卡片翻面、情境開關、調整上限、試算與暫停保留。試算後可送出一筆模擬授權，成功才會進入帳戶明細。
5. 本分頁保存確認過的動作，回上一頁或重新整理不重複記帳。所有對象、序號、交易均為虛構，不要求帳密、卡號或任何個人識別資料。

主視覺沿用本站自行繪製的玉山日出金融卡、沄行圖記與雕刻線，參考產品的截圖與程式碼均不隨作品提供。
