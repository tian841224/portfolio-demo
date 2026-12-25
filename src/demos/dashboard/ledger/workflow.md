# 格尺設計工作室的企業接案流程

## 先看實際操作

1. [Frappe CRM 商機頁](https://github.com/frappe/crm/blob/HEAD/.github/screenshots/LeadPage.png)把通話與活動保留在案件旁邊。工作室有兩三個人輪流接洽同一家公司的不同案子，需要先辨識專案名稱，再看到窗口和上次談了什麼。因此左列可依負責人與到期日縮小範圍，右頁保留聯絡摘要和未結事項。手機點進單案，返回時保留篩選條件。
2. [Odoo 從商機建立報價](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/crm/acquire_leads/send_quotes.rst)與[正式報價的品項和條件](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/sales/sales_quotations/create_quotations.rst)將客戶、預估收入、細項與付款條件相連。本案將可重複的工作拆成有單位的報價列。每列保留數量、單價、折扣，文件抬頭則保存送交當時的公司與聯絡窗口。
3. [Odoo 報價有效期](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/sales/sales_quotations/deadline.rst)和[線上簽回的確認畫面](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/sales/sales_quotations/get_signature_to_validate.rst)讓客戶簽名前檢查期限和品項。客戶頁去掉預估機率、內部備忘與其他公司資料，留可列印的單據、回覆意見與簽回。客戶退回或業務撤回後保留原版，修訂另開一版。過期、舊版、退回、撤回、未送交的內容均不得簽回。
4. [Odoo 未成交原因及還原](https://github.com/odoo/documentation/blob/HEAD/content/applications/sales/crm/pipeline/lost_opportunities.rst)與[依結案月份加權的營收預測](https://github.com/odoo/documentation/blob/19.0/content/applications/sales/crm/performance/forecast_report.rst)讓主管可核對案源。每筆未結案以預計成交月份計入，簽回改記實際成交月。未成交另列，重開保留原因和原報價但不自動讓舊單恢復效力。

## 角色與交接

- 業務從客戶名冊開案，選負責人、未稅金額、預計成交日與機率。安排會議、電話或寄件，記錄實際結果。列表集中一列一案，看板依階段歸類，兩者使用同一份資料。
- 設計師整理服務內容，報價欄位按行試算。草稿可反覆修改，送出後鎖定。客戶可退回說明需要調整的項目。業務另開修訂版時先確認前版狀態，依舊版複製，備註調整原因，逐項核對前後差異。
- 專案窗口核對收到的公司、案名、有效期限、付款與交付條件。使用虛構窗口模擬簽回。系統只建立一張訂單，訂金與尾款可回溯到報價單。展示中不寄信、不收款，不產生法律效力。
- 負責人按月檢核預估、已簽和未成交金額，可逐筆跳回案件。未稅報酬用於預估與訂單統計，實際對客金額另計百分之五營業稅。

## 版面與驗收

以工作室的裝訂樣本冊為視覺參考，欄首定位線、自繪企業記號、黑色細字和少量磚紅標示，搭配紙張與檔案頁籤。待處理動作隨案件階段改變。完整流程要涵蓋新增、跟進、退回、修訂、過期、列印、簽回、訂單、未成交和重開，另驗證直接連結、手機操作、重新整理後狀態及重設。上述網路畫面與文件只供研究，不引入任何外部圖片。

## 商機清單排序

對照 [Odoo 清單表頭](https://github.com/odoo/odoo/blob/19.0/addons/web/static/src/views/list/list_renderer.xml)和[方向圖示](https://github.com/odoo/odoo/blob/19.0/addons/web/static/src/views/list/list_renderer.js)，整欄表頭都能操作，選擇後圖示反映目前方向。[Frappe CRM 行動版](https://github.com/frappe/crm/blob/develop/frontend/src/components/ListViews/phone/PhoneSortSheet.vue)將欄位和方向保留給手機使用者。格尺只有兩個常用排序，在小螢幕改用精簡的雙按鈕列，指示目前順序及再按時的結果。參考 [W3C 可排序表格操作](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)，用原生按鈕覆蓋整個欄頭，圖示與文字共用焦點。這裡的商機是整列可選清單，排序採具名按鈕群組、按下狀態及即時文字回饋。

跟進優先處理最早到期的工作，沒有安排的案件兩種方向都排最後。金額預設先看大案。再按同一欄反向，第三次還原原清單順序。網址的 `sort` 保留既有欄位，`reverse=1` 表示反向。切換排序不清除篩選與已選商機。
